import { ColumnExpr, resolveColumnSelectors, ALL_COLUMNS_MARKER, LITERAL_MARKER, seqRange, all, exclude, evaluateExpression, isColExpr, toColExpr, lit } from "../columnExpressions"
import { GroupedData } from "./grouped"
import { NEWLINE, MS_PER_DAY, DAY_OF_WEEK_MAP } from "../constants"
import { createSafeJsonReplacer } from "../utils/json"
import type { IExpr, ColumnData, ColumnDict, ColumnKeyArg, ColumnOrExprArg, ConcatOptions, DataFrameDataArg, RenameMappingArg, RowRecord, DataFrameSchema, ExplodeOptions, IntoExpr, IntoExprArg, FillOptions, FillTarget, SortArrayOptions, CastOptions, StrictOptions } from "../types"
import type { CastTargetArg, DataFrameColumns, DataFrameShape, DynamicIndexColumnArg, EqualsOptions, FilterPredicateArg, GroupByDynamicOptions, InsertColumnArg, IterRowResult, IterRowsOptions, JoinAsofOptions, JoinMaintainOrder, JoinOptions, JoinWhereArg, JoinWhereOptions, LimitOptions, PartitionByKey, PartitionByOptions, PartitionByResult, PivotOptions, Rename, RowPredicateFn, SelectArg, SortOptions, TransposeOptions, UnpivotOptions, UnstackOptions, WritableStreamTarget, WriteFileTargetArg, WriteJSONOptions } from "./types"
import { DataTypeRegistry, DataType, type RegisteredDataType } from "../datatypes"
import { isArrayOrTypedArray, toValidArray, toArrayOfType, isObj, isRegExp, isSafeObjPropertyKey, clamp, stringifyCSV, compareScalarValues, filterByMask, toDuration, toValidDate, toValidNumber, isValidNumber, binarySearch, addCalendarDuration, parseDurationInterval, createUTCDate, type WriteCSVOptions } from "../utils"
import { assertColumnExists, assertHeight, DataFrameError, ShapeError, InvalidArgumentError, IOStreamError } from "../exceptions"
import { concat } from "../functions/concat"
import {
    rowsToColumns,
    columnsToRows,
    getRowFromColumns,
    inferColumnType,
    gatherColumnsByIndices,
    gatherColumnByIndices,
    computeRowHash,
    buildGroupMap,
    coerceColumn,
    alignKeyIndices,
    alignAsofIndices,
    alignWhereIndices,
    materializeJoinedDataFrame,
    resolveExprOutputType,
    writeStringToFileOrStream,
    partitionByColumns,
    resolveWindowExpr
} from "./utils"

/**
 * Two-dimensional columnar tabular data structure supporting expression execution and reshaping.
 */
export class DataFrame<T extends RowRecord = RowRecord> {
    public _columns: DataFrameColumns<T>
    private _height: number
    private _schema: DataFrameSchema = {}

    static _createDirect<U extends RowRecord = RowRecord>(
        columns: ColumnDict,
        schema: DataFrameSchema,
        height: number
    ): DataFrame<U> {
        assertHeight(columns, height);

        const df = Object.create(DataFrame.prototype);
        df._columns = columns;
        df._schema = schema;
        df._height = height;
        return df;
    }

    /**
     * Initializes a new DataFrame from row objects or a column dictionary.
     * @param data Array of row objects or column data dictionary.
     * @param schema Optional explicit DataFrame schema mapping.
     * @param height Optional explicit height (row count).
     * @namespace df
     * @syntax df.{symbol}(...)
     * @example
     * const df = $df.dataFrame([{ a: 1, b: "x" }, { a: 2, b: "y" }]);
     */
    constructor(data: DataFrameDataArg<T>, schema?: DataFrameSchema, height?: number, options?: StrictOptions) {
        if (Array.isArray(data)) {
            const { columns, height: h } = rowsToColumns(data);
            this._columns = columns as DataFrameColumns<T>;
            this._height = h;
        } else if (isObj(data)) {
            this._columns = data as DataFrameColumns<T>;
            this._height = assertHeight(data, height);
        } else {
            this._columns = {} as DataFrameColumns<T>;
            this._height = 0;
        }

        schema ? this._applySchema(schema) : (this._height > 0 || Object.keys(this._columns).length > 0 ? this._inferSchema(options?.strict ?? false) : (this._schema = {}));
    }

    private _applySchema(schema: DataFrameSchema) {
        this._schema = schema;
        const keys = Object.keys(schema);
        const newColumns: ColumnDict = {};
        for (const key of keys) {
            const type = schema[key];
            const oldCol = this._columns[key];
            newColumns[key] = oldCol
                ? coerceColumn(oldCol, type, this._height)
                : coerceColumn(new Array(this._height).fill(null), type, this._height);
        }
        this._columns = newColumns as DataFrameColumns<T>;
    }

    private _inferSchema(strict: boolean = false) {
        const schema: DataFrameSchema = {};
        const keys = Object.keys(this._columns);
        const numKeys = keys.length;
        for (let i = 0; i < numKeys; i++) {
            const key = keys[i];
            schema[key] = inferColumnType(this._columns[key], { strict });
        }
        this._applySchema(schema);
    }

    private _isPlainCol(expr: IExpr): boolean {
        return !!(expr._ops.length === 0 && !expr._aggFn && !expr._evaluateWindow && !expr._isLiteral && expr._colName && this._schema[expr._colName]);
    }

    static _normalizeArgs(args: SelectArg[]): IExpr[] {
        const flatArgs = args.flat(Infinity);
        const exprs: IExpr[] = [];
        const len = flatArgs.length;
        for (let i = 0; i < len; i++) {
            const arg = flatArgs[i];
            if (isColExpr(arg)) {
                exprs.push(arg);
            } else if (typeof arg === "string" || arg instanceof DataType || typeof arg === "function" || isRegExp(arg)) {
                exprs.push(new ColumnExpr(arg));
            } else if (isObj(arg)) {
                const keys = Object.keys(arg);
                const numKeys = keys.length;
                for (let j = 0; j < numKeys; j++) {
                    const key = keys[j];
                    const val = (arg as Record<string, unknown>)[key];
                    exprs.push(isColExpr(val) ? (val as ColumnExpr<RowRecord>).alias(key) : lit(val).alias(key));
                }
            }
        }
        return exprs;
    }

    private _resolveTargetColumns(
        columns: IntoExprArg,
        contextName: string = "Target column"
    ): string[] {
        const rawArgs = toValidArray(columns, { clone: false });
        const exprArgs = DataFrame._normalizeArgs(rawArgs);
        const expandedExprs = resolveColumnSelectors(
            exprArgs,
            Object.keys(this._columns),
            undefined,
            this._schema,
            this._columns
        );

        const targetCols: string[] = [];
        const seen = new Set<string>();
        const len = expandedExprs.length;
        for (let i = 0; i < len; i++) {
            const expr = expandedExprs[i];
            const colName = expr._outputName || expr._colName;
            if (!colName || colName === ALL_COLUMNS_MARKER) {
                throw new DataFrameError(`Expression passed to ${contextName} must have a column name.`);
            }
            if (!seen.has(colName)) {
                assertColumnExists(colName, this._columns, contextName);
                seen.add(colName);
                targetCols.push(colName);
            }
        }
        return targetCols;
    }

    /**
     * Casts columns in the DataFrame to the specified data type(s).
     *
     * @param {CastTargetArg} dtypes Target data type for all columns, or mapping of column names to target data types.
     * @param {CastOptions} [options] Casting options (e.g. strict).
     *
     * @example
     * const df = $df.dataFrame({ a: [0, 1, 2], b: [0, 20, 30] });
     * df.cast($df.Boolean);
     *
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3], b: [10, 20, 30] });
     * df.cast({ a: $df.Utf8 });
     *
     * @example
     * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
     * df.cast({ b: $df.Int64 }, { strict: false });
     */
    cast<U extends RowRecord = RowRecord>(
        dtypes: CastTargetArg,
        options: CastOptions = {}
    ): DataFrame<U> {
        if (this._height === 0) return this as unknown as DataFrame<U>;
        if (dtypes instanceof DataType) {
            return this.withColumns(all().cast(dtypes, options)) as DataFrame<U>;
        }

        if (isObj(dtypes)) {
            const keys = Object.keys(dtypes);
            const numKeys = keys.length;
            const exprs: IExpr[] = new Array(numKeys);
            for (let i = 0; i < numKeys; i++) {
                const k = keys[i];
                exprs[i] = new ColumnExpr(k).cast(dtypes[k], options);
            }
            return this.withColumns(...exprs) as DataFrame<U>;
        }

        throw new InvalidArgumentError("Invalid cast target");
    }

    /**
     * Creates a deep copy of the current DataFrame instance, duplicating all underlying column data arrays and schema metadata.
     * Modifying columns or values in the cloned DataFrame will not mutate the original.
     * @example
     * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
     * const cloned = df.clone();
     */
    clone(): DataFrame<T> {
        return this.select<T>(all());
    }

    /**
     * Gets array of column names in the DataFrame.
     * @example
     * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
     * df.columns;
     */
    get columns(): Array<keyof T & string> {
        return Object.keys(this._columns) as (keyof T & string)[];
    }

