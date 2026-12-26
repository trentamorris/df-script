import { DataFrame } from "./dataframe"
import { inferColumnType, coerceColumn, gatherColumnByIndices, resolveExprOutputType } from "./utils"
import type { GroupMap, GroupedAggDelegatedOps, SelectArg } from "./types"
import { resolveColumnSelectors, ALL_COLUMNS_MARKER, ColumnExpr } from "../columnExpressions"
import { DataTypeRegistry } from "../datatypes"
import type { ColumnDict, RowRecord, DataFrameSchema } from "../types"

/**
 * Grouped DataFrame interface including delegated aggregation shorthand methods.
 */
export interface GroupedData<T extends RowRecord = RowRecord, K extends keyof T = keyof T> extends GroupedAggDelegatedOps<T> { }

/**
 * Represents a DataFrame grouped by key columns, supporting aggregation operations.
 * @namespace GroupedData
 * @syntax df.groupBy(...).{symbol}(...)
 */
export class GroupedData<T extends RowRecord = RowRecord, K extends keyof T = keyof T> {
    private _keys: K[]
    private _allKeys: (keyof T)[]
    private _parentColumns: ColumnDict
    private _parentHeight: number
    private _parentSchema: DataFrameSchema
    private _synthesizedColumns?: Record<string, unknown[]>
    private _groupIndicesList: number[][]
    private _firstIndices: number[]

    constructor(
        groups: GroupMap,
        keys: K[],
        allKeys: (keyof T)[],
        parentColumns: ColumnDict,
        parentHeight: number,
        parentSchema: DataFrameSchema,
        synthesizedColumns?: Record<string, unknown[]>
    ) {
        this._keys = keys
        this._allKeys = allKeys
        this._parentColumns = parentColumns
        this._parentHeight = parentHeight
        this._parentSchema = parentSchema
        this._synthesizedColumns = synthesizedColumns

        const numGroups = groups.size;
        const groupList = new Array<number[]>(numGroups);
        const firstIdxs = new Array<number>(numGroups);
        let g = 0;
        for (const indices of groups.values()) {
            groupList[g] = indices;
            firstIdxs[g++] = indices[0];
        }
        this._groupIndicesList = groupList;
        this._firstIndices = firstIdxs;
    }

    private _materializeKeyColumns(keys: string[]): { newColumns: ColumnDict; outSchema: DataFrameSchema; groupCount: number } {
        const keysCount = keys.length;
        const newColumns: ColumnDict = {};
        const outSchema: DataFrameSchema = {};

        for (let i = 0; i < keysCount; i++) {
            const k = keys[i];
            outSchema[k] = this._parentSchema[k];
            const synth = this._synthesizedColumns?.[k];
            newColumns[k] = synth ? synth : gatherColumnByIndices(this._parentColumns[k], this._firstIndices);
        }

        return { newColumns, outSchema, groupCount: this._firstIndices.length };
    }

    /**
     * Aggregates grouped partitions using aggregation column expressions.
     * @param exprs One or more aggregation column expressions.
     * @example
     * const df = $df.dataFrame({ group: ["A", "A", "B"], val: [10, 20, 30] });
     * df.groupBy("group").agg($df.col("val").sum().alias("sum_val"));
     *
     * @example
     * const df = $df.dataFrame({ group: ["A", "A", "B"], val: [10, 20, 30] });
     * df.groupBy("group").agg($df.all().sum());
     *
     * @example
     * const df = $df.dataFrame({ group: ["A", "A", "B"], val: [10, 20, 30] });
     * df.groupBy("group").agg(
     *   $df.col("val").sum().alias("total"),
     *   $df.col("val").mean().alias("avg"),
     *   $df.col("val").count().alias("n")
     * );
     */
    agg<U extends RowRecord = RowRecord>(...exprs: SelectArg[]): DataFrame<U> {
        const keys = this._keys as unknown as string[];
        const allKeys = this._allKeys as unknown as string[];
        const normalizedExprs = DataFrame._normalizeArgs(exprs);
        const expandedExprs = resolveColumnSelectors(normalizedExprs, allKeys, keys, this._parentSchema, this._parentColumns);

        const { newColumns, outSchema, groupCount } = this._materializeKeyColumns(keys);
        const groupIndicesList = this._groupIndicesList;
        const numGroups = groupIndicesList.length;

        for (let i = 0, len = expandedExprs.length; i < len; i++) {
            const e = expandedExprs[i];
            const targetKey = e._outputName || e._colName || ALL_COLUMNS_MARKER;

            let evaluated: ColumnDict[string];
            const isKeyExpr = !e._aggFn && (e._isLiteral || (e._colName != null && (e._colName in newColumns) && !e._ops?.length));
            if (isKeyExpr) {
                evaluated = e._evaluate(newColumns, numGroups);
            } else {
                const pre = e._evaluatePre(e._groupingOpsIndex, this._parentColumns, this._parentHeight);
                const grouped = new Array(numGroups);
                for (let g = 0; g < numGroups; g++) {
                    const indices = groupIndicesList[g];
                    const slice = gatherColumnByIndices(pre, indices) as unknown[];
                    if (e._aggFn) {
                        grouped[g] = e._aggFn(slice);
                    } else if (e._evaluateWindow) {
                        const winLen = slice.length;
                        const winOut = new Array(winLen);
                        for (let k = 0; k < winLen; k++) winOut[k] = e._evaluateWindow(slice, indices, k);
                        grouped[g] = winOut;
                    } else {
                        grouped[g] = slice;
                    }
                }
                evaluated = e._aggFn ? e._evaluatePost(e._groupingOpsIndex, grouped, newColumns) : grouped;
            }

            const type = (e._aggFn || isKeyExpr ? resolveExprOutputType(e, this._parentSchema, evaluated) : undefined)
                || inferColumnType(evaluated)
                || this._parentSchema[targetKey]
                || DataTypeRegistry.Utf8;

            outSchema[targetKey] = type;
            newColumns[targetKey] = coerceColumn(evaluated, type, groupCount);
        }

        return DataFrame._createDirect<U>(newColumns as ColumnDict, outSchema, groupCount);
    }

    /**
     * Converts group keys back into a single distinct DataFrame without aggregations.
     * @example
     * const df = $df.dataFrame({ group: ["A", "A", "B"] });
     * df.groupBy("group").toDataframe();
     */
    toDataframe<U extends RowRecord = RowRecord>(): DataFrame<U> {
        const { newColumns, outSchema, groupCount } = this._materializeKeyColumns(this._keys as unknown as string[]);
        return DataFrame._createDirect<U>(newColumns as ColumnDict, outSchema, groupCount);
    }
}

const GROUPED_AGG_METHODS: Record<keyof GroupedAggDelegatedOps, 1> = {
    all: 1,
    count: 1,
    first: 1,
    kurtosis: 1,
    last: 1,
    max: 1,
    mean: 1,
    median: 1,
    min: 1,
    nUnique: 1,
    skew: 1,
    std: 1,
    sum: 1,
    variance: 1,
};

for (const method in GROUPED_AGG_METHODS) {
    (GroupedData.prototype as unknown as Record<string, unknown>)[method] = function (this: GroupedData, ...args: unknown[]) {
        const allExpr = new ColumnExpr(ALL_COLUMNS_MARKER) as unknown as Record<string, (...args: unknown[]) => SelectArg>;
        return this.agg(allExpr[method](...args));
    };
}
