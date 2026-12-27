import type { ColumnExpr } from "../columnExpr";
import type {
    IExpr,
    AggFn,
    NumericValue,
    CastOptions,
    SkewOptions,
    KurtosisOptions,
    EntropyOptions,
    FillOptions,
    FillTarget,
    CentralMomentsResult
} from "../../types"
import { DataTypeRegistry, type RegisteredDataType } from "../../datatypes"
import type { DeriveOptions, RandomOptions, NumericArg, NumericSeriesArg, BooleanArg, ComparisonArg, IsCloseOptions, BetweenOptions, CountOptions, RankOptions, IsNDistinctOptions, RollingOptions, ShiftOptions, EwmOptions, EwmKurtOptions, EwmMeanOptions, EwmSkewOptions, EwmStdOptions, EwmSumOptions, EwmVarianceOptions } from "../types"
import { ExprBase } from "../exprBase"
import { ELEMENT_MARKER } from "../constants"
import { computeIsIn, compareMissing, computeRank, evaluateExpression, evaluateArg } from "../utils"
import { ComputeError, InvalidArgumentError } from "../../exceptions"
import {
    clamp,
    computeBy,
    computeDotProduct,
    computeEntropy,
    computeExponentialWeights,
    computeHalfLifeDecay,
    computeKurtosis,
    computeMode,
    computeQuantile,
    computeSkewness,
    computeSpearmanCorrelation,
    computeStatisticalMatrix,
    computeWeightedAverage,
    filterByMask,
    fillSequence,
    getArrayElement,
    getArrayStats,
    getCentralMoments,
    getUniqueArrayStats,
    UniqueArrayStatsOptions,
    isArrayOfType,
    safeDiv,
    isArrayOrTypedArray,
    isScalarEqual,
    isValidNumber,
    mulberry32,
    parseDurationString,
    reduceBitwise,
    roundToScale,
    toValidArray,
    toValidDate,
    toValidNumber
} from "../../utils"

/**
 * @namespace $df.col
 * @syntax $df.col(<column_name>).{symbol}(...)
 */
export class StandardExpr<T = unknown> extends ExprBase {

    _deriveAgg<R = ColumnExpr<unknown>>(fn: AggFn<unknown>, options: DeriveOptions): R {
        const isNested = this._partitionBy !== null;
        const prevAgg = isNested ? null : this._aggFn;
        const newInst = this._derive<this>(
            isNested ? (vals, cols) => evaluateExpression(this, cols, vals.length) : undefined,
            options
        );
        newInst._aggFn = prevAgg ? (vals) => fn([prevAgg(vals)]) : fn;
        newInst._groupingOpsIndex = newInst._ops.length;
        newInst._partitionOpsIndex = newInst._ops.length;
        if (isNested) {
            newInst._partitionBy = null;
            newInst._evaluateWindow = undefined;
        }
        return newInst as unknown as R;
    }

    _deriveAggBinary<R = ColumnExpr<unknown>>(other: unknown, fn: AggFn<[unknown, unknown]>, options: DeriveOptions): R {
        const result = this._deriveBinary<unknown, unknown, [unknown, unknown], this>(other, (x, y) => [x, y], { outputType: "infer" })._deriveAgg<this>(fn as unknown as AggFn<unknown>, options);
        result._binaryMeta = undefined;
        return result as unknown as R;
    }

    get _isWindow(): boolean {
        return this._partitionBy !== null || this._evaluateWindow !== undefined || this._aggFn !== null;
    }

    _rolling<R = unknown>(
        optionsOrWindowSize: number | RollingOptions,
        exprOrFn: IExpr | ((vals: any[]) => unknown),
        deriveOptions: DeriveOptions
    ): ColumnExpr<R> {
        const win = Math.floor(typeof optionsOrWindowSize === "number" ? optionsOrWindowSize : optionsOrWindowSize?.windowSize);
        if (!(win >= 1)) {
            throw new InvalidArgumentError("rolling: windowSize must be >= 1");
        }
        if (typeof exprOrFn !== "function" && typeof (exprOrFn as IExpr)?._evaluate !== "function") {
            throw new InvalidArgumentError("rolling: expected a reducer function or ColumnExpr");
        }

        const col = (exprOrFn as IExpr)._colName || (this as unknown as IExpr)._colName || "val";
        const reducer: (vals: unknown[]) => unknown = typeof exprOrFn === "function"
            ? exprOrFn
            : (exprOrFn as IExpr)._aggFn ?? ((vals) => {
                const res = evaluateExpression(exprOrFn, { [col]: vals }, vals.length);
                return Array.isArray(res) ? res[res.length - 1] : res;
            });

        return this._window((vals, _, currIdx) => reducer(vals.slice(Math.max(0, currIdx - win + 1), currIdx + 1)), deriveOptions);
    }

    _window<R = ColumnExpr<unknown>>(evaluateWindow: (groupPreValues: unknown[], partitionIndices: number[], currentIndex: number) => unknown, options: DeriveOptions): R {
        const newInst = this._derive<this>(undefined, options);
        newInst._partitionOpsIndex = this._ops.length;
        newInst._groupingOpsIndex = this._ops.length;
        const prevWindow = this._evaluateWindow;
        if (!prevWindow) {
            newInst._evaluateWindow = evaluateWindow;
            return newInst as unknown as R;
        }
        newInst._evaluateWindow = (groupPreValues, partitionIndices, currentIndex) => {
            const len = groupPreValues.length;
            const intermediate = new Array(len);
            for (let i = 0; i < len; i++) {
                intermediate[i] = prevWindow(groupPreValues, partitionIndices, i);
            }
            return evaluateWindow(intermediate, partitionIndices, currentIndex);
        };
        return newInst as unknown as R;
    }

    _cum<Acc = number, Val = number>(
        reverse: boolean,
        initialVal: Acc,
        stepFn: (acc: Acc, val: Val) => Acc,
        options: DeriveOptions,
        postFn?: (acc: Acc, hasValid: boolean) => unknown
    ) {
        return this._window((vals, _, currIdx) => {
            let acc = initialVal;
            let hasValid = false;
            const start = reverse ? currIdx : 0;
            const end = reverse ? vals.length - 1 : currIdx;
            for (let i = start; i <= end; i++) {
                const val = vals[i];
                if (val != null) {
                    acc = stepFn(acc, val as Val);
                    hasValid = true;
                }
            }
            return postFn ? postFn(acc, hasValid) : acc;
        }, options);
    }

    _ewmUnary(options: EwmOptions, extract: (stats: CentralMomentsResult) => unknown, deriveOptions: DeriveOptions) {
        if (!options || typeof options !== "object") {
            throw new InvalidArgumentError("ewm: options object must be provided");
        }
        const { alpha: a, span, com, halfLife, by, minSamples = 1, adjust = true, ignoreNulls = false } = options;
        if (!Number.isInteger(minSamples) || minSamples < 1) {
            throw new InvalidArgumentError("ewm: minSamples must be a positive integer");
        }
        if (typeof halfLife === "string" && by === undefined) {
            throw new InvalidArgumentError("ewm: halfLife duration string requires 'by'");
        }
        let hlMs: number | null = null;
        if (typeof halfLife === "string") {
            try {
                hlMs = parseDurationString(halfLife, { to: "ms" });
            } catch {
                throw new InvalidArgumentError("ewm: invalid halfLife");
            }
        } else {
            hlMs = halfLife ?? null;
        }

        const count = (a !== undefined ? 1 : 0) + (span !== undefined ? 1 : 0) + (com !== undefined ? 1 : 0) + (halfLife !== undefined ? 1 : 0);
        if (count !== 1 && (!by || count > 1)) {
            throw new InvalidArgumentError("ewm: specify one decay parameter");
        }

        let alpha = 0;
        if (a !== undefined) {
            if (!isValidNumber(a) || a <= 0 || a > 1) throw new InvalidArgumentError("ewm: invalid alpha");
            alpha = a;
        } else if (span !== undefined) {
            if (!isValidNumber(span) || span < 1) throw new InvalidArgumentError("ewm: invalid span");
            alpha = 2 / (span + 1);
        } else if (com !== undefined) {
            if (!isValidNumber(com) || com < 0) throw new InvalidArgumentError("ewm: invalid com");
            alpha = 1 / (1 + com);
        } else if (halfLife !== undefined) {
            if (hlMs === null || !isValidNumber(hlMs) || hlMs <= 0) throw new InvalidArgumentError("ewm: invalid halfLife");
            alpha = 1 - Math.exp(-Math.LN2 / hlMs);
        }

        const decay = 1 - alpha;
        const toNum = (val: unknown): number => (val == null ? 0 : toValidNumber(val) ?? toValidDate(val)?.getTime() ?? 0);

        const hasBy = by !== undefined && hlMs != null;
        const base = hasBy
            ? this._derive<this>((vArray, columns) => {
                const height = vArray.length;
                const rawBy = evaluateArg(by, columns, height) as ArrayLike<unknown>;
                const paired = new Array(height);
                for (let i = 0; i < height; i++) {
                    paired[i] = [vArray[i], toNum(rawBy[i])];
                }
                return paired;
            }, { outputType: "infer" })
            : this;

        return base._window((groupPreValues, _, currIdx) => {
            const len = currIdx + 1;
            const vals = new Array(len);
            let weights: number[];

            if (hasBy) {
                const currBy = (groupPreValues[currIdx] as [unknown, number])[1];
                weights = new Array(len);
                for (let k = 0; k < len; k++) {
                    const pair = groupPreValues[k] as [unknown, number];
                    vals[k] = pair[0];
                    weights[k] = computeHalfLifeDecay(currBy - pair[1], hlMs!);
                }
            } else {
                for (let k = 0; k < len; k++) vals[k] = groupPreValues[k];
                if (ignoreNulls) {
                    weights = new Array(len);
                    let step = 0;
                    for (let k = currIdx; k >= 0; k--) {
                        weights[k] = (vals[k] != null && isValidNumber(vals[k])) ? Math.pow(decay, step++) : 0;
                    }
                } else {
                    weights = computeExponentialWeights(len, alpha);
                }
            }

            const stats = getCentralMoments(vals, weights, { adjust, minSamples });
            return stats && stats.mean !== null ? extract(stats) : null;
        }, deriveOptions);
    }