    /**
     * Concatenates items vertically, horizontally, or diagonally.
     * 
     * @param {DataFrame | DataFrame[]} items Single DataFrame or array of DataFrames to concatenate.
     * @param {ConcatOptions} [options] Configuration options for concatenation layout and strictness.
     * 
     * @example
     * // 1. Vertical Concatenation (default):
     * const df1 = $df.dataFrame({ a: [1, 2] });
     * const df2 = $df.dataFrame({ a: [3, 4] });
     * df1.concat(df2, { how: "vertical" });
     * 
     * @example
     * // 2. Horizontal Concatenation:
     * const df1 = $df.dataFrame({ a: [1, 2] });
     * const df2 = $df.dataFrame({ b: [10, 20] });
     * df1.concat(df2, { how: "horizontal" });
     * 
     * @example
     * // 3. Diagonal Concatenation (mismatched columns):
     * const df1 = $df.dataFrame({ a: [1, 2] });
     * const df2 = $df.dataFrame({ b: [3, 4] });
     * df1.concat(df2, { how: "diagonal" });
     */
    concat<U extends RowRecord = T>(
        items: DataFrame | DataFrame[],
        options: ConcatOptions = {}
    ): DataFrame<U> {
        const arrayItems = Array.isArray(items) ? items : [items];
        return concat([this as DataFrame, ...(arrayItems as DataFrame[])], options);
    }

    /**
     * Drops specified columns from the DataFrame.
     * @param {ColumnKeyArg<K>[]} args Column names or arrays of column names to remove.
     * @example
     * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
     * df.drop("b");
     */
    drop<K extends keyof T>(...args: ColumnKeyArg<K>[]): DataFrame<Omit<T, K>> {
        return this.select<Omit<T, K>>(exclude(args.flat() as string[]));
    }

    /**
     * Drops rows with null or undefined values.
     * @param {ColumnKeyArg<string>} [subset] Column name or array of column names to check for nulls.
     * @example
     * const df = $df.dataFrame({ a: [1, null, 3] });
     * df.dropNulls("a");
     */
    dropNulls(subset?: ColumnKeyArg<string>): DataFrame<T> {
        return this.filter(subset ? new ColumnExpr(subset).isNull().not() : all().isNull().not());
    }

    /**
     * Gets array of registered column DataTypes matching current schema order.
     * @example
     * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
     * df.dtypes;
     */
    get dtypes(): RegisteredDataType[] {
        const keys = Object.keys(this._columns);
        const len = keys.length;
        const result = new Array(len);
        for (let i = 0; i < len; i++) {
            result[i] = this._schema[keys[i]];
        }
        return result;
    }

    /**
     * Compares this DataFrame with another for equality.
     * Checks shape, column names, column order, schemas, and row values.
     * @param {DataFrame} other The other DataFrame to compare with.
     * @param {EqualsOptions} [options] Comparison configuration options.
     * @example
     * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
     * const df2 = df.clone();
     * df.equals(df2);
     *
     * @example
     * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
     * const df2 = df.cast({ a: $df.Float64 });
     * df.equals(df2);
     */
    equals<U extends RowRecord = RowRecord>(other: DataFrame<U>, { nullsEqual = true }: EqualsOptions = {}): boolean {
        if ((this as unknown) === other) return true;
        if (!(other instanceof DataFrame)) return false;

        if (this._height !== other._height) return false;

        const thisCols = this._columns;
        const otherCols = other._columns;
        const keys = Object.keys(thisCols);
        const otherKeys = Object.keys(otherCols);
        const numCols = keys.length;
        if (numCols !== otherKeys.length) return false;

        const thisSchema = this._schema;
        const otherSchema = other._schema;
        const h = this._height;

        for (let i = 0; i < numCols; i++) {
            const k = keys[i];
            if (k !== otherKeys[i]) return false;

            const typeA = thisSchema[k];
            const typeB = otherSchema[k];
            if (typeA && typeB && !typeA.equals(typeB)) return false;

            const colA = thisCols[k];
            const colB = otherCols[k];
            for (let r = 0; r < h; r++) {
                const valA = colA[r];
                const valB = colB[r];

                if (!nullsEqual && (valA == null || Number.isNaN(valA))) {
                    return false;
                }

                if (!Object.is(valA, valB)) {
                    return false;
                }
            }
        }

        return true;
    }

    /**
     * Explodes an array column into multiple rows, replicating non-target row attributes.
     * @param {IntoExprArg} columns Target column expression or array column name to explode.
     * @param {ExplodeOptions} [options] Configuration options for empty array and null handling.
     * @example
     * const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
     * df.explode("a");
     *
     * @example
     * const df = $df.dataFrame({ id: [1, 2], a: [[10, 20], [30]], b: [["x", "y"], ["z"]] });
     * df.explode(["a", "b"]);
     */
    explode<U extends RowRecord = RowRecord>(
        columns: IntoExprArg,
        options?: ExplodeOptions
    ): DataFrame<U> {
        const targetCols = this._resolveTargetColumns(columns, "Explode column");
        const colsToExplode = new Set<string>(targetCols);
        const keys = Object.keys(this._columns);
        const selectList: IExpr[] = [];
        const numKeys = keys.length;
        for (let i = 0; i < numKeys; i++) {
            const key = keys[i];
            selectList.push(
                colsToExplode.has(key)
                    ? new ColumnExpr(key).arr.explode(options)
                    : new ColumnExpr(key)
            );
        }

        return this.select(...selectList);
    }

    /**
     * Fills targeted values ("null", "nan", "all", or a specific scalar) across columns using a replacement value or statistical strategy.
     * @param {FillTarget} target Target type ("null", "nan", "all", or a specific scalar).
     * @param {FillOptions} [options={}] Configuration options specifying replacement value, strategy, and optional limit.
     * @example
     * const df = $df.dataFrame({ a: [1, null, 3], b: [null, 2, null] });
     * df.fill("null", { value: 0 });
     *
     * @example
     * const df = $df.dataFrame({ a: [1, NaN, 3], b: [NaN, 2, 4] });
     * df.fill("nan", { value: 0 });
     *
     * @example
     * const df = $df.dataFrame({ a: [1, null, NaN] });
     * df.fill("all", { value: 0 });
     *
     * @example
     * const df = $df.dataFrame({ a: [1, null, 3] });
     * df.fill(1, { value: 99 });
     */
    fill(
        target: FillTarget,
        options: FillOptions = {}
    ): DataFrame<T> {
        if (this._height === 0) return this;
        return this.withColumns(all().fill(target, options));
    }

    /**
     * Filters rows matching boolean column expressions or predicate callbacks.
     * @param {FilterPredicateArg<T>[]} exprs Expressions or predicate functions evaluated per row.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.filter($df.col("a").gt(1));
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3], b: [10, 20, 30] });
     * df.filter(
     *     $df.col("a")
     *         .between(1, 2)
     *         .and($df.col("b").gt(15))
     * );
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3], b: [10, 20, 30] });
     * df.filter(
     *     $df.col("a")
     *         .eq(1)
     *         .or($df.col("b").eq(20))
     * );
     */
    filter(...exprs: FilterPredicateArg<T>[]): DataFrame<T> {
        const height = this._height;
        if (height === 0) return this;

        const flatExprs = exprs.flat(Infinity);
        if (flatExprs.length === 0) return this;
        const keys = Object.keys(this._columns);
        const exprSelectors: IExpr[] = [];
        const funcPredicates: RowPredicateFn<T>[] = [];

        for (let i = 0; i < flatExprs.length; i++) {
            const expr = flatExprs[i];
            if (typeof expr === "function") funcPredicates.push(expr as RowPredicateFn<T>);
            else exprSelectors.push(expr as IExpr);
        }

        const normalizedSelectors = DataFrame._normalizeArgs(exprSelectors);
        const expandedExprs = resolveColumnSelectors(normalizedSelectors, keys, undefined, this._schema, this._columns);
        const numExprs = expandedExprs.length;
        const numFuncs = funcPredicates.length;

        const evaluatedExprs: ColumnData[] = new Array(numExprs);
        for (let i = 0; i < numExprs; i++) {
            const expr = expandedExprs[i];
            evaluatedExprs[i] = (expr._evaluateWindow || expr._partitionBy)
                ? resolveWindowExpr(expr, this._columns, height)
                : expr._evaluate(this._columns, height);
        }

        let currentIndex = 0;
        let rowObj: T | null = null;
        if (numFuncs > 0) {
            const columns = this._columns;
            rowObj = {} as unknown as T;
            for (let k = 0; k < keys.length; k++) {
                const key = keys[k];
                const col = columns[key];
                Object.defineProperty(rowObj, key, {
                    get() {
                        const val = col[currentIndex];
                        return val === undefined ? null : val;
                    },
                    enumerable: true,
                    configurable: true
                });
            }
        }

        const mask = new Array<boolean>(height);
        let matchCount = 0;
        rowLoop: for (let i = 0; i < height; i++) {
            for (let j = 0; j < numExprs; j++) {
                if (!evaluatedExprs[j][i]) {
                    mask[i] = false;
                    continue rowLoop;
                }
            }
            if (rowObj) {
                currentIndex = i;
                for (let j = 0; j < numFuncs; j++) {
                    if (!funcPredicates[j](rowObj)) {
                        mask[i] = false;
                        continue rowLoop;
                    }
                }
            }
            mask[i] = true;
            matchCount++;
        }

        if (matchCount === height) return this;

        const newColumns = {} as DataFrameColumns<T>;
        for (let k = 0; k < keys.length; k++) {
            const key = keys[k];
            (newColumns as ColumnDict)[key] = filterByMask(this._columns[key], mask);
        }
        return DataFrame._createDirect<T>(newColumns, this._schema, matchCount);
    }

