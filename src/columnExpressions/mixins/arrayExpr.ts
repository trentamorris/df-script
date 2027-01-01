import type { ColumnData, ColumnDict } from "../../types";
import type { RegisteredDataType } from "../../datatypes";
import type { ColumnExpr } from "../columnExpr";
import { ExprBase, isExpr } from "../exprBase";
import { evaluateExpression, evaluateGlobalAgg } from "../utils";
import {
    isArrayOrTypedArray,
    getArrayStats,
    sortArray,
    computeQuantile,
    getUniqueArrayStats,
    UniqueArrayStatsOptions,
    computeMode,
    isArrayOfType,
    stepSliceArray,
    StepSliceArrayOptions,
    joinArray,
    JoinArrayOptions,
    getArrayElement,
    filterByMask,
    shiftArray
} from "../../utils";
import type {
    SortArrayOptions,
    ExplodeOptions,
    IExpr,
    AnyTypedArray,
    ScalarArg,
    ValidScalarTypes
} from "../../types";
import { ELEMENT_MARKER } from "../constants";
import { DataTypeRegistry } from "../../datatypes";
import { ComputeError } from "../../exceptions";
import type { ArrayArg, DeriveOptions, NumericArg, NumericSeriesArg, ToStructOptions, ShiftOptions } from "../types";


/**
 * @namespace $df.col.arr
 * @syntax $df.col(<column_name>).arr.{symbol}(...)
 */
export class ArrayExprNamespace {
    _expr: ColumnExpr<unknown>;

    constructor(expr: ColumnExpr<unknown>) {
        this._expr = expr;
    }

    _innerType(): RegisteredDataType | "infer" {
        return (this._expr._targetType as { inner?: RegisteredDataType } | undefined)?.inner ?? "infer";
    }

    _deriveArray(fn: (arr: unknown[] | AnyTypedArray) => unknown, options: DeriveOptions) {
        return this._expr._deriveUnary((v: unknown) => isArrayOrTypedArray(v) ? fn(v as unknown[] | AnyTypedArray) : null, options);
    }

    _deriveArrayBinary(other: unknown, fn: (arr: unknown[] | AnyTypedArray, val: unknown) => unknown, options: DeriveOptions) {
        if (!isExpr(other)) {
            return this._deriveArray((arr) => fn(arr, other), options);
        }
        const result = this._expr._deriveBinary(other, (arr: unknown, val: unknown) => {
            return isArrayOrTypedArray(arr) ? fn(arr as unknown[] | AnyTypedArray, val) : null;
        }, options);
        result._binaryMeta = undefined;
        return result;
    }

    _evalSubExpr(
        expr: IExpr,
        fn: (val: unknown[] | AnyTypedArray, evaluated: unknown) => unknown,
        evaluator?: (expr: IExpr, subColumns: ColumnDict, subHeight: number) => unknown,
        options: DeriveOptions = { outputType: "infer" }
    ) {
        return this._expr._derive((vArray: ColumnData, columns: ColumnDict) => {
            const height = vArray.length;
            const result = new Array(height);
            const colNames = Object.keys(columns);
            const colCount = colNames.length;
            const subColumns: ColumnDict = Object.create(null);
            for (let i = 0; i < height; i++) {
                const val = vArray[i];
                if (!isArrayOrTypedArray(val)) {
                    result[i] = null;
                    continue;
                }
                const subHeight = val.length;
                const bcastLen = subHeight > 0 ? subHeight : 1;
                for (let c = 0; c < colCount; c++) {
                    const name = colNames[c];
                    subColumns[name] = new Array(bcastLen).fill(columns[name][i]);
                }
                subColumns[ELEMENT_MARKER] = val;
                const evaluated = evaluator
                    ? evaluator(expr, subColumns, subHeight)
                    : expr._isGlobalAgg?.() && subHeight === 0
                        ? evaluateGlobalAgg(expr, subColumns, 0)
                        : evaluateExpression(expr, subColumns, subHeight);
                result[i] = fn(val, evaluated);
            }
            return result;
        }, options);
    }