    /**
     * Computes the absolute value of the column values.
     * @note Non-numeric values (strings, booleans, invalid Dates) evaluate to `null`.
     * @example
     * // Basic numeric values and nulls
     * const df = $df.dataFrame({ a: [-1, 0, 2, null] });
     * df.withColumns($df.col("a").abs().alias("abs_a"));
     * @example
     * // BigInt and IEEE-754 special floats
     * const df = $df.dataFrame({ a: [-5n, -Infinity, NaN] });
     * df.select($df.col("a").abs());
     * @example
     * // Non-numeric values evaluate to null
     * const df = $df.dataFrame({ a: ["-42", false, new Date("invalid")] });
     * df.select($df.col("a").abs());
     */
    abs(): ColumnExpr<number> {
        return this._deriveUnary((v) => typeof v === "bigint" ? (v < 0n ? -v : v) : Math.abs(v), { numeric: true, outputType: "infer" });
    }

    /**
     * Adds a scalar value or another column expression.
     * @note Non-numeric values (strings, booleans, invalid Dates) evaluate to `null`.
     * @param val The number or column expression to add.
     * @example
     * // Add a scalar to a column
     * const df = $df.dataFrame({ a: [1, 2, 3, null] });
     * df.withColumns($df.col("a").add(10).alias("added"));
     * @example
     * // Add two columns or a window aggregation
     * const df = $df.dataFrame({ g: ["x", "x"], a: [2, 3] });
     * df.select($df.col("a").add($df.col("a").sum().over("g")).alias("win_add"));
     * @example
     * // Non-numeric values evaluate to null; valid Dates add milliseconds
     * const df = $df.dataFrame({ a: ["5", true, new Date(1_700_000_000_000)] });
     * df.select($df.col("a").add(500));
     */
    add(val: NumericArg): ColumnExpr<number> {
        return this._deriveBinary(val, (v, r) => v + r, { numeric: true, outputType: "infer" });
    }

    /**
     * Renames the output expression column key.
     *
     * @param name Name of the output column.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.withColumns($df.col("a").alias("renamed_a"));
     */
    alias(name: string): ColumnExpr<T> {
        const newInst = this._derive(undefined, { outputType: "same" });
        newInst._outputName = name;
        return newInst;
    }