    /**
     * Groups rows by key columns or column expressions to prepare for aggregations.
     * @param {ColumnKeyArg<K> | IExpr | (K | IExpr)[]} keys Column name, expression, or array of key column names/expressions.
     * @example
     * // 1. Group by single column with single aggregation:
     * const df = $df.dataFrame({ group: ["A", "A", "B"], val: [10, 20, 30] });
     * df.groupBy("group").agg($df.col("val").sum().alias("sum"));
     *
     * @example
     * // 2. Group by with multiple parallel aggregations:
     * const df = $df.dataFrame({ group: ["A", "A", "B"], val: [10, 20, 30] });
     * df.groupBy("group").agg(
     * $df.col("val").mean().alias("avg"),
     * $df.col("val").sum().alias("total")
     * )
     *
     * @example
     * const df = $df.dataFrame({ val: [10, 20, 30] });
     * df.groupBy($df.col("val").gt(15).alias("high")).agg($df.col("val").sum().alias("total"))
     */
    groupBy<K extends keyof T>(keys: ColumnKeyArg<K> | IExpr | (K | IExpr)[]): GroupedData<T, K> {
        const rawList = Array.isArray(keys) ? keys : [keys];
        const isExprLike = (k: unknown): k is IExpr => k != null && typeof (k as IExpr)._evaluate === "function";

        if (!rawList.some(isExprLike)) {
            const keysStr = toArrayOfType<string>(keys, "string");
            const seen = keysStr.length > 1 ? new Set<string>() : null;
            for (let j = 0; j < keysStr.length; j++) {
                assertColumnExists(keysStr[j], this._columns, "Grouping key");
                if (seen) {
                    if (seen.has(keysStr[j])) {
                        throw new InvalidArgumentError(`groupBy: duplicate grouping key "${keysStr[j]}"`);
                    }
                    seen.add(keysStr[j]);
                }
            }
            const groups = buildGroupMap(this._columns, keysStr, this._height);
            return new GroupedData<T, K>(groups, keysStr as K[], Object.keys(this._columns) as (keyof T)[], this._columns, this._height, this._schema);
        }

        const expanded = resolveColumnSelectors(
            DataFrame._normalizeArgs(rawList as SelectArg[]),
            Object.keys(this._columns),
            undefined,
            this._schema,
            this._columns
        );
        const keyNames: string[] = [];
        const seenKeys = new Set<string>();
        const toMaterialize: IExpr[] = [];

        for (let i = 0; i < expanded.length; i++) {
            const expr = expanded[i];
            if (expr._aggFn != null || expr._partitionBy != null || expr._evaluateWindow != null) {
                throw new InvalidArgumentError("groupBy: cannot group by aggregation or window expressions");
            }
            const outName = expr._outputName || expr._colName || (expr._isLiteral ? "literal" : "__group_key");
            if (seenKeys.has(outName)) {
                throw new InvalidArgumentError(`groupBy: duplicate grouping key "${outName}"`);
            }
            seenKeys.add(outName);
            keyNames.push(outName);

            if (!this._isPlainCol(expr) || expr._outputName) {
                toMaterialize.push(expr._outputName ? expr : (expr as ColumnExpr<unknown>).alias(outName));
            }
        }

        const workDf = toMaterialize.length > 0 ? this.withColumns(...toMaterialize) : this;
        return workDf.groupBy(keyNames as K[]) as unknown as GroupedData<T, K>;
    }

    /**
     * Groups dynamically based on a time or integer index column over sliding / stepping windows.
     *
     * @param indexColumn The time/integer column or column expression to group on.
     * @param options Dynamic grouping configuration options (`every`, `period`, `offset`, `truncate`, `includeBoundaries`, `closed`, `label`, `by`, `startBy`, `checkSorted`).
     * @example
     * const df = $df.dataFrame([
     *   { time: new Date("2024-01-01T00:00:00Z"), val: 10 },
     *   { time: new Date("2024-01-01T12:00:00Z"), val: 20 },
     *   { time: new Date("2024-01-02T00:00:00Z"), val: 30 }
     * ])
     * df.groupByDynamic("time", { every: "1d", period: "1d" }).agg($df.col("val").sum().alias("daily_sum"));
     * @example
     * const df = $df.dataFrame([
     *   { time: new Date("2024-01-01T00:00:00Z"), val: 10 },
     *   { time: new Date("2024-01-01T12:00:00Z"), val: 20 },
     *   { time: new Date("2024-01-02T00:00:00Z"), val: 30 }
     * ])
     * df.groupByDynamic("time", { every: "1d", period: "2d" }).agg(
     *     $df.col("val").sum().alias("rolling_2d_sum")
     * );
     */
    groupByDynamic<K extends keyof T & string>(
        indexColumn: DynamicIndexColumnArg<K>,
        options: GroupByDynamicOptions<T>
    ): GroupedData<T, K> {
        if (!options || options.every == null) throw new InvalidArgumentError('groupByDynamic requires "every" option');

        const {
            every: rawEvery,
            period: rawPeriod,
            offset: rawOffset = 0,
            truncate = true,
            closed = "left",
            label = "left",
            startBy = "window",
            includeBoundaries = false,
            checkSorted = true,
            by,
            groupBy
        } = options;

        const indexColName = isColExpr(indexColumn)
            ? ((indexColumn as { _colName?: string })._colName ?? String(indexColumn))
            : String(indexColumn);
        assertColumnExists(indexColName, this._columns, "Index column");

        if (!["left", "right", "both", "none"].includes(closed)) {
            throw new InvalidArgumentError(`Invalid "closed" option: "${closed}"`);
        }
        if (!["left", "right", "datapoint"].includes(label)) {
            throw new InvalidArgumentError(`Invalid "label" option: "${label}"`);
        }

        const startByNorm = typeof startBy === "string" ? startBy.toLowerCase() : "";
        const isDayOfWeek = startByNorm in DAY_OF_WEEK_MAP;
        if (startByNorm !== "window" && startByNorm !== "datapoint" && !isDayOfWeek) {
            throw new InvalidArgumentError(`Invalid "startBy" option: "${startBy}"`);
        }

        const offset = toDuration(rawOffset, { fallback: 0 });
        if (!isValidNumber(offset)) throw new InvalidArgumentError(`Invalid "offset" option: ${rawOffset}`);

        const isLowerClosed = closed === "left" || closed === "both";
        const isUpperClosed = closed === "right" || closed === "both";
        const startSide = isLowerClosed ? "left" : "right";
        const endSide = isUpperClosed ? "right" : "left";

        const LOWER_BOUNDARY_COL = "_lower_boundary";
        const UPPER_BOUNDARY_COL = "_upper_boundary";

        const everyInterval = typeof rawEvery === "string" ? parseDurationInterval(rawEvery) : null;
        const periodInterval = typeof rawPeriod === "string" ? parseDurationInterval(rawPeriod) : null;

        const secondaryBy = groupBy ?? by;
        const rawByKeys = secondaryBy ? toArrayOfType<string>(secondaryBy, "string") : [];
        const byKeys: string[] = Array.from(new Set(rawByKeys));
        for (let j = 0; j < byKeys.length; j++) {
            if (byKeys[j] === indexColName) throw new InvalidArgumentError(`Cannot group by index column "${indexColName}" in secondary grouping keys`);
            assertColumnExists(byKeys[j], this._columns, "Secondary grouping key");
        }

        const height = this._height;
        const indexCol = this._columns[indexColName];
        const numVals = new Float64Array(height);
        let isDateType = this._schema[indexColName]?.name === "Datetime";

        for (let i = 0; i < height; i++) {
            const val = indexCol[i];
            const num = toValidNumber(val);
            const d = num === null ? toValidDate(val) : null;
            if (d) isDateType = true;
            numVals[i] = num ?? d?.getTime() ?? NaN;
        }

        const isCalendarDynamic = isDateType && Boolean(everyInterval?.months || periodInterval?.months);
        const _parsePositiveDuration = (
            raw: unknown,
            interval: ReturnType<typeof parseDurationInterval> | null,
            name: string,
            fallback?: number
        ): number => {
            if (interval?.months) {
                if (interval.months <= 0) throw new InvalidArgumentError(`"${name}" must be positive, got ${raw}`);
                return 0;
            }
            const ms = raw !== undefined ? toDuration(raw) : (fallback ?? 0);
            if ((raw !== undefined || !isCalendarDynamic) && (!isValidNumber(ms) || ms <= Number.EPSILON)) {
                throw new InvalidArgumentError(`"${name}" must be positive, got ${raw}`);
            }
            return ms;
        };
        const every = _parsePositiveDuration(rawEvery, everyInterval, "every");
        const period = _parsePositiveDuration(rawPeriod, periodInterval, "period", every);

        const partitions = byKeys.length > 0 && height > 0
            ? buildGroupMap(this._columns, byKeys, height)
            : new Map([["", Array.from({ length: height }, (_, i) => i)]]);

        const outKeys = [
            ...byKeys,
            indexColName,
            ...(includeBoundaries ? [LOWER_BOUNDARY_COL, UPPER_BOUNDARY_COL] : [])
        ];
        const dynGroups = new Map<string, number[]>();
        const synCols: Record<string, unknown[]> = {};
        for (let i = 0; i < outKeys.length; i++) synCols[outKeys[i]] = [];

        const effPeriodInterval = rawPeriod === undefined ? everyInterval : periodInterval;
        let groupCounter = 0;
        for (const rawIndices of partitions.values()) {
            const indices: number[] = [];
            let lastVal = -Infinity;
            let needsSort = false;
            for (let i = 0; i < rawIndices.length; i++) {
                const rIdx = rawIndices[i];
                const val = numVals[rIdx];
                if (!isValidNumber(val)) continue;
                if (val < lastVal && checkSorted) {
                    throw new DataFrameError(`Index column "${indexColName}" is not sorted in ascending order`);
                }
                if (val < lastVal) needsSort = true;
                indices.push(rIdx);
                lastVal = val;
            }

            const idxCount = indices.length;
            if (idxCount === 0) continue;
            if (needsSort) indices.sort((a, b) => numVals[a] - numVals[b]);

            const minVal = numVals[indices[0]];
            const maxVal = numVals[indices[idxCount - 1]];

            let w0Date: Date | null = null;
            let w0 = 0;

            if (isCalendarDynamic) {
                const minDate = new Date(minVal);
                const everyMonths = everyInterval?.months ?? 0;
                const month = everyMonths >= 12 && everyMonths % 12 === 0
                    ? 0
                    : Math.floor(minDate.getUTCMonth() / Math.max(1, everyMonths)) * Math.max(1, everyMonths);
                w0Date = startByNorm === "datapoint"
                    ? new Date(minVal + offset)
                    : new Date(createUTCDate(minDate.getUTCFullYear(), month, 1).getTime() + offset);
                while (w0Date.getTime() > minVal || (!isLowerClosed && minVal - w0Date.getTime() <= 1e-9)) {
                    w0Date = everyInterval
                        ? addCalendarDuration(w0Date, everyInterval, -1)
                        : new Date(w0Date.getTime() - every);
                }
            } else {
                const wAnchor = startByNorm === "datapoint"
                    ? minVal + offset
                    : isDayOfWeek && isDateType
                        ? (Math.floor(minVal / MS_PER_DAY) - ((new Date(minVal).getUTCDay() - DAY_OF_WEEK_MAP[startByNorm] + 7) % 7)) * MS_PER_DAY + offset
                        : Math.floor((minVal - offset) / every) * every + offset;
                w0 = !isLowerClosed && minVal - wAnchor <= 1e-9 ? wAnchor - every : wAnchor;
            }

            let step = 0;
            while (true) {
                const wStart = isCalendarDynamic
                    ? (everyInterval ? addCalendarDuration(w0Date!, everyInterval, step).getTime() : w0Date!.getTime() + step * every)
                    : w0 + step * every;

                if (isLowerClosed ? wStart > maxVal : wStart >= maxVal) break;

                const wEnd = isCalendarDynamic
                    ? (effPeriodInterval ? addCalendarDuration(new Date(wStart), effPeriodInterval).getTime() : wStart + period)
                    : wStart + period;

                step++;

                const startPos = binarySearch(indices, wStart, { side: startSide, getValue: (_, rIdx) => numVals[rIdx] });
                const endPos = binarySearch(indices, wEnd, { side: endSide, getValue: (_, rIdx) => numVals[rIdx] });

                if (startPos >= endPos) {
                    const nextVal = !isCalendarDynamic && startPos < idxCount ? numVals[indices[startPos]] : NaN;
                    const canSkip = isValidNumber(nextVal) && nextVal >= wEnd;
                    const target = isUpperClosed ? nextVal - period : nextVal - period + 1e-9;
                    if (canSkip) step = Math.max(step, Math.floor((target - w0) / every));
                    continue;
                }

                const matchingIndices = indices.slice(startPos, endPos);
                const firstIdx = matchingIndices[0];
                const s = isDateType ? new Date(wStart) : wStart;
                const e = isDateType ? new Date(wEnd) : wEnd;

                synCols[indexColName].push(!truncate || label === "datapoint" ? indexCol[firstIdx] : label === "right" ? e : s);
                if (includeBoundaries) {
                    synCols[LOWER_BOUNDARY_COL].push(s);
                    synCols[UPPER_BOUNDARY_COL].push(e);
                }
                for (let j = 0; j < byKeys.length; j++) {
                    synCols[byKeys[j]].push(this._columns[byKeys[j]][firstIdx]);
                }
                dynGroups.set(`__dyn_${groupCounter++}__`, matchingIndices);
            }
        }

        const bType = includeBoundaries ? (this._schema[indexColName] || (isDateType ? DataTypeRegistry.Datetime : DataTypeRegistry.Float64)) : null;
        const outSchema: DataFrameSchema = bType ? { ...this._schema, [LOWER_BOUNDARY_COL]: bType, [UPPER_BOUNDARY_COL]: bType } : this._schema;

        return new GroupedData<T, K>(
            dynGroups,
            outKeys as K[],
            Object.keys(this._columns) as (keyof T)[],
            this._columns,
            this._height,
            outSchema,
            synCols
        );
    }