    /**
     * Applies an aggregation expression or element-wise calculation over each array cell.
     * @param expr Aggregation expression (e.g. $df.element().sum() or $df.element().max())
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.agg($df.element().sum()).alias("sum_a"));
     */
    agg(expr: IExpr): ColumnExpr<unknown> {
        return this._evalSubExpr(expr, (_val, evaluated) => isArrayOrTypedArray(evaluated) ? evaluated[0] ?? null : evaluated, undefined, { outputType: "infer" });
    }

    /**
     * Returns true if all items in nested list cells are truthy.
     * @example
     * const df = $df.dataFrame({ a: [[true, true], [true, false]] });
     * df.withColumns($df.col("a").arr.all().alias("all_true"));
     */
    all(): ColumnExpr<boolean> {
        return this._deriveArray((arr) => isArrayOfType(arr, (x) => !!x, { mode: "every" }), { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Returns true if any item in nested list cells is truthy.
     * @example
     * const df = $df.dataFrame({ a: [[true, false], [false, false]] });
     * df.withColumns($df.col("a").arr.any().alias("any_true"));
     */
    any(): ColumnExpr<boolean> {
        return this._deriveArray((arr) => isArrayOfType(arr, (x) => !!x, { mode: "some" }), { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Finds the index of the maximum value in each array.
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.argMax().alias("max_idx"));
     */
    argMax(): ColumnExpr<number | null> {
        return this._deriveArray((arr) => getArrayStats(arr).maxIdx, { outputType: DataTypeRegistry.Int32 });
    }

    /**
     * Finds the index of the minimum value in each array.
     * @example
     * const df = $df.dataFrame({ a: [[3, 1, 2], [5, 4]] });
     * df.withColumns($df.col("a").arr.argMin().alias("min_idx"));
     */
    argMin(): ColumnExpr<number | null> {
        return this._deriveArray((arr) => getArrayStats(arr).minIdx, { outputType: DataTypeRegistry.Int32 });
    }

    /**
     * Checks if nested lists contain item.
     * @param item The element to search for.
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.contains(3).alias("has_three"));
     */
    contains(item: ScalarArg): ColumnExpr<boolean> {
        return this._deriveArrayBinary(item, (arr, val) => Array.prototype.includes.call(arr, val), { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Checks if nested lists contain all elements in items.
     * @param items Array of elements or column expression that must all be present.
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.containsAll([1, 2]).alias("has_all"));
     */
    containsAll(items: ArrayArg): ColumnExpr<boolean> {
        return this._deriveArrayBinary(items, (arr, val) => {
            if (!isArrayOrTypedArray(val)) return false;
            return isArrayOfType(val, (x) => Array.prototype.includes.call(arr, x), { mode: "every" });
        }, { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Checks if nested lists contain any element in items.
     * @param items Array of elements or column expression where at least one must be present.
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.containsAny([2, 3]).alias("has_any"));
     */
    containsAny(items: ArrayArg): ColumnExpr<boolean> {
        return this._deriveArrayBinary(items, (arr, val) => {
            if (!isArrayOrTypedArray(val)) return false;
            return isArrayOfType(val, (x) => Array.prototype.includes.call(arr, x), { mode: "some" });
        }, { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Counts occurrence frequency of item inside nested lists.
     * @param item The value to count occurrences of.
     * @param options Statistics and matching options.
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.countMatches(2).alias("twos"));
     */
    countMatches(item: ScalarArg, options: UniqueArrayStatsOptions = {}): ColumnExpr<number> {
        return this._deriveArrayBinary(item, (arr, val) => getUniqueArrayStats(arr, options).frequencies.get(val) ?? 0, { outputType: DataTypeRegistry.Int32 });
    }

    /**
     * Evaluates subExpr element-wise across array lists.
     * @param expr The sub-expression to evaluate inside each nested list.
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.eval($df.element().mul(10)).alias("multiplied"));
     */
    eval(expr: IExpr): ColumnExpr<unknown> {
        return this._evalSubExpr(expr, (_val, res) => res, (subExpr, subColumns, subHeight) => {
            if (subExpr._isGlobalAgg?.() && subHeight === 0) {
                return evaluateGlobalAgg(subExpr, subColumns as ColumnDict, 0);
            }
            const res = evaluateExpression(subExpr, subColumns as ColumnDict, subHeight);
            return subExpr._isGlobalAgg?.() && Array.isArray(res) && res.length > 0 ? [res[0]] : res;
        }, { outputType: "infer" });
    }

    /**
     * Expands lists into row-wise elements and produces an index mapping for DataFrame unnesting.
     * @param options Config options including handling of empty arrays and nulls.
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.select($df.col("a").arr.explode());
     */
    explode(options: ExplodeOptions = {}): ColumnExpr<unknown> {
        const { emptyAsNull = true, keepNulls = true } = options;
        const outputType = this._innerType();
        return this._expr._derive((vArray: ColumnData) => {
            const height = vArray.length;
            let newHeight = 0;
            for (let i = 0; i < height; i++) {
                const val = vArray[i];
                if (isArrayOrTypedArray(val)) {
                    newHeight += val.length || (emptyAsNull ? 1 : 0);
                    continue;
                }

                if (val != null) {
                    newHeight += 1;
                    continue;
                }

                if (keepNulls) {
                    newHeight += 1;
                }
            }

            const res = new Array(newHeight);
            const rowMap = new Int32Array(newHeight);
            let idx = 0;
            for (let i = 0; i < height; i++) {
                const val = vArray[i];
                if (isArrayOrTypedArray(val)) {
                    const len = val.length;
                    if (len > 0) {
                        for (let j = 0; j < len; j++) {
                            rowMap[idx] = i;
                            res[idx++] = val[j];
                        }
                        continue;
                    }
                    if (emptyAsNull) {
                        rowMap[idx] = i;
                        res[idx++] = null;
                    }
                    continue;
                }

                if (val != null) {
                    rowMap[idx] = i;
                    res[idx++] = val;
                    continue;
                }

                if (keepNulls) {
                    rowMap[idx] = i;
                    res[idx++] = null;
                }
            }
            (res as unknown as { rowMap: Int32Array }).rowMap = rowMap;
            return res;
        }, { outputType });
    }

    /**
     * Filters elements of list columns matching a boolean sub-expression.
     * @param expr The boolean column expression to filter by.
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.filter($df.element().gt(2)).alias("filtered"));
     */
    filter(expr: IExpr): ColumnExpr<unknown> {
        return this._evalSubExpr(expr, (val, mask) => filterByMask(val, mask), undefined, { outputType: "same" });
    }

    /**
     * Returns the first element of each list.
     * @param nullOnOob If true, returns null if the list is empty (default: true).
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.first().alias("first_a"));
     */
    first(nullOnOob: boolean = true): ColumnExpr<unknown> {
        return this.get(0, nullOnOob);
    }

    /**
     * Gathers specific indices from each nested list.
     * @param indices Index or array of indices to extract.
     * @param nullOnOob If true, returns null for indices out of bounds (default: true).
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.gather([0, 2]).alias("g"));
     */
    gather(
        indices: NumericSeriesArg,
        nullOnOob: boolean = true
    ): ColumnExpr<unknown> {
        return this._deriveArrayBinary(indices, (arr, val) => {
            if (val == null) return null;
            const idxs = typeof val === "number" || typeof val === "bigint" ? [Number(val)] : val;
            if (!isArrayOrTypedArray(idxs)) return null;
            const numIndices = idxs.length;
            const res = new Array(numIndices);
            for (let i = 0; i < numIndices; i++) {
                const idx = idxs[i];
                res[i] = idx == null ? null : getArrayElement(arr, Number(idx), nullOnOob);
            }
            return res;
        }, { outputType: "same" });
    }

    /**
     * Gather element slices with custom steps.
     * @param options Config options including offset, limit, and step size.
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.gatherEvery({ step: 2 }).alias("ge"));
     */
    gatherEvery(options: StepSliceArrayOptions = {}): ColumnExpr<unknown> {
        return this._deriveArray((arr) => stepSliceArray(arr, options), { outputType: "same" });
    }

    /**
     * Extracts a single list element by its index position.
     * @param index The 0-based or negative index position to extract.
     * @param nullOnOob If true, returns null if index is out of bounds (default: true).
     * @example
     * // 1. Positive 0-based index:
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.get(1).alias("second"));
     *
     * @example
     * // 2. Negative index (from the end):
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.get(-1).alias("last_val"));
     */
    get(index: NumericArg, nullOnOob: boolean = true): ColumnExpr<unknown> {
        return this._deriveArrayBinary(index, (arr, val) => {
            if (val == null) return null;
            return getArrayElement(arr, Number(val), nullOnOob);
        }, { outputType: this._innerType() });
    }

    /**
     * Joins elements of list columns into a single string column.
     * @param separator The character sequence separating list elements.
     * @param options String conversion options.
     * @example
     * // 1. Default delimiter join:
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.join("-").alias("joined"));
     *
     * @example
     * // 2. Custom delimiter with prefix and suffix options:
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.join(" | ", { prefix: "<", suffix: ">" }).alias("joined"));
     */
    join(separator: string = ",", options: JoinArrayOptions = {}): ColumnExpr<string> {
        return this._deriveArray((arr) => joinArray(arr, separator, options), { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Returns the last element of each list.
     * @param nullOnOob If true, returns null if the list is empty (default: true).
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.last().alias("last_a"));
     */
    last(nullOnOob: boolean = true): ColumnExpr<unknown> {
        return this.get(-1, nullOnOob);
    }

    /**
     * Returns the length of each list inside the column cell.
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.len().alias("len_a"));
     */
    len(): ColumnExpr<number> {
        return this._deriveArray((arr) => arr.length, { outputType: DataTypeRegistry.Int32 });
    }

    /**
     * Returns the maximum value of elements inside each list.
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.max().alias("max_a"));
     */
    max(): ColumnExpr<unknown> {
        return this._deriveArray((arr) => getArrayStats(arr).max, { outputType: this._innerType() });
    }

    /**
     * Returns average of elements inside each list.
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.mean().alias("mean_a"));
     */
    mean(): ColumnExpr<number | null> {
        return this._deriveArray((arr) => getArrayStats(arr).mean, { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Returns statistical median inside each list.
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.median().alias("med"));
     */
    median(): ColumnExpr<number | null> {
        return this._deriveArray((arr) => computeQuantile(arr, 0.5), { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Returns minimum of elements inside each list.
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.min().alias("min_a"));
     */
    min(): ColumnExpr<unknown> {
        return this._deriveArray((arr) => getArrayStats(arr).min, { outputType: this._innerType() });
    }

    /**
     * Returns the mode value inside each list.
     * @example
     * const df = $df.dataFrame({ a: [[3, 1, 2, 2], [5, 4, 4]] });
     * df.withColumns($df.col("a").arr.mode().alias("mode_a"));
     */
    mode(): ColumnExpr<unknown> {
        return this._deriveArray((arr) => computeMode(arr), { outputType: this._innerType() });
    }

    /**
     * Returns the unique count of elements inside each list.
     * @param options Formatting/statistics parameters.
     * @example
     * const df = $df.dataFrame({ a: [[3, 1, 2, 2], [5, 4, 4]] });
     * df.withColumns($df.col("a").arr.nUnique().alias("unique_len"));
     */
    nUnique(options: UniqueArrayStatsOptions = {}): ColumnExpr<number> {
        return this._deriveArray((arr) => getUniqueArrayStats(arr, options).count, { outputType: DataTypeRegistry.Int32 });
    }

    /**
     * Reverses elements of list columns.
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.reverse().alias("reversed"));
     */
    reverse(): ColumnExpr<unknown> {
        return this._deriveArray((arr) => arr.slice().reverse(), { outputType: "same" });
    }

    /**
     * Shifts elements of list columns by N offsets.
     * @param n Positive or negative offsets shift amount (default: 1).
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.shift(1).alias("shifted"));
     */
    shift(n: number = 1, options: ShiftOptions = {}): ColumnExpr<unknown> {
        return this._deriveArray((arr) => shiftArray(arr, n, options.fillValue), { outputType: "same" });
    }

    /**
     * Slices nested list arrays.
     * @param start The slice starting index.
     * @param end The slice ending index.
     * @example
     * // 1. Positive slice with start and end offsets:
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.slice(1, 3).alias("sliced"));
     *
     * @example
     * // 2. Negative slice offset from the end:
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.slice(-2).alias("tail2"));
     */
    slice(start?: number, end?: number): ColumnExpr<unknown> {
        return this._deriveArray((arr) => arr.slice(start, end), { outputType: "same" });
    }

    /**
     * Sorts elements inside each list.
     * @param options Sort customization parameters (e.g. descending flag).
     * @example
     * const df = $df.dataFrame({ a: [[3, 1, 2, 2], [5, 4, 4]] });
     * df.withColumns($df.col("a").arr.sort().alias("sorted"));
     */
    sort(options: SortArrayOptions = {}): ColumnExpr<unknown> {
        return this._deriveArray((arr) => sortArray(arr, options), { outputType: "same" });
    }

    /**
     * Splices elements in list cells.
     * @param start The index where array modifications begin.
     * @param deleteCount The number of elements to remove.
     * @param items The elements to insert.
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.splice(1, 1, 10, 20).alias("spliced"));
     */
    splice(start: number, deleteCount?: number, ...items: ValidScalarTypes[]): ColumnExpr<unknown> {
        return this._deriveArray((arr) => {
            const copy = Array.from(arr);
            copy.splice(start, deleteCount ?? copy.length, ...items);
            return copy;
        }, { outputType: "infer" });
    }

    /**
     * Returns sample standard deviation of elements inside each list.
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.std().alias("std_dev"));
     */
    std(): ColumnExpr<number | null> {
        return this._deriveArray((arr) => getArrayStats(arr).std, { outputType: DataTypeRegistry.Float64 });
    }

    /**
     * Returns sum of elements inside each list.
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.sum().alias("sum_a"));
     */
    sum(): ColumnExpr<number> {
        return this._deriveArray((arr) => getArrayStats(arr).sum, { outputType: "infer" });
    }

    /**
     * Converts list column elements to struct columns.
     * @param options Config flags including custom field names or upper bound size.
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("struct_a"));
     */
    toStruct(options: ToStructOptions = {}): ColumnExpr<unknown> {
        const { upperBound, fields } = options;
        return this._expr._derive((vArray: ColumnData) => {
            const height = vArray.length;
            const result = new Array(height);

            let width = 0;
            if (Array.isArray(fields)) {
                width = fields.length;
            } else if (typeof upperBound === "number") {
                width = upperBound;
            } else {
                for (let i = 0; i < height; i++) {
                    const val = vArray[i];
                    if (isArrayOrTypedArray(val) && val.length > width) {
                        width = val.length;
                    }
                }
            }

            if (width === 0) {
                throw new ComputeError("toStruct failed: struct width is 0");
            }

            const names = new Array<string>(width);
            for (let j = 0; j < width; j++) {
                if (typeof fields === "function") {
                    names[j] = fields(j);
                } else {
                    names[j] = (Array.isArray(fields) ? fields[j] : null) ?? `field_${j}`;
                }
            }

            for (let i = 0; i < height; i++) {
                const val = vArray[i];
                if (!isArrayOrTypedArray(val)) {
                    result[i] = null;
                    continue;
                }
                const obj: Record<string, unknown> = {};
                for (let j = 0; j < width; j++) {
                    obj[names[j]] = getArrayElement(val, j, true);
                }
                result[i] = obj;
            }
            return result;
        }, { outputType: "infer" });
    }

    /**
     * Returns each list with unique elements only.
     * @param options Custom uniqueness matching configuration.
     * @example
     * const df = $df.dataFrame({ a: [[3, 1, 2, 2], [5, 4, 4]] });
     * df.withColumns($df.col("a").arr.unique().alias("unique_a"));
     */
    unique(options: UniqueArrayStatsOptions = {}): ColumnExpr<unknown> {
        return this._deriveArray((arr) => getUniqueArrayStats(arr, options).values, { outputType: "same" });
    }

    /**
     * Returns sample variance of elements inside each list.
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.withColumns($df.col("a").arr.variance().alias("var_a"));
     */
    variance(): ColumnExpr<number | null> {
        return this._deriveArray((arr) => getArrayStats(arr).variance, { outputType: DataTypeRegistry.Float64 });
    }
}

export class ArrayExpr extends ExprBase {
    /**
     * @ignore
     * Array namespace accessor for list-based column operations.
     * @namespace $df.col
     * @syntax $df.col(<column_name>).arr
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.select($df.col("a").arr.len());
     */
    get arr(): ArrayExprNamespace {
        return new ArrayExprNamespace(this as unknown as ColumnExpr<unknown>);
    }
}