    /**
     * Aggregation: Returns true if all values in the group are truthy.
     * @example
     * const df = $df.dataFrame({ a: [true, true, false, false] });
     * df.select($df.col("a").all().alias("all_true"));
     */
    all(): ColumnExpr<boolean> {
        return this._deriveAgg(v => isArrayOfType(v, (x) => !!x, { mode: "every" }), { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Performs an element-wise logical AND operation between the column and another operand
     * using Kleene 3-valued logic (true, false, null).
     *
     * In Kleene 3-valued logic:
     * - `false` AND anything is `false`.
     * - `true` AND `true` is `true`.
     * - `true` AND `null` is `null` (unknown).
     * - `null` AND `null` is `null` (unknown).
     *
     * @param other The boolean column expression or literal value to compare.
     * @example
     * const df = $df.dataFrame({ a: [true, true, false, false], b: [true, false, true, false] });
     * df.withColumns($df.col("a").and($df.col("b")).alias("and_res"));
     */
    and(other: BooleanArg): ColumnExpr<boolean> {
        return this._derive((vArray, columns) => {
            const height = vArray.length;
            const otherVal = this._resolve(other, columns, height);
            const isOtherArray = isArrayOrTypedArray(otherVal);
            const result = new Array(height);
            for (let i = 0; i < height; i++) {
                const v = vArray[i];
                const w = isOtherArray ? otherVal[i] : otherVal;
                if (v === false || w === false) result[i] = false;
                else if (v == null || w == null) result[i] = null;
                else result[i] = true;
            }
            return result;
        }, { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Aggregation: Checks if any value in the group is truthy.
     * @example
     * const df = $df.dataFrame({ a: [true, true, false, false] });
     * df.select($df.col("a").any().alias("any_true"));
     */
    any(): ColumnExpr<boolean> {
        return this._deriveAgg(v => isArrayOfType(v, (x) => !!x, { mode: "some" }), { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Computes the mathematical arccosine (inverse cosine) of the column values.
     * @note Values outside `[-1, 1]` and non-numeric values evaluate to `null`.
     * @example
     * // Basic domain values in [-1, 1]
     * const df = $df.dataFrame({ a: [-1, -0.5, 0, 0.5, 1] });
     * df.withColumns($df.col("a").arccos().alias("arccos_a"));
     * @example
     * // Out-of-domain values and nulls evaluate to null
     * const df = $df.dataFrame({ a: [-1.5, 1.5, Infinity, null] });
     * df.select($df.col("a").arccos());
     * @example
     * // Non-numeric values evaluate to null; NaN propagates as NaN
     * const df = $df.dataFrame({ a: ["0.5", false, new Date("invalid")] });
     * df.select($df.col("a").arccos());
     */
    arccos(): ColumnExpr<number> {
        return this._deriveUnary(Math.acos, { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Computes the hyperbolic arccosine of the column values.
     * @note Values `< 1` and non-numeric values evaluate to `null`.
     * @example
     * // Basic domain values >= 1
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.withColumns($df.col("a").arccosh().alias("arccosh_a"));
     * @example
     * // Values < 1 and nulls evaluate to null; Infinity -> Infinity
     * const df = $df.dataFrame({ a: [0.5, -1, Infinity, null] });
     * df.select($df.col("a").arccosh());
     * @example
     * // Non-numeric values evaluate to null
     * const df = $df.dataFrame({ a: ["2", false, new Date("invalid")] });
     * df.select($df.col("a").arccosh());
     */
    arccosh(): ColumnExpr<number> {
        return this._deriveUnary(Math.acosh, { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Computes the arcsine of the column values.
     * @note Values outside `[-1, 1]` and non-numeric values evaluate to `null`.
     * @example
     * // Basic domain values in [-1, 1]
     * const df = $df.dataFrame({ a: [-1, -0.5, 0, 0.5, 1] });
     * df.withColumns($df.col("a").arcsin().alias("arcsin_a"));
     * @example
     * // Out-of-domain values and nulls evaluate to null
     * const df = $df.dataFrame({ a: [-1.5, 1.5, Infinity, null] });
     * df.select($df.col("a").arcsin());
     * @example
     * // Non-numeric values evaluate to null
     * const df = $df.dataFrame({ a: ["0.5", true, new Date("invalid")] });
     * df.select($df.col("a").arcsin());
     */
    arcsin(): ColumnExpr<number> {
        return this._deriveUnary(Math.asin, { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Computes the hyperbolic arcsine of the column values.
     * @note Non-numeric values (strings, booleans, invalid Dates) evaluate to `null`.
     * @example
     * // Basic numeric values
     * const df = $df.dataFrame({ a: [-1, 0, 1, 2] });
     * df.withColumns($df.col("a").arcsinh().alias("arcsinh_a"));
     * @example
     * // Infinity and NaN propagation
     * const df = $df.dataFrame({ a: [-Infinity, Infinity, NaN, null] });
     * df.select($df.col("a").arcsinh());
     * @example
     * // Non-numeric values evaluate to null
     * const df = $df.dataFrame({ a: ["1", false, new Date("invalid")] });
     * df.select($df.col("a").arcsinh());
     */
    arcsinh(): ColumnExpr<number> {
        return this._deriveUnary(Math.asinh, { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Computes the arctangent of the column values.
     * @note Non-numeric values (strings, booleans, invalid Dates) evaluate to `null`.
     * @example
     * // Basic numeric values
     * const df = $df.dataFrame({ a: [-1, 0, 1] });
     * df.withColumns($df.col("a").arctan().alias("arctan_a"));
     * @example
     * // Infinity -> +-pi/2, NaN -> NaN, null -> null
     * const df = $df.dataFrame({ a: [-Infinity, Infinity, NaN, null] });
     * df.select($df.col("a").arctan());
     * @example
     * // Non-numeric values evaluate to null
     * const df = $df.dataFrame({ a: ["1", true, new Date("invalid")] });
     * df.select($df.col("a").arctan());
     */
    arctan(): ColumnExpr<number> {
        return this._deriveUnary(Math.atan, { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Computes the quadrant-aware arctangent of two values.
     * @note Non-numeric values on either side evaluate to `null`.
     * @param val The x denominator number or column expression.
     * @example
     * // Quadrant-aware arctangent with two columns
     * const df = $df.dataFrame({ a: [1, -1, 0], b: [1, -1, 0] });
     * df.withColumns($df.col("a").arctan2($df.col("b")).alias("arctan2_a"));
     * @example
     * // Scalar denominator and Infinity / NaN handling
     * const df = $df.dataFrame({ a: [Infinity, NaN, null] });
     * df.select($df.col("a").arctan2(1));
     * @example
     * // Non-numeric values evaluate to null
     * const df = $df.dataFrame({ a: ["1", false], b: [1, 1] });
     * df.select($df.col("a").arctan2($df.col("b")));
     */
    arctan2(val: NumericArg): ColumnExpr<number> {
        return this._deriveBinary(val, Math.atan2, { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Computes the hyperbolic arctangent of the column values.
     * @note Values with `|x| >= 1` and non-numeric values evaluate to `null`.
     * @example
     * // Basic domain values in (-1, 1)
     * const df = $df.dataFrame({ a: [-0.5, 0, 0.5] });
     * df.withColumns($df.col("a").arctanh().alias("arctanh_a"));
     * @example
     * // Boundary (1, -1), out-of-domain, and nulls evaluate to null
     * const df = $df.dataFrame({ a: [-1, 1, 2, Infinity, null] });
     * df.select($df.col("a").arctanh());
     * @example
     * // Non-numeric values evaluate to null
     * const df = $df.dataFrame({ a: ["0.5", false, new Date("invalid")] });
     * df.select($df.col("a").arctanh());
     */
    arctanh(): ColumnExpr<number> {
        return this._deriveUnary(Math.atanh, { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Aggregation: Finds the index of the maximum value in the group.
     * @example
     * const df = $df.dataFrame({ val: [10, 20, 30] });
     * df.select($df.col("val").argMax().alias("max_idx"));
     */
    argMax(): ColumnExpr<number | null> {
        return this._deriveAgg(v => getArrayStats(v).maxIdx, { outputType: DataTypeRegistry.Int32 });
    }

    /**
     * Aggregation: Finds the index of the minimum value in the group.
     * @example
     * const df = $df.dataFrame({ val: [10, 20, 30] });
     * df.select($df.col("val").argMin().alias("min_idx"));
     */
    argMin(): ColumnExpr<number | null> {
        return this._deriveAgg(v => getArrayStats(v).minIdx, { outputType: DataTypeRegistry.Int32 });
    }

    /**
     * Checks if values fall inside lower and upper boundaries.
     *
     * @param lower The lower boundary value or expression.
     * @param upper The upper boundary value or expression.
     * @param [options] Boundary configuration options (see `BetweenOptions`).
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.withColumns($df.col("a").between(1, 2).alias("in_range"));
     */
    between(lower: ComparisonArg, upper: ComparisonArg, options: BetweenOptions = {}): ColumnExpr<boolean> {
        const closed = options.closed ?? "both";
        const lowerBound = (closed === "both" || closed === "left") ? this.ge(lower) : this.gt(lower);
        const upperBound = (closed === "both" || closed === "right") ? this.le(upper) : this.lt(upper);

        return lowerBound.and(upperBound);
    }

    /**
     * Aggregation: Computes bitwise AND across all elements in the group.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.select($df.col("a").bitwiseAnd().alias("res"));
     */
    bitwiseAnd(): ColumnExpr<number> {
        return this._deriveAgg(v => reduceBitwise(v, (a, b) => a & b), { outputType: "infer" });
    }

    /**
     * Aggregation: Computes bitwise OR across all elements in the group.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.select($df.col("a").bitwiseOr().alias("res"));
     */
    bitwiseOr(): ColumnExpr<number> {
        return this._deriveAgg(v => reduceBitwise(v, (a, b) => a | b), { outputType: "infer" });
    }

    /**
     * Aggregation: Computes bitwise XOR across all elements in the group.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.select($df.col("a").bitwiseXor().alias("res"));
     */
    bitwiseXor(): ColumnExpr<number> {
        return this._deriveAgg(v => reduceBitwise(v, (a, b) => a ^ b), { outputType: "infer" });
    }

    /**
     * Coerces the column data type to another type.
     *
     * @param dataType Registered target data type (e.g. `$df.Int32`, `$df.Utf8`).
     * @param [options] Type casting options (e.g. `{ strict: false }` to produce nulls instead of throwing on invalid values).
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.withColumns($df.col("a").cast($df.Float64).alias("float_a"));
     */
    cast(dataType: RegisteredDataType, options: CastOptions = {}): ColumnExpr<unknown> {
        const strict = options.strict ?? true;
        const derivedInst = this._deriveUnary((v) => strict ? dataType.coerce(v) : (() => {
            try { return dataType.coerce(v); } catch { return null; }
        })(), { outputType: dataType });
        derivedInst._castType = dataType;
        return derivedInst;
    }

    /**
     * Computes the cube root of the column values.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [1, 8, -27] });
     * df.withColumns($df.col("a").cbrt().alias("cbrt_a"));
     * @example
     * // Edge cases: null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [0, null, NaN, Infinity, -Infinity] });
     * df.withColumns($df.col("a").cbrt().alias("cbrt_a"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "8", new Date("invalid")] });
     * df.withColumns($df.col("a").cbrt().alias("cbrt_a"));
     */
    cbrt(): ColumnExpr<number> {
        return this._deriveUnary(Math.cbrt, { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Rounds column values up to the nearest integer.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [1.234, -2.789, 3.5] });
     * df.withColumns($df.col("a").ceil().alias("ceil_a"));
     * @example
     * // Edge cases: null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [null, NaN, Infinity, -Infinity] });
     * df.withColumns($df.col("a").ceil().alias("ceil_a"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", true, "1.5", new Date("invalid")] });
     * df.withColumns($df.col("a").ceil().alias("ceil_a"));
     */
    ceil(): ColumnExpr<number> {
        return this._deriveUnary(Math.ceil, { numeric: true, outputType: "same" });
    }

    /**
     * Clamps column values between lower and upper numeric thresholds.
     * @param lower The lower threshold value (default: null).
     * @param upper The upper threshold value (default: null).
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [1, 2, 3, 4, 5] });
     * df.withColumns($df.col("a").clip(2, 4).alias("clipped"));
     * @example
     * // Edge cases: one-sided bounds, null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [null, NaN, -Infinity, Infinity, 10] });
     * df.withColumns($df.col("a").clip(0, null).alias("clipped"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "3", new Date("invalid")] });
     * df.withColumns($df.col("a").clip(2, 4).alias("clipped"));
     */
    clip(lower: number | null = null, upper: number | null = null): ColumnExpr<number> {
        return this._deriveUnary((v) => clamp(v, { min: lower, max: upper, safe: false }), { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Returns absolute value of expr with the sign of other.
     * @param val The sign source value or column expression.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [1, -2, 3], b: [-1, 1, -1] });
     * df.withColumns($df.col("a").copySign($df.col("b")).alias("signed"));
     * @example
     * // Edge cases: zero, null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [5, null, NaN, Infinity], b: [0, -1, 1, -Infinity] });
     * df.withColumns($df.col("a").copySign($df.col("b")).alias("signed"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "5"], b: [-1, -1, "-1"] });
     * df.withColumns($df.col("a").copySign($df.col("b")).alias("signed"));
     */
    copySign(val: NumericArg): ColumnExpr<number> {
        return this._deriveBinary(val, (v, r) => Math.abs(v) * (Object.is(r, -0) || r < 0 ? -1 : 1), { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Aggregation: Computes the Pearson correlation coefficient between this column and another column expression or numeric array.
     *
     * Computes the sample Pearson product-moment correlation coefficient $r \in [-1, 1]$ using a single-pass,
     * numerically stable Welford algorithm. Pairs containing `null`, `undefined`, or `NaN` are automatically
     * dropped (pairwise deletion). Returns `null` if fewer than 2 valid pairs exist or if either column has zero variance.
     *
     * @param {NumericSeriesArg} other The target column expression, numeric literal, or numeric array to correlate with.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3], b: [10, 20, 30] });
     * df.select($df.col("a").corr($df.col("b")).alias("correlation"));
     */
    corr(other: NumericSeriesArg): ColumnExpr<number | null> {
        return this._deriveAggBinary(other, pairs => computeStatisticalMatrix(pairs)?.correlation ?? null, { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Computes the cosine of the column values.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [0, Math.PI / 2, Math.PI] });
     * df.withColumns($df.col("a").cos().alias("cos_a"));
     * @example
     * // Edge cases: null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [null, NaN, Infinity, -Infinity] });
     * df.withColumns($df.col("a").cos().alias("cos_a"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "0", new Date("invalid")] });
     * df.withColumns($df.col("a").cos().alias("cos_a"));
     */
    cos(): ColumnExpr<number> {
        return this._deriveUnary(Math.cos, { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Computes the hyperbolic cosine of the column values.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [0, 1, -1] });
     * df.withColumns($df.col("a").cosh().alias("cosh_a"));
     * @example
     * // Edge cases: null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [null, NaN, Infinity, -Infinity] });
     * df.withColumns($df.col("a").cosh().alias("cosh_a"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", true, "1", new Date("invalid")] });
     * df.withColumns($df.col("a").cosh().alias("cosh_a"));
     */
    cosh(): ColumnExpr<number> {
        return this._deriveUnary(Math.cosh, { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Computes the cotangent of the column values.
     * @note Returns `null` when `tan(x) === 0` (e.g., at `0` or multiples of `Ï€`) or for non-finite `Infinity` / `-Infinity`; returns `NaN` for `NaN`.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [Math.PI / 4, Math.PI / 2, 1] });
     * df.withColumns($df.col("a").cot().alias("cot_a"));
     * @example
     * // Edge cases: tan(x) === 0, null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [0, null, NaN, Infinity, -Infinity] });
     * df.withColumns($df.col("a").cot().alias("cot_a"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "1", new Date("invalid")] });
     * df.withColumns($df.col("a").cot().alias("cot_a"));
     */
    cot(): ColumnExpr<number> {
        return this._deriveUnary((v) => {
            if (Number.isNaN(v)) return NaN;
            if (!isValidNumber(v)) return null;
            return safeDiv(1, Math.tan(v));
        }, { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Aggregation: Returns the count of records inside the group or column.
     * @param {CountOptions} [options={}] Configuration options for counting.
     * @example
     * const df = $df.dataFrame({ group: ["A", "A", "B"], val: [10, 20, 30] });
     * df.groupBy("group").agg($df.col("val").count().alias("cnt"));
     */
    count(options: CountOptions = {}): ColumnExpr<number> {
        return this._deriveAgg(v => options.includeNulls ? v.length : getArrayStats(v).nonNullCount, { outputType: DataTypeRegistry.Int32 });
    }

    /**
     * Aggregation: Computes the sample covariance between this column and another column expression or numeric array.
     *
     * Computes sample covariance with $N - 1$ degrees of freedom using a single-pass,
     * numerically stable Welford algorithm. Pairs containing `null`, `undefined`, or `NaN`
     * are automatically dropped (pairwise deletion). Returns `null` if fewer than 2 valid pairs exist.
     *
     * @param {NumericSeriesArg} other The target column expression, numeric literal, or numeric array to compute covariance with.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3], b: [10, 20, 30] });
     * df.select($df.col("a").cov($df.col("b")).alias("covariance"));
     */
    cov(other: NumericSeriesArg): ColumnExpr<number | null> {
        return this._deriveAggBinary(other, pairs => computeStatisticalMatrix(pairs)?.covariance ?? null, { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Window: Computes cumulative count.
     * @param reverse Flag indicating whether to compute from reverse direction.
     * @example
     * const df = $df.dataFrame({ val: [10, 20, 30] });
     * df.withColumns($df.col("val").cumCount().alias("c_count"));
     */
    cumCount(reverse: boolean = false): ColumnExpr<number> {
        return this._cum(reverse, 0, (acc: number) => acc + 1, { outputType: DataTypeRegistry.Int32 });
    }

    /**
     * Window: Computes cumulative maximum value.
     * @param reverse Flag indicating whether to compute in reverse direction.
     * @example
     * const df = $df.dataFrame({ val: [20, 10, 30, 15] });
     * df.withColumns($df.col("val").cumMax().alias("c_max"));
     */
    cumMax(reverse: boolean = false): ColumnExpr<T> {
        return this._cum(reverse, null, (acc: number | null, val: number) => (acc === null || val > acc ? val : acc), { outputType: "same" });
    }

    /**
     * Window: Computes cumulative minimum value.
     * @param reverse Flag indicating whether to compute in reverse direction.
     * @example
     * const df = $df.dataFrame({ val: [20, 30, 10, 15] });
     * df.withColumns($df.col("val").cumMin().alias("c_min"));
     */
    cumMin(reverse: boolean = false): ColumnExpr<T> {
        return this._cum(reverse, null, (acc: number | null, val: number) => (acc === null || val < acc ? val : acc), { outputType: "same" });
    }

    /**
     * Window: Computes cumulative product of values.
     * @param reverse Flag indicating whether to compute in reverse direction.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.withColumns($df.col("a").cumProd().alias("c_prod"));
     */
    cumProd(reverse: boolean = false): ColumnExpr<number> {
        return this._cum(reverse, 1, (acc: number, val: number) => acc * val, { outputType: "infer" }, (acc, hasValid) => (hasValid ? acc : null));
    }

    /**
     * Window: Computes cumulative sum of values.
     * @param reverse Flag indicating whether to compute in reverse direction.
     * @example
     * const df = $df.dataFrame({ val: [10, 20, 30] });
     * df.withColumns($df.col("val").cumSum().alias("c_sum"));
     */
    cumSum(reverse: boolean = false): ColumnExpr<number> {
        return this._cum(reverse, 0, (acc: number, val: number) => acc + val, { outputType: "infer" });
    }

    /**
     * Converts angles from radians to degrees.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [0, Math.PI / 2, Math.PI] });
     * df.withColumns($df.col("a").degrees().alias("deg"));
     * @example
     * // Edge cases: null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [null, NaN, Infinity, -Infinity] });
     * df.withColumns($df.col("a").degrees().alias("deg"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "3.14", new Date("invalid")] });
     * df.withColumns($df.col("a").degrees().alias("deg"));
     */
    degrees(): ColumnExpr<number> {
        return this._deriveUnary((v) => (typeof v === "bigint" ? Number(v) : v) * (180 / Math.PI), { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Divides column values by a scalar or another column expression.
     * @param val The denominator value or column expression.
     * @note Division by `0` returns `null` rather than `Infinity` or `NaN`.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [10, 20, 30] });
     * df.withColumns($df.col("a").div(2).alias("div_a"));
     * @example
     * // Edge cases: division by zero, null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [10, null, NaN, Infinity], b: [0, 2, 2, 2] });
     * df.withColumns($df.col("a").div($df.col("b")).alias("div_a"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "10", new Date("invalid")] });
     * df.withColumns($df.col("a").div(2).alias("div_a"));
     */
    div(val: NumericArg): ColumnExpr<number> {
        return this._deriveBinary<NumericValue, NumericValue>(val, safeDiv, { numeric: true, outputType: "infer" });
    }

    /**
     * Aggregation: Computes the dot product between this column and another column expression, numeric scalar, or array.
     *
     * Computes $\mathbf{x} \cdot \mathbf{y} = \sum_{i} x_i y_i$. Pairs containing `null`, `undefined`, or non-finite values
     * (`NaN`, `Infinity`) are automatically dropped. Returns `null` if no valid pairs exist or if the DataFrame is empty.
     *
     * @param {NumericSeriesArg} other The other column expression, numeric literal, or numeric array to compute the dot product with.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3], b: [10, 20, 30] });
     * df.select($df.col("a").dot($df.col("b")).alias("dot_product"));
     */
    dot(other: NumericSeriesArg): ColumnExpr<number | null> {
        return this._deriveAggBinary(other, pairs => computeDotProduct(pairs), { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Aggregation: Computes the Shannon entropy of a column or group.
     * @param options Entropy options ({ base?: number, normalize?: boolean }, default base=Math.E, normalize=true).
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.select($df.col("a").entropy().alias("h"));
     */
    entropy(options: EntropyOptions = { base: Math.E, normalize: true }): ColumnExpr<number | null> {
        return this._deriveAgg(v => computeEntropy(v, options), { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Boolean comparison: Returns true if column values match the specified value exactly under Kleene logic.
     *
     * Evaluates strict equality (`===`) between this column and `val`. Under standard three-valued (Kleene) logic,
     * comparing any value to `null` or `undefined` yields `null` (unknown). In IEEE-754 arithmetic, `NaN === NaN` yields `false`.
     *
     * @param {ComparisonArg} val The value, literal array, or column expression to compare against.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.withColumns($df.col("a").eq(2).alias("is_two"));
     */
    eq(val: ComparisonArg): ColumnExpr<boolean> {
        return this._deriveBinary(val, (v, r) => v === r, { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Equivalence comparison that treats null and missing values as equal to each other.
     *
     * Returns `true` if both values are identical, or if both values are nullish (`null` or `undefined`).
     * Returns `false` if one value is nullish while the other is non-null. Non-null values follow standard equality.
     *
     * @param {ComparisonArg} val The value, literal array, or column expression to compare against.
     * @example
     * const df = $df.dataFrame({ a: [1, null, 3] });
     * df.withColumns($df.col("a").eqMissing(null).alias("is_missing"));
     */
    eqMissing(val: ComparisonArg): ColumnExpr<boolean> {
        return this._derive((vArray, columns) => {
            const rResolved = this._resolve(val, columns, vArray.length);
            return compareMissing(vArray, rResolved);
        }, { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Window: Computes exponentially weighted moving kurtosis.
     * @param options Configuration specifying decay rate (`alpha`, `span`, `com`, `halfLife`), `adjust`, `minSamples`, `ignoreNulls`, and optional `by`.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 2, 3, 10] });
     * df.withColumns($df.col("a").ewmKurt({ alpha: 0.5 }).alias("ewm_kurt"));
     */
    ewmKurt(options: EwmKurtOptions): ColumnExpr<number | null> {
        return this._ewmUnary(options, s => {
            if (s.count < 2 || !s.m2Sum || s.m2Sum <= 0) return null;
            const m2 = s.m2Sum / s.count;
            const m4 = s.m4Sum / s.count;
            const g2 = (m4 / (m2 * m2)) - 3;
            return isValidNumber(g2) ? g2 : null;
        }, { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Window: Computes exponentially weighted moving average (mean).
     * @param options Configuration specifying decay rate (`alpha`, `span`, `com`, `halfLife`), `adjust`, `minSamples`, `ignoreNulls`, and optional `by`.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.withColumns($df.col("a").ewmMean({ alpha: 0.5 }).alias("ewm_mean"));
     */
    ewmMean(options: EwmMeanOptions): ColumnExpr<number | null> {
        return this._ewmUnary(options, s => s.mean, { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Window: Computes exponentially weighted moving skewness.
     * @param options Configuration specifying decay rate (`alpha`, `span`, `com`, `halfLife`), `adjust`, `minSamples`, `ignoreNulls`, optional `bias`, and optional `by`.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.withColumns($df.col("a").ewmSkew({ alpha: 0.5 }).alias("ewm_skew"));
     */
    ewmSkew(options: EwmSkewOptions): ColumnExpr<number | null> {
        return this._ewmUnary(options, s => {
            if (s.count < 2 || !s.m2Sum || s.m2Sum <= 0) return null;
            const m2 = s.m2Sum / s.count;
            const m3 = s.m3Sum / s.count;
            const g1 = m3 / Math.pow(m2, 1.5);
            return isValidNumber(g1) ? g1 : null;
        }, { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Window: Computes exponentially weighted moving standard deviation.
     * @param options Configuration specifying decay rate (`alpha`, `span`, `com`, `halfLife`), `adjust`, `minSamples`, `ignoreNulls`, and optional `by`.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.withColumns($df.col("a").ewmStd({ alpha: 0.5 }).alias("ewm_std"));
     */
    ewmStd(options: EwmStdOptions): ColumnExpr<number | null> {
        return this._ewmUnary(options, s => s.count < 2 ? null : s.std, { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Window: Computes exponentially weighted moving sum.
     * @param options Configuration specifying decay rate (`alpha`, `span`, `com`, `halfLife`), `minSamples`, `ignoreNulls`, and optional `by`.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.withColumns($df.col("a").ewmSum({ alpha: 0.5 }).alias("ewm_sum"));
     */
    ewmSum(options: EwmSumOptions): ColumnExpr<number | null> {
        return this._ewmUnary(options, s => s.weightedSum, { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Window: Computes exponentially weighted moving variance.
     * @param options Configuration specifying decay rate (`alpha`, `span`, `com`, `halfLife`), `adjust`, `minSamples`, `ignoreNulls`, and optional `by`.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.withColumns($df.col("a").ewmVariance({ alpha: 0.5 }).alias("ewm_var"));
     */
    ewmVariance(options: EwmVarianceOptions): ColumnExpr<number | null> {
        return this._ewmUnary(options, s => s.count < 2 ? null : s.variance, { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Computes natural exponent (e^x) of the column values.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [0, 1, 2] });
     * df.withColumns($df.col("a").exp().alias("exp_a"));
     * @example
     * // Edge cases: null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [null, NaN, Infinity, -Infinity] });
     * df.withColumns($df.col("a").exp().alias("exp_a"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", true, "1", new Date("invalid")] });
     * df.withColumns($df.col("a").exp().alias("exp_a"));
     */
    exp(): ColumnExpr<number> {
        return this._deriveUnary(Math.exp, { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Computes e^x - 1 for each element in the column.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [0, 1, -1] });
     * df.withColumns($df.col("a").expm1().alias("expm1_a"));
     * @example
     * // Edge cases: null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [null, NaN, Infinity, -Infinity] });
     * df.withColumns($df.col("a").expm1().alias("expm1_a"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "1", new Date("invalid")] });
     * df.withColumns($df.col("a").expm1().alias("expm1_a"));
     */
    expm1(): ColumnExpr<number> {
        return this._deriveUnary(Math.expm1, { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Replaces targeted values ("null", "nan", or "all") with a specified value or strategy.
     * @param {FillTarget} target The target value type to replace: "null", "nan", or "all".
     * @param {FillOptions} [options={}] Configuration options specifying replacement value, strategy, and optional limit.
     * @example
     * const df = $df.dataFrame({ a: [1, null, 3] });
     * df.withColumns($df.col("a").fill("null", { value: 0 }).alias("filled"));
     */
    fill(
        target: FillTarget,
        options: FillOptions = {}
    ): ColumnExpr<T> {
        let {
            value = undefined,
            strategy = undefined,
            limit = undefined
        } = options;

        return this._derive((vArray, columns) => {
            const height = vArray.length;
            const result = Array.from(vArray);

            if (strategy === "zero") {
                value = 0;
            } else if (strategy === "one") {
                value = 1;
            } else if (strategy === "min" || strategy === "max" || strategy === "mean") {
                value = (getArrayStats(vArray) as unknown as Record<string, number | null>)[strategy];
            } else if (strategy && strategy !== "forward" && strategy !== "backward") {
                throw new InvalidArgumentError(`Unsupported fill strategy: "${strategy}"`);
            }

            const isDirectional = strategy === "forward" || strategy === "backward";
            const resolved = value !== undefined ? this._resolve(value, columns, height) : null;
            const isArr = isArrayOrTypedArray(resolved);

            const isTarget = (() => {
                if (this._isColExpr(target)) {
                    const mask = this._resolve(target, columns, height);
                    return isArrayOrTypedArray(mask) ? (_: unknown, i: number) => Boolean(mask[i]) : () => Boolean(mask);
                }
                if (target === "null") return (v: unknown) => v == null;
                if (target === "nan") return (v: unknown) => typeof v === "number" && Number.isNaN(v);
                if (target === "all") return (v: unknown) => v == null || (typeof v === "number" && Number.isNaN(v));
                return (v: unknown) => Object.is(v, target);
            })();

            let lastVal: unknown = null;
            let consec = 0;

            fillSequence(result, null, {
                mode: "independent",
                reverse: strategy === "backward",
                condition: (v: unknown, i: number) => isTarget(v, i),
                step: ({ originalValue, absoluteIndex }) => {
                    if (!isDirectional) {
                        return isArr ? resolved[absoluteIndex] : resolved;
                    }

                    if (!isTarget(originalValue, absoluteIndex)) {
                        lastVal = originalValue;
                        consec = 0;
                        return originalValue;
                    }

                    if (lastVal !== null && (limit === undefined || consec < limit)) {
                        consec++;
                        return lastVal;
                    }

                    return originalValue;
                }
            });

            return result;
        }, { outputType: "same" });
    }

    /**
     * Filters elements of the column expression where the predicate evaluates to truthy.
     * @param predicate Boolean column expression used to filter values.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.select($df.col("a").filter($df.col("a").gt(1)).alias("filtered"));
     */
    filter(predicate: IExpr): ColumnExpr<T> {
        return this._derive((vArray, columns) => {
            const mask = evaluateExpression(predicate, columns, vArray.length);
            return filterByMask(vArray, mask, { nullify: !(ELEMENT_MARKER in columns) });
        }, { outputType: "same" });
    }

    /**
     * Aggregation: Finds the first value in the group.
     * @example
     * const df = $df.dataFrame({ group: ["A", "A", "B"], val: [10, 20, 30] });
     * df.groupBy("group").agg($df.col("val").first().alias("first_val"));
     */
    first(): ColumnExpr<T> {
        return this._deriveAgg(v => v[0] ?? null, { outputType: "same" });
    }

    /**
     * Rounds column values down to the nearest integer.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [1.234, -2.789, 3.5] });
     * df.withColumns($df.col("a").floor().alias("floor_a"));
     * @example
     * // Edge cases: null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [null, NaN, Infinity, -Infinity] });
     * df.withColumns($df.col("a").floor().alias("floor_a"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "-2.5", new Date("invalid")] });
     * df.withColumns($df.col("a").floor().alias("floor_a"));
     */
    floor(): ColumnExpr<number> {
        return this._deriveUnary(Math.floor, { numeric: true, outputType: "same" });
    }

    /**
     * Performs integer division floor(x / y) on column values.
     * @param val The divisor value or column expression.
     * @note Division by `0` returns `null` rather than `Infinity` or `NaN`.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [7, -7, 8] });
     * df.withColumns($df.col("a").floorDiv(2).alias("fdiv"));
     * @example
     * // Edge cases: division by zero, null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [7, null, NaN, Infinity], b: [0, 2, 2, 2] });
     * df.withColumns($df.col("a").floorDiv($df.col("b")).alias("fdiv"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "7", new Date("invalid")] });
     * df.withColumns($df.col("a").floorDiv(2).alias("fdiv"));
     */
    floorDiv(val: NumericArg): ColumnExpr<number> {
        return this._deriveBinary<NumericValue, NumericValue>(val, (v, r) => {
            if (r === 0 || r === 0n) return null;
            if (typeof v === "bigint" || typeof r === "bigint") {
                const bv = BigInt(v);
                const br = BigInt(r);
                const q = bv / br;
                const rem = bv % br;
                return (rem !== 0n && ((bv < 0n) !== (br < 0n))) ? q - 1n : q;
            }
            return Math.floor(v / r);
        }, { numeric: true, outputType: "infer" });
    }

    /**
     * Boolean comparison: Returns true if greater than or equal to argument.
     * @param val The value or column expression to compare against.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.withColumns($df.col("a").ge(2).alias("ge_two"));
     */
    ge(val: ComparisonArg): ColumnExpr<boolean> {
        return this._deriveBinary(val, (v, r) => v >= r, { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Boolean comparison: Returns true if column value is greater than argument.
     * @param val The value or column expression to compare against.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.withColumns($df.col("a").gt(2).alias("gt_two"));
     */
    gt(val: ComparisonArg): ColumnExpr<boolean> {
        return this._deriveBinary(val, (v, r) => v > r, { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Computes the hypotenuse sqrt(x^2 + y^2) of two values.
     * @param val The other numeric value or column expression.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [3, 5, 8], b: [4, 12, 15] });
     * df.withColumns($df.col("a").hypot($df.col("b")).alias("hypot_a"));
     * @example
     * // Edge cases: zero, null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [0, null, NaN, Infinity], b: [0, 4, 4, 4] });
     * df.withColumns($df.col("a").hypot($df.col("b")).alias("hypot_a"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "3"], b: [4, 4, "4"] });
     * df.withColumns($df.col("a").hypot($df.col("b")).alias("hypot_a"));
     */
    hypot(val: NumericArg): ColumnExpr<number> {
        return this._deriveBinary(val, Math.hypot, { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Aggregation: Combines all values in the group into a single array/list cell.
     * @example
     * const df = $df.dataFrame({ group: ["A", "A", "B"], val: [10, 20, 30] });
     * df.groupBy("group").agg($df.col("val").implode().alias("list_val"));
     */
    implode(): ColumnExpr<T[]> {
        const outputType = this._targetType ? DataTypeRegistry.Array(this._targetType as RegisteredDataType) : "infer";
        return this._deriveAgg(v => v.slice(), { outputType });
    }

    /**
     * Determines if floating-point values are approximately equal within tolerances.
     * @note Non-numeric values (strings, booleans, invalid Dates) evaluate to `null`.
     * @param other The value or expression to compare against.
     * @param options Tolerance values absolute (absTol) and relative (relTol), and NaN options.
     * @example
     * // Compare against a scalar with default tolerances
     * const df = $df.dataFrame({ a: [1.0, 1.000000001, 2.0] });
     * df.withColumns($df.col("a").isClose(1.0).alias("close"));
     * @example
     * // Custom tolerances and NaN equality
     * const df = $df.dataFrame({ a: [1.0, NaN, Infinity], b: [1.05, NaN, Infinity] });
     * df.select($df.col("a").isClose($df.col("b"), { absTol: 0.1, nansEqual: true }));
     * @example
     * // Non-numeric values evaluate to null
     * const df = $df.dataFrame({ a: ["1.0", false, new Date("invalid")] });
     * df.select($df.col("a").isClose(1.0));
     */
    isClose(
        other: unknown,
        {
            absTol = 1e-8,
            relTol = 1e-8,
            nansEqual = false
        }: IsCloseOptions = {}
    ): ColumnExpr<boolean> {
        return this._deriveBinary(other, (v, o) => {
            if (isValidNumber(v) && isValidNumber(o)) {
                const absDiff = Math.abs(v - o);
                const threshold = Math.max(relTol * Math.max(Math.abs(v), Math.abs(o)), absTol);
                return absDiff <= threshold;
            }
            if (Number.isNaN(v) && Number.isNaN(o)) return nansEqual;
            return v === o;
        }, { numeric: true, outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Checks if values are finite numbers (not NaN or Infinity).
     * @example
     * const df = $df.dataFrame({ a: [1, NaN, Infinity] });
     * df.withColumns($df.col("a").isFinite().alias("finite"));
     */
    isFinite(): ColumnExpr<boolean> {
        return this._deriveUnary(Number.isFinite, { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Checks if column values are members of a specified array or list.
     * @param values An array of candidate values or a single value to match against.
     * @example
     * const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
     * df.withColumns($df.col("s").isIn(["apple", "banana"]).alias("in_list"));
     */
    isIn(values: ComparisonArg): ColumnExpr<boolean> {
        return this._derive((vArray, columns) => computeIsIn(vArray, columns, values), { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Checks if values are positive or negative Infinity.
     * @example
     * const df = $df.dataFrame({ a: [1, NaN, Infinity] });
     * df.withColumns($df.col("a").isInfinite().alias("inf"));
     */
    isInfinite(): ColumnExpr<boolean> {
        return this._deriveUnary((v) => v === Infinity || v === -Infinity, { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Checks if values are NaN.
     * @example
     * const df = $df.dataFrame({ a: [1, NaN, Infinity] });
     * df.withColumns($df.col("a").isNan().alias("nan"));
     */
    isNan(): ColumnExpr<boolean> {
        return this._deriveUnary(Number.isNaN, { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Checks if column values match the N-th distinct value by positive or negative index position.
     * @param index The 0-based or negative index position into the ordered distinct values (e.g. 0 for first distinct, -1 for last distinct).
     * @param options Configuration options (`{ nullOnOob?: boolean }`).
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.withColumns($df.col("a").isNDistinct(0).alias("is_first"));
     */
    isNDistinct(index: number, options: IsNDistinctOptions = {}): ColumnExpr<boolean> {
        const { nullOnOob = true } = options;
        let lastGroup: unknown[] | null = null;
        let lastTarget: unknown = null;
        return this._window((group, _indices, k) => {
            if (group !== lastGroup) {
                lastGroup = group;
                const { values } = getUniqueArrayStats(group, { strict: true, includeNulls: false });
                lastTarget = getArrayElement(values, index, nullOnOob);
            }
            const val = group[k];
            if (val == null || lastTarget == null) return null;
            return isScalarEqual(val, lastTarget);
        }, { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Checks if column values are null, undefined, or missing.
     * @example
     * const df = $df.dataFrame({ a: [1, null, 3] });
     * df.withColumns($df.col("a").isNull().alias("missing"));
     */
    isNull(): ColumnExpr<boolean> {
        return this.eqMissing(null);
    }

    /**
     * Checks if values occur exactly once in the column.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 2, 3] });
     * df.withColumns($df.col("a").isUnique().alias("uniq"));
     */
    isUnique(): ColumnExpr<boolean> {
        let lastGroup: unknown[] | null = null;
        let lastFreqs: Map<unknown, number> | null = null;
        return this._window((group, _indices, k) => {
            if (group !== lastGroup || !lastFreqs) {
                lastGroup = group;
                lastFreqs = getUniqueArrayStats(group, { strict: true }).frequencies;
            }
            return lastFreqs.get(group[k]) === 1;
        }, { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Aggregation: Computes the kurtosis (peakedness/tailedness) of a numeric column.
     * @param options Kurtosis calculation options ({ fisher?: boolean, bias?: boolean }, default fisher=true, bias=true).
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 2, 3, 10] });
     * df.select($df.col("a").kurtosis().alias("kurt"));
     */
    kurtosis(options: KurtosisOptions = {}): ColumnExpr<number | null> {
        return this._deriveAgg(v => computeKurtosis(v, options), { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Window: Shifts values down by offset, filling missing slots with default value.
     * @param offset Number of rows to shift down (default 1).
     * @param options Shift options configuring fallback fillValue (default null).
     * @example
     * const df = $df.dataFrame({ val: [10, 20, 30] });
     * df.withColumns($df.col("val").lag(1, { fillValue: 0 }).alias("prev"));
     */
    lag(offset: number = 1, options: ShiftOptions = {}): ColumnExpr<T> {
        const fillValue = options.fillValue ?? null;

        return this._window((vals, _, currIdx) => {
            const targetIndex = currIdx - offset;
            if (targetIndex >= 0 && targetIndex < vals.length) {
                const val = vals[targetIndex];
                return val === undefined ? fillValue : val;
            }
            return fillValue;
        }, { outputType: "same" });
    }

    /**
     * Aggregation: Finds the last value in the group.
     * @example
     * const df = $df.dataFrame({ group: ["A", "A", "B"], val: [10, 20, 30] });
     * df.groupBy("group").agg($df.col("val").last().alias("last_val"));
     */
    last(): ColumnExpr<T> {
        return this._deriveAgg(v => v[v.length - 1] ?? null, { outputType: "same" });
    }

    /**
     * Boolean comparison: Returns true if less than or equal to argument.
     * @param val The value or column expression to compare against.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.withColumns($df.col("a").le(2).alias("le_two"));
     */
    le(val: ComparisonArg): ColumnExpr<boolean> {
        return this._deriveBinary(val, (v, r) => v <= r, { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Window: Shifts values up by offset, filling missing slots with default value.
     * @param offset Number of rows to shift up (default 1).
     * @param options Shift options configuring fallback fillValue (default null).
     * @example
     * const df = $df.dataFrame({ val: [10, 20, 30] });
     * df.withColumns($df.col("val").lead(1, { fillValue: 0 }).alias("next"));
     */
    lead(offset: number = 1, options: ShiftOptions = {}): ColumnExpr<T> {
        return this.lag(-offset, options);
    }

    /**
     * Computes the logarithm of positive values with a specified base.
     * @param base The base of the logarithm (default: Math.E).
     * @note Returns `null` for values `<= 0`.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [1, 10, 100] });
     * df.withColumns($df.col("a").log(10).alias("log_a"));
     * @example
     * // Edge cases: non-positive domain, null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [0, -5, null, NaN, Infinity] });
     * df.withColumns($df.col("a").log().alias("log_a"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "10", new Date("invalid")] });
     * df.withColumns($df.col("a").log(10).alias("log_a"));
     */
    log(base: number = Math.E): ColumnExpr<number> {
        return this._deriveUnary(
            base === Math.E ? Math.log : (v) => Math.log(v) / Math.log(base),
            { numeric: true, outputType: DataTypeRegistry.Float64 }
        );
    }

    /**
     * Computes natural logarithm of 1 + x.
     * @note Returns `null` for values `<= -1`.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [0, 1, 2] });
     * df.withColumns($df.col("a").log1p().alias("log1p_a"));
     * @example
     * // Edge cases: domain boundary (<= -1), null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [-1, -2, null, NaN, Infinity] });
     * df.withColumns($df.col("a").log1p().alias("log1p_a"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "1", new Date("invalid")] });
     * df.withColumns($df.col("a").log1p().alias("log1p_a"));
     */
    log1p(): ColumnExpr<number> {
        return this._deriveUnary(Math.log1p, { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Boolean comparison: Returns true if less than argument.
     * @param val The value or column expression to compare against.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.withColumns($df.col("a").lt(2).alias("lt_two"));
     */
    lt(val: ComparisonArg): ColumnExpr<boolean> {
        return this._deriveBinary(val, (v, r) => v < r, { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Aggregation: Finds the maximum value in the group.
     * @example
     * const df = $df.dataFrame({ group: ["A", "A", "B"], val: [10, 20, 30] });
     * df.groupBy("group").agg($df.col("val").max().alias("max_val"));
     */
    max(): ColumnExpr<T> {
        return this._deriveAgg(v => getArrayStats(v).max, { outputType: "same" });
    }

    /**
     * Aggregation: Finds the value in this column corresponding to the maximum value in the `by` expression.
     * @param by Column or expression to order by.
     * @example
     * const df = $df.dataFrame({ group: ["A", "A", "B"], val: [10, 20, 30] });
     * df.select($df.col("group").maxBy($df.col("val")).alias("top_group"));
     */
    maxBy(by: ComparisonArg): ColumnExpr<T> {
        return this._deriveAggBinary(by, p => computeBy(p, "maxIdx"), { outputType: "same" });
    }

    /**
     * Aggregation: Computes the arithmetic mean of elements in the group.
     * @example
     * const df = $df.dataFrame({ group: ["A", "A", "B"], val: [10, 20, 30] });
     * df.groupBy("group").agg($df.col("val").mean().alias("mean_val"));
     */
    mean(): ColumnExpr<number | null> {
        return this._deriveAgg(v => getArrayStats(v).mean, { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Aggregation: Computes the 50th percentile median.
     * @example
     * const df = $df.dataFrame({ group: ["A", "A", "B"], val: [10, 20, 30] });
     * df.groupBy("group").agg($df.col("val").median().alias("med"));
     */
    median(): ColumnExpr<number | null> {
        return this.quantile(0.5);
    }

    /**
     * Aggregation: Finds the minimum value in the group.
     * @example
     * const df = $df.dataFrame({ group: ["A", "A", "B"], val: [10, 20, 30] });
     * df.groupBy("group").agg($df.col("val").min().alias("min_val"));
     */
    min(): ColumnExpr<T> {
        return this._deriveAgg(v => getArrayStats(v).min, { outputType: "same" });
    }

    /**
     * Aggregation: Finds the value in this column corresponding to the minimum value in the `by` expression.
     * @param by Column or expression to order by.
     * @example
     * const df = $df.dataFrame({ group: ["A", "A", "B"], val: [10, 20, 30] });
     * df.select($df.col("group").minBy($df.col("val")).alias("lowest_group"));
     */
    minBy(by: ComparisonArg): ColumnExpr<T> {
        return this._deriveAggBinary(by, p => computeBy(p, "minIdx"), { outputType: "same" });
    }

    /**
     * Computes modulo remainder (x % y) of column values.
     * @param val The divisor value or column expression.
     * @note Division by `0` returns `null` rather than `NaN`.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [5, -5, 6] });
     * df.withColumns($df.col("a").mod(3).alias("mod_a"));
     * @example
     * // Edge cases: modulo by zero, null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [5, null, NaN, Infinity], b: [0, 2, 2, 2] });
     * df.withColumns($df.col("a").mod($df.col("b")).alias("mod_a"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "5", new Date("invalid")] });
     * df.withColumns($df.col("a").mod(3).alias("mod_a"));
     */
    mod(val: NumericArg): ColumnExpr<number> {
        return this._deriveBinary(val, (v, r) => r === 0 ? null : v % r, { numeric: true, outputType: "infer" });
    }

    /**
     * Aggregation: Finds the statistical mode (most frequent value).
     * @example
     * const df = $df.dataFrame({ group: ["A", "A", "B"] });
     * df.select($df.col("group").mode().alias("mode_group"));
     */
    mode(): ColumnExpr<T> {
        const res = this._deriveAgg<this>(v => computeMode(v), { outputType: "same" });
        res._binaryMeta = undefined;
        return res as unknown as ColumnExpr<T>;
    }

    /**
     * Multiplies column values by a scalar or another column expression.
     * @param val The multiplier value or column expression.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.withColumns($df.col("a").mul(5).alias("multiplied"));
     * @example
     * // Edge cases: zero, null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [0, null, NaN, Infinity], b: [5, 5, 5, 2] });
     * df.withColumns($df.col("a").mul($df.col("b")).alias("multiplied"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "-3", new Date("invalid")] });
     * df.withColumns($df.col("a").mul(2).alias("multiplied"));
     */
    mul(val: NumericArg): ColumnExpr<number> {
        return this._deriveBinary(val, (v, r) => v * r, { numeric: true, outputType: "infer" });
    }

    /**
     * Aggregation: Finds the maximum value in the group, taking NaN values into account (NaN propagates).
     * @example
     * const df = $df.dataFrame({ val: [10, NaN, 30] });
     * df.select($df.col("val").nanMax().alias("nan_max_val"));
     */
    nanMax(): ColumnExpr<number | null> {
        return this._deriveAgg(v => getArrayStats(v).nanMax, { outputType: "same" });
    }

    /**
     * Aggregation: Finds the minimum value in the group, taking NaN values into account (NaN propagates).
     * @example
     * const df = $df.dataFrame({ val: [10, NaN, 30] });
     * df.select($df.col("val").nanMin().alias("nan_min_val"));
     */
    nanMin(): ColumnExpr<number | null> {
        return this._deriveAgg(v => getArrayStats(v).nanMin, { outputType: "same" });
    }

    /**
     * Logical negation.
     * @example
     * const df = $df.dataFrame({ a: [true, true, false, false] });
     * df.withColumns($df.col("a").not().alias("not_a"));
     */
    not(): ColumnExpr<boolean> {
        return this._deriveUnary((v) => !v, { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Aggregation: Counts the number of null or missing records.
     * @example
     * const df = $df.dataFrame({ a: [1, null, 3] });
     * df.select($df.col("a").nullCount().alias("nulls"));
     */
    nullCount(): ColumnExpr<number> {
        return this._deriveAgg(v => getArrayStats(v).nullCount, { outputType: DataTypeRegistry.Int32 });
    }

    /**
     * Aggregation: Computes number of unique elements.
     * @param options Uniqueness options.
     * @example
     * const df = $df.dataFrame({ group: ["A", "A", "B"] });
     * df.select($df.col("group").nUnique().alias("unique_cnt"));
     */
    nUnique(options: UniqueArrayStatsOptions = {}): ColumnExpr<number> {
        return this._deriveAgg(v => getUniqueArrayStats(v, options).count, { outputType: DataTypeRegistry.Int32 });
    }

    /**
     * Logical OR check supporting Kleene logic.
     * @param other The other boolean column expression or literal value to compare.
     * @example
     * const df = $df.dataFrame({ a: [true, true, false, false], b: [true, false, true, false] });
     * df.withColumns($df.col("a").or($df.col("b")).alias("or_res"));
     */
    or(other: BooleanArg): ColumnExpr<boolean> {
        return this._derive((vArray, columns) => {
            const height = vArray.length;
            const otherVal = this._resolve(other, columns, height);
            const isOtherArray = isArrayOrTypedArray(otherVal);
            const result = new Array(height);
            for (let i = 0; i < height; i++) {
                const v = vArray[i];
                const w = isOtherArray ? otherVal[i] : otherVal;
                if (v === true || w === true) result[i] = true;
                else if (v == null || w == null) result[i] = null;
                else result[i] = false;
            }
            return result;
        }, { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Executes a window aggregation partitioned by column keys.
     * @param columns Column expression or array of columns to partition by.
     * @example
     * // Partition by a single column
     * const df = $df.dataFrame({ group: ["A", "A", "B"], val: [10, 20, 30] });
     * df.withColumns($df.col("val").sum().over("group").alias("cat_sum"));
     * @example
     * // Partition by multiple columns or a computed expression
     * const df = $df.dataFrame({ dept: ["A", "A", "B"], role: ["eng", "pm", "eng"], val: [10, 20, 30] });
     * df.select($df.col("val").mean().over(["dept", "role"]).alias("avg_val"));
     * @example
     * // Window functions (cumSum, rank, shift) and post-window arithmetic
     * const df = $df.dataFrame({ g: ["A", "B", "A"], v: [10, 100, 20] });
     * df.select([
     *     $df.col("v").cumSum().over("g").alias("running_sum"),
     *     $df.col("v").sub($df.col("v").mean().over("g")).alias("diff_from_mean"),
     * ]);
     */
    over(columns: string | IExpr | (string | IExpr)[]): ColumnExpr<T> {
        const newInst = this._derive<ColumnExpr<T>>(undefined, { outputType: "same" });
        const cols = toValidArray(columns, { clone: false });
        newInst._partitionBy = cols;
        newInst._partitionOpsIndex = this._ops.length;
        return newInst;
    }

    /**
     * Raises column values to the specified power.
     * @param val The exponent power value or column expression.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [2, 3, 4] });
     * df.withColumns($df.col("a").pow(2).alias("pow_a"));
     * @example
     * // Edge cases: zero exponent, null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [0, null, NaN, Infinity], b: [0, 2, 2, 2] });
     * df.withColumns($df.col("a").pow($df.col("b")).alias("pow_a"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "3", new Date("invalid")] });
     * df.withColumns($df.col("a").pow(2).alias("pow_a"));
     */
    pow(val: NumericArg): ColumnExpr<number> {
        return this._deriveBinary(val, Math.pow, { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Aggregation: Computes the product of all elements in the group.
     * @example
     * const df = $df.dataFrame({ group: ["A", "A", "B"], val: [10, 20, 30] });
     * df.groupBy("group").agg($df.col("val").product().alias("p"));
     */
    product(): ColumnExpr<number> {
        return this._deriveAgg(v => getArrayStats(v).product, { outputType: "infer" });
    }

    /**
     * Aggregation: Computes the specific quantile values (0.0 to 1.0).
     * @param q The quantile parameter value between 0.0 and 1.0.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.select($df.col("a").quantile(0.75).alias("q75"));
     */
    quantile(q: number): ColumnExpr<number | null> {
        if (q < 0 || q > 1) throw new ComputeError("Quantile q must be between 0 and 1");
        return this._deriveAgg(v => computeQuantile(v, q), { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Converts angles from degrees to radians.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [0, 90, 180] });
     * df.withColumns($df.col("a").radians().alias("rad"));
     * @example
     * // Edge cases: null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [null, NaN, Infinity, -Infinity] });
     * df.withColumns($df.col("a").radians().alias("rad"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "180", new Date("invalid")] });
     * df.withColumns($df.col("a").radians().alias("rad"));
     */
    radians(): ColumnExpr<number> {
        return this._deriveUnary((v) => v * (Math.PI / 180), { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Fills sequence with pseudo-random generated floats or integers.
     * @param seed Optional seed to initialize the pseudo-random generator.
     * @param options Config options including min, max, and integer flag.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.withColumns($df.col("a").rand(42, { min: 1, max: 10, integer: true }).alias("random"));
     */
    rand(seed?: number, { min = 0, max = 1, integer = false }: RandomOptions = {}): ColumnExpr<number> {
        return this._derive((vArray) => {
            const len = vArray.length;
            const out = new Float64Array(len);
            const rnd = seed !== undefined ? mulberry32(seed) : Math.random;
            const range = max - min;

            for (let i = 0; i < len; i++) {
                const raw = rnd();
                out[i] = integer ? Math.floor(raw * (range + 1)) + min : raw * range + min;
            }
            return out;
        }, { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Window: Computes rank within group partition.
     * @example
     * const df = $df.dataFrame({ score: [75, 85, 95] });
     * df.withColumns($df.col("score").rank().alias("rank"));
     * @example
     * const df = $df.dataFrame({ score: [75, 85, 85, 95] });
     * df.withColumns($df.col("score").rank({ dense: true }).alias("dense_rank"));
     */
    rank(options: RankOptions = {}): ColumnExpr<number> {
        return this._window((vals, _, currIdx) => computeRank(vals, vals[currIdx], options), { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Reverses the order of values in the column.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.withColumns($df.col("a").reverse().alias("reversed"));
     */
    reverse(): ColumnExpr<T> {
        return this._derive((vArray) => (vArray as unknown[]).slice().reverse(), { outputType: "same" });
    }

    /**
     * Window: Computes a rolling window reduction using a ColumnExpression or a custom callback function.
     * @param optionsOrWindowSize Window row count or RollingOptions configuration.
     * @param exprOrFn ColumnExpression to evaluate over each window slice, or a custom reducer function.
     * @example
     * const df = $df.dataFrame({ val: [10, 20, 30] });
     * df.withColumns($df.col("val").rolling(2, $df.col("val").sum()).alias("r_sum"));
     */
    rolling<R = unknown>(
        optionsOrWindowSize: number | RollingOptions,
        exprOrFn: IExpr | ((vals: any[]) => unknown)
    ): ColumnExpr<R> {
        return this._rolling(optionsOrWindowSize, exprOrFn, { outputType: "infer" });
    }

    /**
     * Window: Computes rolling window maximum value.
     * @param windowSize Size of rolling window.
     * @example
     * const df = $df.dataFrame({ val: [10, 20, 30] });
     * df.withColumns($df.col("val").rollingMax(2).alias("r_max"));
     */
    rollingMax(windowSize: number): ColumnExpr<T> {
        return this._rolling(windowSize, v => getArrayStats(v).max, { outputType: "same" });
    }

    /**
     * Window: Computes rolling window mean average.
     * @param windowSize Size of rolling window.
     * @example
     * const df = $df.dataFrame({ val: [10, 20, 30] });
     * df.withColumns($df.col("val").rollingMean(2).alias("r_mean"));
     */
    rollingMean(windowSize: number): ColumnExpr<number> {
        return this._rolling(windowSize, v => getArrayStats(v).mean, { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Window: Computes rolling window median value.
     * @param windowSize Size of rolling window.
     * @example
     * const df = $df.dataFrame({ val: [10, 20, 30] });
     * df.withColumns($df.col("val").rollingMedian(2).alias("r_med"));
     */
    rollingMedian(windowSize: number): ColumnExpr<number> {
        return this.rollingQuantile(0.5, windowSize);
    }

    /**
     * Window: Computes rolling window minimum value.
     * @param windowSize Size of rolling window.
     * @example
     * const df = $df.dataFrame({ val: [10, 20, 30] });
     * df.withColumns($df.col("val").rollingMin(2).alias("r_min"));
     */
    rollingMin(windowSize: number): ColumnExpr<T> {
        return this._rolling(windowSize, v => getArrayStats(v).min, { outputType: "same" });
    }

    /**
     * Window: Computes rolling window quantile value.
     * @param quantile Quantile boundary between 0.0 and 1.0.
     * @param windowSize Size of rolling window.
     * @example
     * const df = $df.dataFrame({ val: [10, 20, 30] });
     * df.withColumns($df.col("val").rollingQuantile(0.5, 2).alias("r_quant"));
     */
    rollingQuantile(quantile: number, windowSize: number): ColumnExpr<number> {
        return this._rolling(windowSize, v => computeQuantile(v, quantile), { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Window: Computes rolling window rank.
     * @param windowSize Size of rolling window.
     * @example
     * const df = $df.dataFrame({ val: [10, 20, 30] });
     * df.withColumns($df.col("val").rollingRank(2).alias("r_rank"));
     */
    rollingRank(windowSize: number): ColumnExpr<number> {
        return this._rolling(windowSize, (vals) => {
            return computeRank(vals, vals[vals.length - 1], { ignoreNulls: true });
        }, { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Window: Computes rolling window standard deviation.
     * @param windowSize Size of rolling window.
     * @example
     * const df = $df.dataFrame({ val: [10, 20, 30] });
     * df.withColumns($df.col("val").rollingStd(2).alias("r_std"));
     */
    rollingStd(windowSize: number): ColumnExpr<number> {
        return this._rolling(windowSize, v => getArrayStats(v).std, { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Window: Computes rolling window sum.
     * @param windowSize Size of rolling window.
     * @example
     * const df = $df.dataFrame({ val: [10, 20, 30] });
     * df.withColumns($df.col("val").rollingSum(2).alias("r_sum"));
     */
    rollingSum(windowSize: number): ColumnExpr<number> {
        return this._rolling(windowSize, v => getArrayStats(v).sum, { outputType: "infer" });
    }

    /**
     * Rounds values to a specific scale of decimal digits.
     * @param decimals Number of decimal places to round to (default: 0).
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [1.234, -2.789, 3.5] });
     * df.withColumns($df.col("a").round(1).alias("rounded"));
     * @example
     * // Edge cases: null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [null, NaN, Infinity, -Infinity] });
     * df.withColumns($df.col("a").round(1).alias("rounded"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "1.25", new Date("invalid")] });
     * df.withColumns($df.col("a").round(1).alias("rounded"));
     */
    round(decimals: number = 0): ColumnExpr<number> {
        return this._deriveUnary((v) => roundToScale(v, decimals), { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Rounds values to a specific number of significant figures.
     * @param sigFigs Number of significant figures.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [1.234, -2.789, 35.6] });
     * df.withColumns($df.col("a").roundSigFigs(2).alias("sig_figs"));
     * @example
     * // Edge cases: zero, null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [0, null, NaN, Infinity] });
     * df.withColumns($df.col("a").roundSigFigs(2).alias("sig_figs"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "12.34", new Date("invalid")] });
     * df.withColumns($df.col("a").roundSigFigs(2).alias("sig_figs"));
     */
    roundSigFigs(sigFigs: number): ColumnExpr<number> {
        return this._deriveUnary((v) => isValidNumber(v) ? Number(v.toPrecision(sigFigs)) : v, { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Window: Computes 1-indexed row number count within group partitions.
     * @example
     * const df = $df.dataFrame({ group: ["A", "A", "B"], val: [10, 20, 30] });
     * df.withColumns($df.col("val").rowNumber().over("group").alias("rn"));
     */
    rowNumber(): ColumnExpr<number> {
        const inst = this._window((_, __, idx) => idx + 1, { outputType: DataTypeRegistry.Int32 });
        inst._outputName = "row_number";
        return inst;
    }

    /**
     * Shifts values by the given number of rows, filling newly introduced slots with null.
     * Positive offsets shift values down (lag); negative offsets shift values up (lead).
     * 
     * Supports windowing and partition grouping via `.over(...)`.
     * 
     * @param n Number of rows to shift (positive for down, negative for up). Default 1.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.withColumns($df.col("a").shift(1).alias("shifted"));
     */
    shift(n: number = 1, options: ShiftOptions = {}): ColumnExpr<T> {
        return this.lag(Math.trunc(n) || 0, options);
    }

    /**
     * Returns sign indicator of column values (-1, 0, or 1).
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [-5, 0, 5] });
     * df.withColumns($df.col("a").sign().alias("sign_a"));
     * @example
     * // Edge cases: null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [null, NaN, Infinity, -Infinity] });
     * df.withColumns($df.col("a").sign().alias("sign_a"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "-42", new Date("invalid")] });
     * df.withColumns($df.col("a").sign().alias("sign_a"));
     */
    sign(): ColumnExpr<number> {
        return this._deriveUnary(Math.sign, { numeric: true, outputType: "infer" });
    }

    /**
     * Computes the sine of the column values.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [0, Math.PI / 2, Math.PI] });
     * df.withColumns($df.col("a").sin().alias("sin_a"));
     * @example
     * // Edge cases: null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [null, NaN, Infinity, -Infinity] });
     * df.withColumns($df.col("a").sin().alias("sin_a"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "0", new Date("invalid")] });
     * df.withColumns($df.col("a").sin().alias("sin_a"));
     */
    sin(): ColumnExpr<number> {
        return this._deriveUnary(Math.sin, { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Computes the hyperbolic sine of the column values.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [0, 1, -1] });
     * df.withColumns($df.col("a").sinh().alias("sinh_a"));
     * @example
     * // Edge cases: null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [null, NaN, Infinity, -Infinity] });
     * df.withColumns($df.col("a").sinh().alias("sinh_a"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", true, "1", new Date("invalid")] });
     * df.withColumns($df.col("a").sinh().alias("sinh_a"));
     */
    sinh(): ColumnExpr<number> {
        return this._deriveUnary(Math.sinh, { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Aggregation: Computes the sample skewness as the Fisher-Pearson coefficient of skewness.
     * @param options Skew calculation options ({ bias?: boolean }, default bias=true).
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 2, 3, 10] });
     * df.select($df.col("a").skew().alias("skewness"));
     */
    skew(options: SkewOptions = {}): ColumnExpr<number | null> {
        return this._deriveAgg(v => computeSkewness(v, options), { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Aggregation: Computes the Spearman rank correlation coefficient.
     * @param other The other column expression to correlate with.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3], b: [10, 20, 30] });
     * df.select($df.col("a").spearmanCorr($df.col("b")).alias("spearman"));
     */
    spearmanCorr(other: NumericSeriesArg): ColumnExpr<number | null> {
        return this._deriveAggBinary(other, pairs => computeSpearmanCorrelation(pairs), { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Computes the square root of non-negative column values.
     * @note Returns `null` for negative values (`< 0`).
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [0, 4, 9] });
     * df.withColumns($df.col("a").sqrt().alias("sqrt_a"));
     * @example
     * // Edge cases: negative domain, null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [-4, null, NaN, Infinity] });
     * df.withColumns($df.col("a").sqrt().alias("sqrt_a"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "16", new Date("invalid")] });
     * df.withColumns($df.col("a").sqrt().alias("sqrt_a"));
     */
    sqrt(): ColumnExpr<number> {
        return this._deriveUnary(Math.sqrt, { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Aggregation: Computes sample standard deviation.
     * @example
     * const df = $df.dataFrame({ val: [10, 20, 30] });
     * df.select($df.col("val").std().alias("std_dev"));
     */
    std(): ColumnExpr<number | null> {
        return this._deriveAgg(v => getArrayStats(v).std, { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Subtracts a scalar or another column expression.
     * @param val The value or column expression to subtract.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [10, 20, 30] });
     * df.withColumns($df.col("a").sub(5).alias("sub_a"));
     * @example
     * // Edge cases: null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [10, null, NaN, Infinity], b: [5, 5, 5, 5] });
     * df.withColumns($df.col("a").sub($df.col("b")).alias("sub_a"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "10", new Date("invalid")] });
     * df.withColumns($df.col("a").sub(5).alias("sub_a"));
     */
    sub(val: NumericArg): ColumnExpr<number> {
        return this._deriveBinary(val, (v, r) => v - r, { numeric: true, outputType: "infer" });
    }

    /**
     * Aggregation: Computes the sum of elements in the group.
     * @example
     * const df = $df.dataFrame({ group: ["A", "A", "B"], val: [10, 20, 30] });
     * df.groupBy("group").agg($df.col("val").sum().alias("total"));
     */
    sum(): ColumnExpr<number> {
        return this._deriveAgg(v => v.length === 0 ? 0 : getArrayStats(v).sum, { outputType: "infer" });
    }

    /**
     * Computes the tangent of the column values.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [0, Math.PI / 4, 1] });
     * df.withColumns($df.col("a").tan().alias("tan_a"));
     * @example
     * // Edge cases: null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [null, NaN, Infinity, -Infinity] });
     * df.withColumns($df.col("a").tan().alias("tan_a"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "0", new Date("invalid")] });
     * df.withColumns($df.col("a").tan().alias("tan_a"));
     */
    tan(): ColumnExpr<number> {
        return this._deriveUnary(Math.tan, { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Computes the hyperbolic tangent of the column values.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [0, 1, -1] });
     * df.withColumns($df.col("a").tanh().alias("tanh_a"));
     * @example
     * // Edge cases: null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [null, NaN, Infinity, -Infinity] });
     * df.withColumns($df.col("a").tanh().alias("tanh_a"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", true, "1", new Date("invalid")] });
     * df.withColumns($df.col("a").tanh().alias("tanh_a"));
     */
    tanh(): ColumnExpr<number> {
        return this._deriveUnary(Math.tanh, { numeric: true, outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Truncates fractional digits of column values.
     * @example
     * // Basic usage
     * const df = $df.dataFrame({ a: [1.234, -2.789, 3.5] });
     * df.withColumns($df.col("a").trunc().alias("trunc_a"));
     * @example
     * // Edge cases: null, NaN, and Infinity
     * const df = $df.dataFrame({ a: [null, NaN, Infinity, -Infinity] });
     * df.withColumns($df.col("a").trunc().alias("trunc_a"));
     * @example
     * // Non-numeric values coerce to null
     * const df = $df.dataFrame({ a: ["", false, "-2.789", new Date("invalid")] });
     * df.withColumns($df.col("a").trunc().alias("trunc_a"));
     */
    trunc(): ColumnExpr<number> {
        return this._deriveUnary(Math.trunc, { numeric: true, outputType: "same" });
    }

    /**
     * Aggregation: Computes sample variance.
     * @example
     * const df = $df.dataFrame({ val: [10, 20, 30] });
     * df.select($df.col("val").variance().alias("v"));
     */
    variance(): ColumnExpr<number | null> {
        return this._deriveAgg(v => getArrayStats(v).variance, { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Aggregation: Computes weighted average.
     * @param weights The weight values or column expression.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3], b: [10, 20, 30] });
     * df.select($df.col("a").wAvg($df.col("b")).alias("w_mean"));
     */
    wAvg(weights: NumericSeriesArg): ColumnExpr<number | null> {
        return this._deriveAggBinary(weights, pairs => computeWeightedAverage(pairs), { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Logical XOR check.
     * @param other The other boolean column expression or literal value to compare.
     * @example
     * const df = $df.dataFrame({ a: [true, true, false, false], b: [true, false, true, false] });
     * df.withColumns($df.col("a").xor($df.col("b")).alias("xor_res"));
     */
    xor(other: BooleanArg): ColumnExpr<boolean> {
        return this._deriveBinary(other, (v, w) => !!v !== !!w, { outputType: DataTypeRegistry.Boolean });
    }
}