    /**
     * Gets height (total row count) of the DataFrame.
     * @example
     * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
     * df.height;
     */
    get height(): number {
        return this._height;
    }

    /**
     * Inserts a new column at a specific ordinal index position.
     * @param {number} index Target column index position.
     * @param {string} name Name of the inserted column.
     * @param {InsertColumnArg} expr Value expression, column definition, or raw column values array.
     * @example
     * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
     * df.insertColumn(1, "c", [10, 20]);
     */
    insertColumn<K extends string, U extends RowRecord = Record<K, unknown>>(index: number, name: K, expr: InsertColumnArg): DataFrame<T & U> {
        const colExpr = isArrayOrTypedArray(expr)
            ? (toColExpr(LITERAL_MARKER, ColumnExpr) as ColumnExpr<RowRecord>)._derive(() => expr as ColumnData, { outputType: "infer" }).alias(name)
            : (toColExpr(expr, ColumnExpr) as ColumnExpr<RowRecord>).alias(name);

        const keys = Object.keys(this._columns);
        const keysLen = keys.length;

        const selectList: SelectArg[] = [];
        for (let i = 0; i < keysLen; i++) {
            const k = keys[i];
            if (k !== name) {
                selectList.push(k);
            }
        }

        const len = selectList.length;
        const targetIndex = clamp(index < 0 ? len + index : index, { min: 0, max: len });
        selectList.splice(targetIndex, 0, colExpr);

        return this.select<T & U>(...selectList);
    }

    /**
     * Retrieves a single scalar cell value by row and column position or name.
     * @param {number} row Row index position.
     * @param {ColumnIndexOrNameArg} column Column index or column name string.
     * @throws {DataFrameError} If shape is not (1, 1) when called without arguments.
     * @throws {ShapeError} If row or column index is out of bounds.
     * @example
     * const df = $df.dataFrame({ a: [1, 2] });
     * df.item(0, "a");
     */
    item<K extends keyof T = keyof T>(row: number, column: K | number): T[K] {
        const height = this._height;
        const keys = Object.keys(this._columns);
        const width = keys.length;

        if (row < 0 || row >= height) {
            throw new ShapeError(`Row ${row} is out of bounds for height ${height}.`);
        }

        if (typeof column === "number") {
            if (column < 0 || column >= width) {
                throw new ShapeError(`Column ${column} is out of bounds for width ${width}.`);
            }
            return this._columns[keys[column]][row] as T[K];
        }

        assertColumnExists(column as string, this._columns, "Column");
        return this._columns[column as string][row] as T[K];
    }

    /**
     * Yields a generator iterating over raw column arrays.
     * @example
     * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
     * Array.from(df.iterColumns());
     */
    *iterColumns(): Generator<ColumnData> {
        for (const key in this._columns) {
            yield this._columns[key];
        }
    }

    /**
     * Yields a generator iterating over rows as tuples or named objects.
     * @param [config] Iteration format configuration.
     * @example
     * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
     * Array.from(df.iterRows({ named: true }));
     */
    *iterRows({ named = false }: IterRowsOptions = {}): Generator<IterRowResult<T>> {
        const height = this._height;
        if (height === 0) return;

        if (named) {
            const columns = this._columns;
            const keys = Object.keys(columns);
            for (let i = 0; i < height; i++) {
                yield getRowFromColumns(columns, i, keys);
            }
            return;
        }

        const colArrays = Object.values(this._columns);
        const colsLen = colArrays.length;
        for (let i = 0; i < height; i++) {
            const row = new Array(colsLen);
            for (let j = 0; j < colsLen; j++) {
                row[j] = colArrays[j][i];
            }
            yield row;
        }
    }

    /**
     * Joins two DataFrames on key columns using a specified join strategy.
     * @param {DataFrame} other Right DataFrame to join with.
     * @param {JoinOptions} [options={}] Join configuration object.
     * @example
     * const df1 = $df.dataFrame({ id: [1, 2] });
     * const df2 = $df.dataFrame({ id: [1, 2], num: [100, 200] });
     * df1.join(df2, { on: "id" });
     * 
     * @example
     * // 2. Outer join on matching key column:
     * const df1 = $df.dataFrame({ id: [1, 2], val: ["a", "b"] });
     * const df2 = $df.dataFrame({ id: [2, 3], num: [100, 200] });
     * df1.join(df2, { on: "id", how: "outer" });
     *
     * @example
     * // 3. Left join with different key names (leftOn / rightOn) and custom suffix:
     * const users = $df.dataFrame({ userId: [1, 2], name: ["Alice", "Bob"] });
     * const orders = $df.dataFrame({ uid: [1, 1], name: ["Book", "Pen"] });
     * users.join(orders, { leftOn: "userId", rightOn: "uid", how: "left", suffixes: ["_user", "_order"] });
     *
     * @example
     * // 4. Semi and anti joins (filter left rows by existence in right):
     * const allUsers = $df.dataFrame({ id: [1, 2, 3], name: ["A", "B", "C"] });
     * const active = $df.dataFrame({ id: [1, 3] });
     * allUsers.join(active, { on: "id", how: "semi" });
     * allUsers.join(active, { on: "id", how: "anti" });
     *
     * @example
     * // 5. Cross join (Cartesian product):
     * const sizes = $df.dataFrame({ size: ["S", "M"] });
     * const colors = $df.dataFrame({ color: ["Red", "Blue"] });
     * sizes.join(colors, { how: "cross" });
     *
     * @example
     * // 6. Join on multiple keys:
     * const sales = $df.dataFrame({ dept: ["eng", "eng"], year: [2025, 2026], rev: [100, 150] });
     * const targets = $df.dataFrame({ dept: ["eng", "eng"], year: [2025, 2026], goal: [90, 140] });
     * sales.join(targets, { on: ["dept", "year"] });
     */
    join<U extends RowRecord = RowRecord, R extends RowRecord = T & U>(
        other: DataFrame<U>,
        options: JoinOptions<T, U> = {}
    ): DataFrame<R> {
        if (!other || !(other instanceof DataFrame)) {
            throw new InvalidArgumentError("join() requires a valid DataFrame");
        }

        const {
            on,
            leftOn,
            rightOn,
            how = "inner",
            suffixes = ["", "_right"],
            joinNulls = false,
            coalesce = true,
            maintainOrder = "none"
        } = options;

        const hasOn = on !== undefined;
        const hasLeftRight = leftOn !== undefined || rightOn !== undefined;

        if (how === "cross" && (hasOn || hasLeftRight)) {
            throw new InvalidArgumentError("Cross join cannot specify join keys");
        }
        if (hasOn && hasLeftRight) {
            throw new InvalidArgumentError('Cannot specify both "on" and "leftOn"/"rightOn"');
        }
        if ((leftOn !== undefined) !== (rightOn !== undefined)) {
            throw new InvalidArgumentError('join() requires both "leftOn" and "rightOn"');
        }

        const leftKeysStr = how === "cross" ? [] : toArrayOfType<string>(leftOn ?? on, "string");
        const rightKeysStr = how === "cross" ? [] : toArrayOfType<string>(rightOn ?? on, "string");

        if (how !== "cross" && (leftKeysStr.length === 0 || rightKeysStr.length === 0)) {
            throw new InvalidArgumentError("join() requires non-empty join keys");
        }
        if (leftKeysStr.length !== rightKeysStr.length) {
            throw new InvalidArgumentError('join() "leftOn" and "rightOn" lengths must match');
        }

        const numKeys = leftKeysStr.length;
        for (let i = 0; i < numKeys; i++) {
            assertColumnExists(leftKeysStr[i], this._columns, "Join key");
            assertColumnExists(rightKeysStr[i], other._columns, "Join key");
        }

        const normalizedMaintainOrder: JoinMaintainOrder = typeof maintainOrder === "boolean"
            ? (maintainOrder ? "left" : "none")
            : (maintainOrder ?? "none");

        const resolvedConfig: JoinOptions<T, U> = {
            ...options,
            how,
            suffixes,
            joinNulls,
            coalesce,
            maintainOrder: normalizedMaintainOrder
        };

        const { leftIndices, rightIndices } = alignKeyIndices(
            this._columns,
            other._columns,
            this._height,
            other._height,
            leftKeysStr,
            rightKeysStr,
            resolvedConfig as Partial<JoinOptions>
        );

        return materializeJoinedDataFrame<R>(
            this._columns,
            other._columns,
            this._schema,
            other._schema,
            leftIndices,
            rightIndices,
            leftKeysStr,
            rightKeysStr,
            { suffixes, coalesce, how }
        );
    }

    /**
     * Performs an asof (as-of) join for inexact matching on ordered numeric or temporal key columns.
     * 
     * Similar to a left join, but instead of exact key equality, matches the nearest key row from the right
     * DataFrame according to the selected `strategy` ("backward", "forward", or "nearest") and optional `tolerance`.
     * Both DataFrames must be sorted in ascending order on their respective `on` / `leftOn` / `rightOn` join keys.
     *
     * @param {DataFrame} other The right DataFrame to join with.
     * @param {JoinAsofOptions} options Asof join configuration options.
     * @example
     * const trades = $df.dataFrame([
     *   { time: 1000, ticker: "AAPL", price: 150.0 },
     *   { time: 1005, ticker: "AAPL", price: 150.5 },
     *   { time: 1015, ticker: "AAPL", price: 151.0 }
     * ])
     * const quotes = $df.dataFrame([
     *   { time: 998, ticker: "AAPL", bid: 149.9 },
     *   { time: 1004, ticker: "AAPL", bid: 150.4 },
     *   { time: 1010, ticker: "AAPL", bid: 150.8 }
     * ])
     * trades.joinAsof(quotes, { on: "time", by: "ticker" });
     *
     * @example
     * // 2. Forward / nearest strategy with tolerance:
     * const events = $df.dataFrame({ ts: [10, 25], event: ["click", "buy"] });
     * const prices = $df.dataFrame({ ts: [12, 20], price: [9.99, 14.99] });
     * events.joinAsof(prices, { on: "ts", strategy: "nearest", tolerance: 5 });
     */
    joinAsof<U extends RowRecord = RowRecord, R extends RowRecord = T & U>(
        other: DataFrame<U>,
        options: JoinAsofOptions<T, U>
    ): DataFrame<R> {
        if (!other || !(other instanceof DataFrame)) {
            throw new InvalidArgumentError('joinAsof() requires a valid DataFrame in "other"');
        }

        const {
            on,
            leftOn,
            rightOn,
            by,
            leftBy,
            rightBy,
            strategy = "backward",
            tolerance,
            allowExactMatches = true,
            suffixes = ["", "_right"],
            coalesce = true,
            checkSorted = true
        } = options ?? {};

        const leftOnKey = String(leftOn ?? on ?? "");
        const rightOnKey = String(rightOn ?? on ?? "");

        if (!leftOnKey || !rightOnKey) {
            throw new InvalidArgumentError('joinAsof() requires "on" or "leftOn"/"rightOn"');
        }

        const leftByKeys = toArrayOfType<string>(leftBy ?? by, "string");
        const rightByKeys = toArrayOfType<string>(rightBy ?? by, "string");

        if (leftByKeys.length !== rightByKeys.length) {
            throw new InvalidArgumentError(`Partition key length mismatch: ${leftByKeys.length} vs ${rightByKeys.length}`);
        }

        const numByKeys = leftByKeys.length;
        for (let i = 0; i < numByKeys; i++) {
            assertColumnExists(leftByKeys[i], this._columns, "Partition key");
            assertColumnExists(rightByKeys[i], other._columns, "Partition key");
        }

        const resolvedOptions: JoinAsofOptions<T, U> = {
            ...options,
            strategy,
            tolerance,
            allowExactMatches,
            suffixes,
            coalesce,
            checkSorted
        };

        const { leftIndices, rightIndices } = alignAsofIndices(
            this._columns,
            other._columns,
            this._height,
            other._height,
            leftOnKey,
            rightOnKey,
            leftByKeys,
            rightByKeys,
            resolvedOptions as JoinAsofOptions
        );

        const leftKeysStr = [leftOnKey, ...leftByKeys];
        const rightKeysStr = [rightOnKey, ...rightByKeys];

        return materializeJoinedDataFrame<R>(
            this._columns,
            other._columns,
            this._schema,
            other._schema,
            leftIndices,
            rightIndices,
            leftKeysStr,
            rightKeysStr,
            { suffixes, coalesce, how: "left" }
        );
    }

    /**
     * Joins two DataFrames based on arbitrary expression predicates (non-equi joins).
     *
     * Evaluates one or more boolean expressions across combined rows from both DataFrames.
     * When column names collide between the two DataFrames, columns are suffixed according to
     * `options.suffixes` (default `["", "_right"]`).
     *
     * @param {DataFrame} other The right DataFrame to join with.
     * @param {...JoinWhereArg} args Predicate expression(s), arrays of expressions,
     *   and an optional configuration options object (`{ how, suffixes }`).
     * @example
     * const east = $df.dataFrame([
     *   { id: 100, dur: 120, rev: 12, cores: 2 },
     *   { id: 101, dur: 140, rev: 14, cores: 8 },
     *   { id: 102, dur: 160, rev: 16, cores: 4 }
     * ])
     * const west = $df.dataFrame([
     *   { t_id: 404, time: 90, cost: 9, cores: 4 },
     *   { t_id: 498, time: 130, cost: 13, cores: 2 },
     *   { t_id: 676, time: 150, cost: 15, cores: 1 },
     *   { t_id: 742, time: 170, cost: 16, cores: 4 }
     * ])
     * east.joinWhere(
     * west,
     * $df.col("dur").lt($df.col("time")),
     * $df.col("rev").lt($df.col("cost"))
     * )
     *
     * @example
     * // 2. Left joinWhere with custom suffix:
     * const left = $df.dataFrame({ id: [1, 2], val: [10, 50] });
     * const right = $df.dataFrame({ id: [10, 20], val: [20, 30] });
     * left.joinWhere(
     *   right,
     *   $df.col("val").lt($df.col("val_right")),
     *   { how: "left", suffixes: ["", "_right"] }
     * );
     */
    joinWhere<U extends RowRecord = RowRecord, R extends RowRecord = T & U>(
        other: DataFrame<U>,
        ...args: JoinWhereArg[]
    ): DataFrame<R> {
        if (!other || !(other instanceof DataFrame)) {
            throw new InvalidArgumentError('joinWhere() requires a valid DataFrame in "other"');
        }

        let options: JoinWhereOptions = {};
        const predicates: IExpr[] = [];

        for (let i = 0; i < args.length; i++) {
            const arg = args[i];

            if (Array.isArray(arg)) {
                for (let j = 0; j < arg.length; j++) predicates.push(toColExpr(arg[j], ColumnExpr) as ColumnExpr<RowRecord>);
                continue;
            }

            if (isObj(arg) && !isColExpr(arg)) {
                options = { ...options, ...(arg as JoinWhereOptions) };
                continue;
            }

            predicates.push(toColExpr(arg as IntoExpr, ColumnExpr) as ColumnExpr<RowRecord>);
        }

        const { how = "inner", suffixes = ["", "_right"] } = options;

        if (how !== "inner" && how !== "left" && how !== "right") {
            throw new InvalidArgumentError(`joinWhere() "how" must be one of "inner", "left", "right", got "${how}"`);
        }

        const { leftIndices, rightIndices } = alignWhereIndices(
            this._columns,
            other._columns,
            this._height,
            other._height,
            predicates,
            { how, suffixes }
        );

        return materializeJoinedDataFrame<R>(
            this._columns,
            other._columns,
            this._schema,
            other._schema,
            leftIndices,
            rightIndices,
            [],
            [],
            { suffixes, coalesce: false, how }
        );
    }

    /**
     * Limits the output to N rows starting from offset.
     * @param {number} n Maximum number of rows to take.
     * @param {LimitOptions} [options] Offset and slice direction options.
     * @example
     * // 1. First N rows:
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.limit(2);
     *
     * @example
     * // 2. With offset:
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.limit(2, { offset: 1 });
     *
     * @example
     * // 3. Last N rows:
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.limit(2, { from: "end" });
     */
    limit(n: number, { offset = 0, from = "start" }: LimitOptions = {}): DataFrame<T> {
        const len = this._height;
        const safeN = clamp(Math.floor(n), { min: 0, max: len });
        const safeOffset = clamp(Math.floor(offset), { min: 0, max: len });

        const actualStart = from === "end" ? Math.max(0, len - safeOffset - safeN) : safeOffset;
        const actualEnd = from === "end" ? Math.max(0, len - safeOffset) : Math.min(len, safeOffset + safeN);

        const newHeight = Math.max(0, actualEnd - actualStart);
        const newColumns: ColumnDict = {};

        const keys = Object.keys(this._columns);
        const keysLen = keys.length;
        for (let i = 0; i < keysLen; i++) {
            const key = keys[i];
            newColumns[key] = (this._columns[key] as unknown[]).slice(actualStart, actualEnd) as ColumnData;
        }

        return DataFrame._createDirect<T>(newColumns, this._schema, newHeight);
    }

    /**
     * Splits a DataFrame into sub-DataFrames partitioned by column names or expressions (reusing `.over()` partition semantics).
     *
     * @param {ColumnKeyArg<K>} by Key column(s) or column expressions to partition by.
     * @param {PartitionByOptions} [options={}] Partition configuration options.
     * @example
     * const df = $df.dataFrame({ category: ["A", "B", "A", "B"] });
     * const partitions = df.partitionBy("category", { asDict: false });
     */
    partitionBy<K extends PartitionByKey<T>>(
        by: ColumnKeyArg<K>,
        options: PartitionByOptions = {}
    ): PartitionByResult<T> {
        const partitionKeys = toValidArray(by, { clone: false }) as (string | IExpr)[];
        const groups = partitionByColumns(this._columns, this._height, partitionKeys);

        const dict: Record<string, DataFrame<T>> = {};
        for (const [hashKey, indices] of groups.entries()) {
            dict[hashKey] = DataFrame._createDirect<T>(
                gatherColumnsByIndices(this._columns, indices),
                this._schema,
                indices.length
            );
        }

        return options.asDict ? dict : Object.values(dict);
    }

    /**
     * Pivots columns from long format to a wide datagrid structure.
     * @param config Pivot table configuration options.
     * @example
     * const df = $df.dataFrame({ year: [2020, 2020, 2021, 2021], month: ["Jan", "Feb", "Jan", "Feb"], revenue: [100, 150, 120, 180] });
     * df.pivot({ index: "year", columns: "month", values: "revenue" });
     *
     * @example
     * // 2. Pivot with custom aggregateFunction and sortColumns:
     * const df = $df.dataFrame({ dept: ["eng", "eng", "sales"], q: ["Q2", "Q1", "Q1"], rev: [10, 20, 30] });
     * df.pivot({ index: "dept", columns: "q", values: "rev", agg: "sum" });
     */
    pivot<U extends RowRecord = RowRecord>(config: PivotOptions<T>): DataFrame<U> {
        if (this._height === 0) return DataFrame._createDirect<U>({}, {}, 0);

        const { index, columns, values } = config;
        const indexStr = toArrayOfType<string>(index, "string");
        const indexLen = indexStr.length;
        for (let j = 0; j < indexLen; j++) {
            assertColumnExists(indexStr[j], this._columns, "Pivot index key");
        }
        const colKey = String(columns);
        const valKey = String(values);
        assertColumnExists(colKey, this._columns, "Pivot column key");
        assertColumnExists(valKey, this._columns, "Pivot values key");

        const groups = new Map<string, number>();
        const firstRowIdxs: number[] = [];
        const colNames = new Set<string>();
        const height = this._height;
        const rowGroupIdxs = new Int32Array(height);
        const pivotCol = this._columns[colKey];
        const valCol = this._columns[valKey];

        for (let i = 0; i < height; i++) {
            const rowKey = computeRowHash(this._columns, indexStr, i);
            let gIdx = groups.get(rowKey);
            if (gIdx === undefined) {
                groups.set(rowKey, gIdx = groups.size);
                firstRowIdxs.push(i);
            }
            rowGroupIdxs[i] = gIdx;
            colNames.add(String(pivotCol[i]));
        }

        const outHeight = groups.size;
        const newColumns: Record<string, unknown[]> = {};
        const outSchema: DataFrameSchema = {};

        for (let j = 0; j < indexLen; j++) {
            const idxKey = indexStr[j];
            newColumns[idxKey] = gatherColumnByIndices(this._columns[idxKey], firstRowIdxs) as unknown[];
            if (this._schema[idxKey]) outSchema[idxKey] = this._schema[idxKey];
        }

        const valType = this._schema[valKey] || DataTypeRegistry.Utf8;
        for (const colName of colNames) {
            newColumns[colName] = new Array(outHeight).fill(null);
            outSchema[colName] = valType;
        }

        for (let i = 0; i < height; i++) {
            newColumns[String(pivotCol[i])][rowGroupIdxs[i]] = valCol[i];
        }

        return DataFrame._createDirect<U>(newColumns, outSchema, outHeight);
    }

    /**
     * Renames columns based on a key-value mapping dictionary.
     * @param {RenameMappingArg<T>} [mapping] Dictionary mapping old column names to new names.
     * @example
     * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
     * df.rename({ a: "id", b: "label" });
     */
    rename<M extends RenameMappingArg<T> = RenameMappingArg<T>>(mapping: M = {} as M): DataFrame<Rename<T, M>> {
        const keys = Object.keys(this._columns);
        const len = keys.length;
        const selectList: SelectArg[] = new Array(len);

        for (let i = 0; i < len; i++) {
            const k = keys[i];
            const newKey = (mapping as Record<string, string | undefined>)[k];
            selectList[i] = newKey ? new ColumnExpr(k).alias(newKey) : k;
        }

        return this.select(...selectList) as unknown as DataFrame<Rename<T, M>>;
    }

    /**
     * Reverses the row ordering of the DataFrame.
     * @example
     * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
     * df.reverse();
     */
    reverse(): DataFrame<T> {
        return this._height === 0 ? this : this.select<T>(all().reverse());
    }

    /**
     * Gets current DataFrameSchema dictionary mapping column names to DataType.
     * @example
     * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
     * df.schema;
     */
    get schema(): DataFrameSchema {
        return this._schema;
    }

    /**
     * Selects specific columns or evaluates column expressions.
     * @param {SelectArg[]} args Column names, column expressions, or object maps to evaluate.
     * @example
     * // 1. Select and transform columns:
     * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
     * df.select("a", $df.col("b").alias("b_copy"));
     *
     * @example
     * // 2. Compute expressions on numeric columns:
     * const df = $df.dataFrame({ a: [1, 2, 3], b: [10, 20, 30] });
     * df.select("a", $df.col("b").mul(2).alias("b_double"));
     */
    select<U extends RowRecord = RowRecord>(
        ...args: SelectArg[]
    ): DataFrame<U> {
        const exprs = DataFrame._normalizeArgs(args);
        const allKeys = Object.keys(this._columns);
        const expandedExprs = resolveColumnSelectors(exprs, allKeys, undefined, this._schema, this._columns);

        const numExprs = expandedExprs.length;
        if (numExprs === 0) {
            return DataFrame._createDirect<U>({}, {}, this._height);
        }

        const newColumns: ColumnDict = {};
        const outSchema: DataFrameSchema = {};

        const evaluatedCols = new Array(numExprs);
        const targetKeys = new Array(numExprs);
        const selectedKeys = new Set<string>();
        let activeRowMap: Int32Array | null = null;
        let shouldCollapse = true;

        for (let i = 0; i < numExprs; i++) {
            const expr = expandedExprs[i];
            const targetKey = expr._outputName || expr._colName || ALL_COLUMNS_MARKER;

            if (selectedKeys.has(targetKey)) {
                throw new DataFrameError(`Duplicate column selection: "${targetKey}"`);
            }
            selectedKeys.add(targetKey);

            if (shouldCollapse) {
                const isGlobalAgg = expr._aggFn != null && (!expr._partitionBy || expr._partitionBy.length === 0);
                if (!isGlobalAgg && !expr._isLiteral) shouldCollapse = false;
            }

            const col = evaluateExpression(expr, this._columns, this._height);
            evaluatedCols[i] = col;
            targetKeys[i] = targetKey;

            const rowMap = col && (col as { rowMap?: Int32Array }).rowMap;
            if (!rowMap) continue;

            if (!activeRowMap) {
                activeRowMap = rowMap;
                continue;
            }

            const len = rowMap.length;
            if (len !== activeRowMap.length) {
                throw new ShapeError(`Mismatched explode heights for "${targetKey}": ${len} !== ${activeRowMap.length}`);
            }
            for (let j = 0; j < len; j++) {
                if (rowMap[j] !== activeRowMap[j]) {
                    throw new ShapeError(`Mismatched explode row map for "${targetKey}"`);
                }
            }
        }

        let targetHeight = activeRowMap ? activeRowMap.length : this._height;

        for (let i = 0; i < numExprs; i++) {
            const targetKey = targetKeys[i];
            if (!isSafeObjPropertyKey(targetKey, { allowConstructor: true })) continue;
            let col = evaluatedCols[i];
            const hasRowMap = col && (col as { rowMap?: Int32Array }).rowMap;

            const len = isArrayOrTypedArray(col) ? col.length : 0;
            const expectedLen = (activeRowMap && !hasRowMap) ? this._height : targetHeight;
            if (len !== expectedLen) {
                throw new ShapeError(`Column height mismatch: Column "${targetKey}" has length ${len}, expected ${expectedLen}`);
            }

            if (activeRowMap && !hasRowMap) {
                col = gatherColumnByIndices(col, activeRowMap as unknown as (number | null)[]);
            }

            evaluatedCols[i] = col;
        }

        if (shouldCollapse) {
            targetHeight = 1;
        }

        for (let i = 0; i < numExprs; i++) {
            const expr = expandedExprs[i];
            const targetKey = targetKeys[i];
            if (!isSafeObjPropertyKey(targetKey, { allowConstructor: true })) continue;
            const col = evaluatedCols[i];

            if (this._isPlainCol(expr) && !activeRowMap && !shouldCollapse) {
                outSchema[targetKey] = this._schema[expr._colName!];
                newColumns[targetKey] = Array.isArray(col) ? col.slice() : (col as { slice(): ColumnData }).slice();
                continue;
            }
            const type = resolveExprOutputType(expr, this._schema, col) || inferColumnType(col);

            outSchema[targetKey] = type;
            newColumns[targetKey] = coerceColumn(col, type, targetHeight);
        }

        return DataFrame._createDirect<U>(newColumns, outSchema, targetHeight);
    }

    /**
     * Gets DataFrame dimensions as [height, width] tuple.
     * @example
     * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
     * df.shape;
     */
    get shape(): DataFrameShape {
        return [this.height, this.width];
    }

    /**
     * Slices a subset range of rows between start and end index.
     * @param {number} start Starting row index.
     * @param {number} [end] Optional ending row index (exclusive).
     * @example
     * // 1. Slice rows by start and offset count:
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.slice(1, 2);
     *
     * @example
     * // 2. Negative offset to slice from the tail:
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.slice(-2);
     */
    slice(start: number, end?: number): DataFrame<T> {
        const total = this._height;

        const actualStart = clamp(start < 0 ? total + start : start, { min: 0, max: total });
        const actualEnd = clamp(end === undefined ? total : (end < 0 ? total + end : end), { min: 0, max: total });

        const n = clamp(actualEnd - actualStart, { min: 0 });

        return this.limit(n, { offset: actualStart });
    }

    /**
     * Sorts DataFrame rows by one or more column expressions or custom sorters.
     * @param {SortOptions<T>} [config] Sort configuration options.
     * @example
     * const df = $df.dataFrame({ a: [3, 1, 2] });
     * df.sort({ by: "a" });
     * 
     * @example
     * // 2. Sort descending using configuration options:
     * const df = $df.dataFrame({ a: [1, 2, 3], b: [10, 20, 30] });
     * df.sort({ by: "a", descending: true });
     *
     * @example
     * // 3. Multi-column sort with per-column direction and nullsLast:
     * const df = $df.dataFrame({ grp: ["a", "a", "b"], val: [null, 2, 1] });
     * df.sort({ by: ["grp", "val"], descending: [false, true], nullsLast: true });
     */
    sort(config?: SortOptions<T>): DataFrame<T> {
        if (!config?.by || this._height === 0) return this;

        const { by, descending = false, nullsLast = true, customComp } = config;
        const sortKeys = toValidArray(by);
        const evalCols = Object.values(this.select(...(sortKeys as SelectArg[]))._columns);
        const nCols = evalCols.length;

        const height = this._height;
        if (height <= 1) return this;

        const colOpts: SortArrayOptions[] = new Array(nCols);
        const isDescArr = Array.isArray(descending);
        const isCompFn = typeof customComp === "function";

        for (let i = 0; i < nCols; i++) {
            colOpts[i] = {
                descending: isDescArr ? Boolean(descending[i]) : Boolean(descending),
                nullsLast,
                customComp: isCompFn ? customComp : (customComp as Record<string, ((a: unknown, b: unknown) => number) | undefined>)?.[sortKeys[i] as string]
            };
        }

        const indices = new Array<number>(height);
        for (let i = 0; i < height; i++) indices[i] = i;

        indices.sort((a, b) => {
            for (let i = 0; i < nCols; i++) {
                const res = compareScalarValues(evalCols[i][a], evalCols[i][b], colOpts[i]);
                if (res !== 0) return res;
            }
            return 0;
        });

        return DataFrame._createDirect<T>(gatherColumnsByIndices(this._columns, indices) as ColumnDict, this._schema, height);
    }

    /**
     * Evaluates a column expression or retrieves column values as a raw JavaScript array.
     * @param {ColumnOrExprArg<K>} nameOrExpr Target column name or column expression.
     * @example
     * const df = $df.dataFrame({ a: [1, 2] });
     * df.toArray("a");
     */
    toArray<K extends keyof T, R = T[K]>(nameOrExpr: ColumnOrExprArg<K>): R[] {
        return toValidArray(Object.values(this.select(nameOrExpr as SelectArg)._columns)?.[0] ?? []) as R[];
    }

    /**
     * Converts columns into a JavaScript dictionary mapping column keys to raw arrays.
     * @example
     * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
     * df.toDict();
     */
    toDict(): DataFrameColumns<T> {
        return { ...this._columns };
    }

    /**
     * Converts rows into an array of JavaScript objects.
     * @example
     * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
     * df.toDicts();
     */
    toDicts(): T[] {
        return columnsToRows(this._columns, this._height);
    }

    /**
     * Transposes rows into columns and columns into rows.
     * @param {TransposeOptions} [options] Transpose layout options.
     * @example
     * const df = $df.dataFrame({ q1: [100, 150], q2: [120, 180], q3: [140, 200] });
     * df.transpose({ includeHeader: true, headerName: "metric" });
     */
    transpose<U extends RowRecord = RowRecord>({
        includeHeader = false,
        headerName = "column",
        columnNames: colNamesOpt
    }: TransposeOptions = {}): DataFrame<U> {
        const height = this._height;
        if (height === 0) {
            const cols: ColumnDict = includeHeader ? { [headerName]: [] } : {};
            const schema: DataFrameSchema = includeHeader ? { [headerName]: DataTypeRegistry.Utf8 } : {};
            return DataFrame._createDirect(cols, schema, 0);
        }

        let dataCols = this.columns;
        let newColNames: string[] | null = null;

        if (typeof colNamesOpt === "string") {
            assertColumnExists(colNamesOpt, this._columns, "columnNames");
            const allCols = dataCols;
            dataCols = [];
            for (let i = 0, len = allCols.length; i < len; i++) {
                const c = allCols[i];
                if (c !== colNamesOpt) dataCols.push(c);
            }
            const keyCol = this._columns[colNamesOpt];
            newColNames = new Array(height);
            for (let i = 0; i < height; i++) {
                const val = keyCol[i];
                if (val == null) throw new DataFrameError(`Transpose column "${colNamesOpt}" contains null/undefined at index ${i}`);
                newColNames[i] = String(val);
            }
        } else if (colNamesOpt != null) {
            newColNames = Array.from(colNamesOpt as Iterable<unknown>, String);
            if (newColNames.length !== height) {
                throw new DataFrameError(`columnNames length (${newColNames.length}) must match the height of the DataFrame (${height})`);
            }
        }

        const numDataCols = dataCols.length;
        const newCols: ColumnDict = {};
        const newSchema: DataFrameSchema = {};
        const cols = this._columns;

        if (includeHeader) {
            newCols[headerName] = coerceColumn(dataCols, newSchema[headerName] = DataTypeRegistry.Utf8, numDataCols);
        }

        for (let i = 0; i < height; i++) {
            const name = newColNames ? newColNames[i] : `column_${i}`;
            if (newCols[name] !== undefined) throw new DataFrameError(`Duplicate column name in transposed DataFrame: "${name}"`);
            const rawVals = new Array(numDataCols);
            for (let j = 0; j < numDataCols; j++) rawVals[j] = cols[dataCols[j]][i];
            const type = newSchema[name] = inferColumnType(rawVals);
            newCols[name] = coerceColumn(rawVals, type, numDataCols);
        }

        return DataFrame._createDirect(newCols, newSchema, numDataCols);
    }

    /**
     * Filters distinct unique rows matching target key columns.
     * @param {ColumnKeyArg<K>} [columns] Target column or array of column names to evaluate uniqueness.
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 2, 3], b: ["x", "y", "y", "z"] });
     * df.unique();
     *
     * @example
     * // 2. Deduplicate by a subset of columns:
     * const df = $df.dataFrame({ id: [1, 1, 2], tag: ["a", "b", "c"] });
     * df.unique("id");
     */
    unique<K extends keyof T & string>(columns?: ColumnKeyArg<K>): DataFrame<T> {
        const keys = columns !== undefined ? toValidArray(columns) : (Object.keys(this._columns) as K[]);
        return this.groupBy(keys).agg(exclude(keys).first());
    }

    /**
     * Unpivots a wide DataFrame into a long format structure.
     * @param {UnpivotOptions<T>} config Unpivot configuration options.
     * @example
     * const df = $df.dataFrame({ year: [2020, 2021], jan: [100, 120], feb: [150, 180] });
     * df.unpivot({ idVars: "year", valueVars: ["jan", "feb"], varName: "month", valueName: "revenue_amt" });
     *
     * @example
     * // 2. Melt all columns with empty idVars:
     * const df = $df.dataFrame({ a: [1, 2], b: [3, 4] });
     * df.unpivot({ idVars: [], valueVars: ["a", "b"] });
     */
    unpivot<U extends RowRecord = RowRecord>(config: UnpivotOptions<T>): DataFrame<U> {
        const { idVars, valueVars, varName = "variable", valueName = "value" } = config;
        const idVarsStr = toArrayOfType<string>(idVars, "string");
        const valueVarsStr = toArrayOfType<string>(valueVars, "string");
        const idVarsLen = idVarsStr.length;
        const valueVarsLen = valueVarsStr.length;

        for (const idKey of idVarsStr) {
            assertColumnExists(idKey, this._columns, "Unpivot id variable key");
        }
        for (const vKey of valueVarsStr) {
            assertColumnExists(vKey, this._columns, "Unpivot value variable key");
        }
        if (idVarsStr.includes(varName) || idVarsStr.includes(valueName)) {
            throw new InvalidArgumentError("Unpivot varName/valueName collides with idVars.");
        }

        const newHeight = this._height * valueVarsLen;

        const newColumns: Record<string, unknown[]> = {};
        for (let k = 0; k < idVarsLen; k++) {
            newColumns[idVarsStr[k]] = new Array(newHeight);
        }
        newColumns[varName] = new Array(newHeight);
        newColumns[valueName] = new Array(newHeight);

        let outIdx = 0;
        for (let i = 0; i < this._height; i++) {
            for (let j = 0; j < valueVarsLen; j++) {
                const vVar = valueVarsStr[j];

                for (let k = 0; k < idVarsLen; k++) {
                    const idKey = idVarsStr[k];
                    newColumns[idKey][outIdx] = this._columns[idKey][i];
                }

                newColumns[varName][outIdx] = vVar;
                newColumns[valueName][outIdx] = this._columns[vVar][i];
                outIdx++;
            }
        }

        const outSchema: DataFrameSchema = {};
        for (const key of idVarsStr) {
            outSchema[key] = this._schema[key];
        }
        outSchema[varName] = DataTypeRegistry.Utf8;
        outSchema[valueName] = inferColumnType(newColumns[valueName]);

        return DataFrame._createDirect<U>(newColumns as ColumnDict, outSchema, newHeight);
    }

    /**
     * Unstacks selected columns into multiple wide columns of size `step`.
     * Reshapes data from long to wide format without aggregation.
     *
     * @param columns Column name(s) or selector(s) to unstack.
     * @param options Unstack configuration options (`step`, `how`, `fillValues`).
     * @example
     * const df = $df.dataFrame({ a: [1, 2, 3] });
     * df.unstack("a", { step: 2, how: "horizontal" });
     */
    unstack<U extends RowRecord = RowRecord>(
        columns: IntoExprArg,
        options: UnstackOptions
    ): DataFrame<U> {
        if (!isValidNumber(options?.step) || options.step < 1) {
            throw new InvalidArgumentError("unstack() requires a positive integer 'step' >= 1");
        }
        if (options.how !== undefined && options.how !== "vertical" && options.how !== "horizontal") {
            throw new InvalidArgumentError("unstack() 'how' must be either 'vertical' or 'horizontal'");
        }

        const { how = "vertical", fillValues: fillValue = null } = options;
        const step = Math.trunc(options.step);

        if (this._height === 0) {
            return DataFrame._createDirect<U>({}, {}, 0);
        }

        const targetCols = this._resolveTargetColumns(columns, "unstack target column");
        if (targetCols.length === 0) {
            return DataFrame._createDirect<U>({}, {}, 0);
        }

        const origHeight = this._height;
        const newHeight = Math.ceil(origHeight / step);
        const newColumns: Record<string, unknown[]> = {};
        const newSchema: DataFrameSchema = {};

        const numTargets = targetCols.length;
        for (let t = 0; t < numTargets; t++) {
            const colName = targetCols[t];
            const src = this._columns[colName];
            const srcSchema = this._schema[colName];

            for (let s = 0; s < step; s++) {
                const subColName = `${colName}_${s}`;
                const arr = new Array(newHeight).fill(fillValue);

                if (how === "vertical") {
                    const start = s * newHeight;
                    const end = Math.min(start + newHeight, origHeight);
                    for (let i = start; i < end; i++) {
                        arr[i - start] = src[i];
                    }
                } else {
                    for (let r = 0, i = s; i < origHeight; r++, i += step) {
                        arr[r] = src[i];
                    }
                }

                newColumns[subColName] = arr;
                if (srcSchema) newSchema[subColName] = srcSchema;
            }
        }

        return DataFrame._createDirect<U>(newColumns, newSchema, newHeight);
    }

    /**
     * Gets width (total column count) of the DataFrame.
     * @example
     * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
     * df.width;
     */
    get width(): number {
        return Object.keys(this._columns).length;
    }

    /**
     * Adds new columns or updates existing ones using column expressions.
     * @param {SelectArg[]} args Expressions or field objects defining column calculations.
     * @example
     * const df = $df.dataFrame({ a: [1, 2] });
     * df.withColumns($df.col("a").mul(10).alias("a_x10"));
     * 
     * @example
     * // 2. Add multiple columns in a single evaluation:
     * const df = $df.dataFrame({ a: [1, 2, 3], b: [10, 20, 30] });
     * df.withColumns(
     *   $df.col("a").add(100).alias("a_plus"),
     *   $df.col("b").mul(2).alias("b_times_2")
     * );
     */
    withColumns<NewCols extends RowRecord = RowRecord>(
        ...args: SelectArg[]
    ): DataFrame<T & NewCols> {
        if (args.length === 0) return this as unknown as DataFrame<T & NewCols>;

        const exprs = DataFrame._normalizeArgs(args);
        const allKeys = Object.keys(this._columns);
        const expandedExprs = resolveColumnSelectors(exprs, allKeys, undefined, this._schema, this._columns);
        const numEntries = expandedExprs.length;
        if (numEntries === 0) return this as unknown as DataFrame<T & NewCols>;

        const overrides = new Map<string, IExpr>();
        for (let j = 0; j < numEntries; j++) {
            const expr = expandedExprs[j];
            const name = expr._outputName || expr._colName || ALL_COLUMNS_MARKER;
            overrides.set(name, expr);
        }

        const selectList: IExpr[] = [];
        const numKeys = allKeys.length;
        for (let i = 0; i < numKeys; i++) {
            const key = allKeys[i];
            selectList.push(overrides.get(key) || new ColumnExpr(key));
            overrides.delete(key);
        }

        for (const expr of overrides.values()) {
            selectList.push(expr);
        }

        return this.select(...selectList) as unknown as DataFrame<T & NewCols>;
    }

    /**
     * Appends an incremental index column.
     * @param {string} [name] Name of index column (default "index").
     * @param {number} [offset] Starting numeric index offset (default 0).
     * @example
     * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
     * df.withRowIndex("idx");
     */
    withRowIndex<K extends string = "index">(name: K = "index" as K, offset: number = 0): DataFrame<T & Record<K, number>> {
        const expr = seqRange(offset, {
            mode: "independent",
            dtype: DataTypeRegistry.UInt32,
            step: 1
        });

        const df = this.insertColumn<K, Record<K, number>>(0, name, expr);
        df._schema[name] = DataTypeRegistry.UInt32;
        return df;
    }

    /**
     * Writes DataFrame to CSV format string or file/stream target.
     * @note [Environment]: When `file` is provided as a string file path, execution requires a Node.js-compatible
     * environment with `fs` access. In browser environments, omit `file` to receive a string or supply a custom writable stream object.
     * @param {WriteFileTargetArg} [file] Target file path or writable stream target (optional).
     * @param {WriteCSVOptions} [options] CSV formatting options.
     * @example
     * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
     * df.writeCsv();
     */
    writeCsv(
        file?: WriteFileTargetArg,
        options: WriteCSVOptions = {}
    ): string {
        if (!file) {
            return stringifyCSV(this._columns, this._height, options);
        }

        if (isObj(file) && typeof (file as WritableStreamTarget).write === "function") {
            stringifyCSV(this._columns, this._height, {
                ...options,
                onRow: (str) => (file as WritableStreamTarget).write(str)
            });
            return "";
        }

        if (typeof file !== "string") {
            throw new InvalidArgumentError("Invalid file argument: expected path string or writable stream");
        }

        if (typeof require !== "function") {
            throw new IOStreamError("File writing is not supported (missing require('fs')).");
        }

        const req = require;
        const fs = req("fs");
        const fd = fs.openSync(file, "w");
        try {
            stringifyCSV(this._columns, this._height, {
                ...options,
                onRow: (str) => fs.writeSync(fd, str, null, "utf8")
            });
        } finally {
            fs.closeSync(fd);
        }

        return "";
    }

    /**
     * Writes DataFrame rows to JSON format string or file/stream target.
     * @note [Environment]: When `file` is provided as a string file path, execution requires a Node.js-compatible
     * environment with `fs` access. In browser environments, omit `file` to receive a string or supply a custom writable stream object.
     * @param {WriteFileTargetArg} [file] Target file path or writable stream target (optional).
     * @param {WriteJSONOptions} [options] JSON formatting and replacer options.
     * @example
     * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
     * df.writeJson();
     */
    writeJson(
        file?: WriteFileTargetArg,
        { format = "json", replacerOptions }: WriteJSONOptions = {}
    ): string {
        if (format !== "json" && format !== "ndjson") {
            throw new InvalidArgumentError(`Unsupported JSON format: "${format}"`);
        }

        const safeReplacer = replacerOptions?.replacer === null
            ? undefined
            : createSafeJsonReplacer(replacerOptions);

        let jsonStr: string;
        if (format === "ndjson") {
            const dicts = this.toDicts();
            const len = dicts.length;
            const lines = new Array(len);
            for (let i = 0; i < len; i++) {
                lines[i] = JSON.stringify(dicts[i], safeReplacer as (key: string, value: unknown) => unknown);
            }
            jsonStr = lines.join(NEWLINE);
        } else {
            jsonStr = JSON.stringify(this.toDicts(), safeReplacer as (key: string, value: unknown) => unknown);
        }

        writeStringToFileOrStream(file, jsonStr);
        return jsonStr;
    }
}
