import type { ColumnExprInternal, DatetimeTimeUnit } from "../types";
import { DataType, DatetimeType, DurationType, ArrayType, StructType, Float64Type, Float32Type, DecimalType } from "../datatypes/dataTypes";
import { isExpr } from "../columnExpressions/exprBase";
import { isValidBigInt, isValidBinary, isArrayOfType, unboxPrimitiveObj, typedArrayTagGetter } from "../utils";
/** @internalfile */
import type { IExpr, ColumnData, ColumnDict, ColumnOrExprArg, DataFrameSchema, RowRecord } from "../types"
import type { GroupMap, JoinOptions, JoinAsofOptions, JoinWhereOptions, WritableStreamTarget, WriteFileTargetArg } from "./types"
import { DataFrame } from "./dataframe"
import { DataTypeRegistry, type RegisteredDataType } from "../datatypes"
import { KEY_SEPARATOR, UNMATCHED_ROW_INDEX } from "../constants"
import { isObj, isTypedArray, toCanonicalString, isArrayOrTypedArray, isValidDateObj, computeCartesianProduct, toValidNumber, isValidNumber, isValidInt, binarySearch, toArrayOfType } from "../utils"
import { assertColumnExists, IOStreamError, InvalidArgumentError } from "../exceptions"

export function partitionByColumns(
    columns: ColumnDict,
    height: number,
    partitionKeys: ColumnOrExprArg[]
): GroupMap {
    const pKeysLen = partitionKeys.length;
    const evalCols: ColumnDict = {};
    const evalKeys = new Array<string>(pKeysLen);

    for (let i = 0; i < pKeysLen; i++) {
        const pKey = partitionKeys[i];
        if (typeof pKey === "string") {
            assertColumnExists(pKey, columns, "Partition key", " in the DataFrame.");
            evalCols[pKey] = columns[pKey];
            evalKeys[i] = pKey;
        } else {
            const keyName = `__part_${i}`;
            evalCols[keyName] = pKey._evaluate(columns, height);
            evalKeys[i] = keyName;
        }
    }

    return buildGroupMap(evalCols, evalKeys, height);
}

export function resolveWindowExpr(expr: IExpr, columns: ColumnDict, height: number): ColumnData {
    const results = new Array(height);
    if (height === 0) return results;

    const partitionKeys = expr._partitionBy || [];
    const partitionGroups = partitionByColumns(columns, height, partitionKeys);


    const prePartitionArray = expr._evaluatePre(expr._partitionOpsIndex, columns, height);

    for (const indices of partitionGroups.values()) {
        const groupLen = indices.length;
        const groupPreValues = new Array(groupLen);
        for (let k = 0; k < groupLen; k++) {
            groupPreValues[k] = prePartitionArray[indices[k]];
        }

        const aggVal = expr._aggFn ? expr._aggFn(groupPreValues) : null;
        for (let k = 0; k < groupLen; k++) {
            const idx = indices[k];
            if (expr._evaluateWindow) {
                results[idx] = expr._evaluateWindow(groupPreValues, indices, k);
            } else if (expr._aggFn) {
                results[idx] = aggVal;
            } else {
                results[idx] = prePartitionArray[idx];
            }
        }
    }

    return expr._evaluatePost(expr._partitionOpsIndex, results, columns);
}

export function rowsToColumns(rows: RowRecord[]): { columns: ColumnDict; height: number } {
    if (!Array.isArray(rows) || rows.length === 0) {
        return { columns: {}, height: 0 };
    }
    const height = rows.length;
    const columns: Record<string, unknown[]> = {};

    for (let r = 0; r < height; r++) {
        const row = rows[r];
        if (!isObj(row)) continue;

        const rowKeys = Object.keys(row);
        const numKeys = rowKeys.length;
        for (let i = 0; i < numKeys; i++) {
            const k = rowKeys[i];
            let col = columns[k];
            if (col === undefined) {
                col = columns[k] = new Array(height).fill(null);
            }
            const val = row[k];
            col[r] = val === undefined ? null : val;
        }
    }

    return { columns, height };
}

export function getRowFromColumns<T extends RowRecord = RowRecord>(columns: ColumnDict, idx: number, keys: string[]): T {
    const row: RowRecord = {};
    for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        const val = columns[k][idx];
        row[k] = val === undefined ? null : val;
    }
    return row as T;
}
export function columnsToRows<T extends RowRecord = RowRecord>(columns: ColumnDict, height: number): T[] {
    const keys = Object.keys(columns);
    const rows = new Array(height);
    for (let r = 0; r < height; r++) {
        rows[r] = getRowFromColumns(columns, r, keys);
    }
    return rows as T[];
}

export function inferColumnType(col: ColumnData): RegisteredDataType {
    if (col.length === 0) return DataTypeRegistry.Utf8;
    let isBoolean = true;
    let isInteger = true;
    let fitsInInt32 = true;
    let isNumeric = true;
    let isBigInt = true;
    let isDate = true;
    let isArrayVal = true;
    let isBinary = true;
    let isObject = true;
    let hasDateObj = false;
    let hasNonNull = false;
    const allArrayElements: unknown[] = [];

    for (let i = 0; i < col.length; i++) {
        const val = col[i];
        if (val == null) continue;
        hasNonNull = true;

        if (!(val instanceof Uint8Array)) {
            isBinary = false;
        }

        if (val instanceof Uint8Array || !isArrayOrTypedArray(val)) {
            isArrayVal = false;
        } else if (isArrayVal) {
            const valArr = val as unknown[];
            const subLen = valArr.length;
            for (let j = 0; j < subLen; j++) {
                allArrayElements.push(valArr[j]);
            }
        }
        if (isValidDateObj(val)) hasDateObj = true;
        if (typeof val !== "boolean") isBoolean = false;
        if (typeof val !== "bigint") isBigInt = false;
        if (typeof val !== "number") {
            isNumeric = false;
            isInteger = false;
        } else {
            if (!Number.isInteger(val)) isInteger = false;
            if (fitsInInt32 && !isValidInt(val, { range: "Int32" })) fitsInInt32 = false;
        }
        if (!isValidDateObj(val) && (typeof val !== "string" || isNaN(Date.parse(val)))) {
            isDate = false;
        }
        if (!isObj(val) || val instanceof Uint8Array) {
            isObject = false;
        }
    }

    if (!hasNonNull) return DataTypeRegistry.Null;
    if (isBinary) return DataTypeRegistry.Binary;
    if (isArrayVal) {
        const innerType = inferColumnType(allArrayElements);
        return DataTypeRegistry.Array(innerType);
    }
    if (isBoolean) return DataTypeRegistry.Boolean;
    if (isBigInt) return DataTypeRegistry.Int64;
    if (isNumeric && !isInteger) return DataTypeRegistry.Float64;
    if (isNumeric && isInteger) {
        return fitsInInt32 ? DataTypeRegistry.Int32 : DataTypeRegistry.Float64;
    }
    if (isDate && hasDateObj) return DataTypeRegistry.Datetime;
    if (isObject) return DataTypeRegistry.Object;
    return DataTypeRegistry.Utf8;
}

export function gatherColumnByIndices(
    col: ColumnData,
    indices: (number | null)[],
    unmatchedSentinel: number = UNMATCHED_ROW_INDEX
): ColumnData {
    const len = indices.length;
    const out = new Array(len);

    for (let r = 0; r < len; r++) {
        const idx = indices[r];
        out[r] = idx !== null && idx !== unmatchedSentinel ? col[idx] : null;
    }
    return out;
}

export function gatherColumnsByIndices(
    columns: ColumnDict,
    indices: (number | null)[],
    unmatchedSentinel: number = UNMATCHED_ROW_INDEX
): ColumnDict {
    const keys = Object.keys(columns);
    const numKeys = keys.length;
    const res: ColumnDict = {};
    for (let j = 0; j < numKeys; j++) {
        const k = keys[j];
        res[k] = gatherColumnByIndices(columns[k], indices, unmatchedSentinel);
    }
    return res;
}

export function buildGroupMap(columns: ColumnDict, keys: string[], height: number): GroupMap {
    const groups = new Map<string, number[]>();
    for (let i = 0; i < height; i++) {
        const hash = computeRowHash(columns, keys, i);
        let group = groups.get(hash);
        if (group === undefined) {
            groups.set(hash, group = []);
        }
        group.push(i);
    }
    return groups;
}

/**
 * Computes a hash string for a row at the given index, using one or more column keys.
 * Includes a single-key fast path to avoid array allocation and join overhead.
 */
export function computeRowHash(columns: ColumnDict, keys: string[], rowIndex: number): string {
    const len = keys.length;
    if (len === 1) {
        return toCanonicalString(columns[keys[0]][rowIndex]);
    }
    const vals = new Array(len);
    for (let i = 0; i < len; i++) {
        vals[i] = toCanonicalString(columns[keys[i]][rowIndex]);
    }
    return vals.join(KEY_SEPARATOR);
}

export function coerceColumn(col: ColumnData, type: RegisteredDataType, height: number): ColumnData {
    const newCol = (type.allocate ? type.allocate(height) : new Array(height)) as unknown[];

    if (!isTypedArray(newCol)) {
        for (let i = 0; i < height; i++) {
            newCol[i] = type.coerce(col[i]);
        }
        return newCol;
    }

    for (let i = 0; i < height; i++) {
        const coerced = type.coerce(col[i]);
        if (coerced !== null && coerced !== undefined) {
            (newCol as unknown[])[i] = coerced;
            continue;
        }

        const fallback = new Array(height);
        for (let j = 0; j < i; j++) fallback[j] = newCol[j];
        fallback[i] = null;
        for (let j = i + 1; j < height; j++) fallback[j] = type.coerce(col[j]);
        return fallback;
    }

    return newCol;
}

export function writeStringToFileOrStream(
    file: WriteFileTargetArg | undefined,
    content: string
): void {
    if (!file) return;

    if (typeof file === "string") {
        if (typeof require !== "function") {
            throw new IOStreamError("File writing is not supported in this environment (missing require('fs')).");
        }
        const fs = require("fs");
        fs.writeFileSync(file, content, "utf8");
        return;
    }

    if (isObj(file) && typeof (file as WritableStreamTarget).write === "function") {
        (file as WritableStreamTarget).write(content);
        return;
    }

    throw new InvalidArgumentError("Invalid file argument. Expected a file path string or a writable stream/object with a write method.");
}

function _alignEmptySideIndices(
    how: string,
    leftHeight: number,
    rightHeight: number
): { leftIndices: number[]; rightIndices: (number | null)[] } | null {
    if (leftHeight > 0 && rightHeight > 0) return null;

    const keepLeft = (how === "left" || how === "anti" || how === "outer") && leftHeight > 0;
    const keepRight = (how === "right" || how === "outer") && rightHeight > 0;
    if (!keepLeft && !keepRight) return { leftIndices: [], rightIndices: [] };

    const len = keepLeft ? leftHeight : rightHeight;
    const leftIndices: number[] = new Array(len);
    const rightIndices: (number | null)[] = new Array(len);

    for (let i = 0; i < len; i++) {
        leftIndices[i] = keepLeft ? i : UNMATCHED_ROW_INDEX;
        rightIndices[i] = keepLeft ? null : i;
    }
    return { leftIndices, rightIndices };
}

function _appendUnmatchedRightRows(
    leftIndices: number[],
    rightIndices: (number | null)[],
    matchedRightIndices: Uint8Array,
    rightHeight: number
): void {
    for (let j = 0; j < rightHeight; j++) {
        if (matchedRightIndices[j] === 1) continue;
        leftIndices.push(UNMATCHED_ROW_INDEX);
        rightIndices.push(j);
    }
}

/**
 * Generic key-alignment engine computing positional row index mappings (leftIndex <-> rightIndex)
 * between two columnar datasets based on key hashing.
 * Reusable for Joins, Set Operations (Intersect/Difference), Upserts, and Alignments.
 */
export function alignKeyIndices(
    leftCols: ColumnDict,
    rightCols: ColumnDict,
    leftHeight: number,
    rightHeight: number,
    leftKeys: string[],
    rightKeys: string[],
    options: Partial<JoinOptions> = {}
): { leftIndices: number[]; rightIndices: (number | null)[] } {
    const { how = "inner", joinNulls = false, maintainOrder } = options;

    if (how === "cross") {
        return computeCartesianProduct(leftHeight, rightHeight);
    }

    const emptyFastPath = _alignEmptySideIndices(how, leftHeight, rightHeight);
    if (emptyFastPath) return emptyFastPath;

    const numLeftKeys = leftKeys.length;
    const numRightKeys = rightKeys.length;

    const getRowHashAt = (cols: ColumnDict, keys: string[], numKeys: number, idx: number): string | null => {
        if (!joinNulls) {
            for (let i = 0; i < numKeys; i++) {
                if (cols[keys[i]][idx] == null) return null;
            }
        }
        return computeRowHash(cols, keys, idx);
    };

    // 3. Build hash table for right DataFrame
    const rightHash = new Map<string, number[]>();
    for (let i = 0; i < rightHeight; i++) {
        const hash = getRowHashAt(rightCols, rightKeys, numRightKeys, i);
        if (hash === null) continue;
        let list = rightHash.get(hash);
        if (list === undefined) {
            list = [];
            rightHash.set(hash, list);
        }
        list.push(i);
    }

    const leftIndices: number[] = [];
    const rightIndices: (number | null)[] = [];

    // 4. Semi & Anti joins: left row indices only
    if (how === "semi" || how === "anti") {
        const isSemi = how === "semi";
        for (let i = 0; i < leftHeight; i++) {
            const hash = getRowHashAt(leftCols, leftKeys, numLeftKeys, i);
            const matches = hash === null ? undefined : rightHash.get(hash);
            const hasMatch = matches !== undefined && matches.length > 0;

            if (isSemi === hasMatch) {
                leftIndices.push(i);
                rightIndices.push(null);
            }
        }
        return { leftIndices, rightIndices };
    }

    // 5. Inner, Left, Right, and Outer index alignment
    const trackRight = how === "outer" || how === "right";
    const matchedRightIndices = trackRight ? new Uint8Array(rightHeight) : null;
    const keepUnmatchedLeft = how === "left" || how === "outer";

    for (let i = 0; i < leftHeight; i++) {
        const hash = getRowHashAt(leftCols, leftKeys, numLeftKeys, i);
        const matches = hash === null ? undefined : rightHash.get(hash);

        if (matches === undefined) {
            if (keepUnmatchedLeft) {
                leftIndices.push(i);
                rightIndices.push(null);
            }
            continue;
        }

        const matchCount = matches.length;
        for (let m = 0; m < matchCount; m++) {
            const rIdx = matches[m];
            if (trackRight) matchedRightIndices![rIdx] = 1;
            leftIndices.push(i);
            rightIndices.push(rIdx);
        }
    }

    // 6. Append unmatched right rows for Right & Outer joins
    if (trackRight) {
        _appendUnmatchedRightRows(leftIndices, rightIndices, matchedRightIndices!, rightHeight);
    }

    // 7. Order preservation: "left" and "none" naturally maintain left-table order
    const orderStrategy = maintainOrder || "none";
    if (orderStrategy === "none" || orderStrategy === "left") {
        return { leftIndices, rightIndices };
    }

    const len = leftIndices.length;
    const perm = new Int32Array(len);
    for (let idx = 0; idx < len; idx++) perm[idx] = idx;

    const getL = (i: number) => leftIndices[i] === UNMATCHED_ROW_INDEX ? Number.MAX_SAFE_INTEGER : leftIndices[i];
    const getR = (i: number) => rightIndices[i] ?? Number.MAX_SAFE_INTEGER;

    perm.sort((a, b) => {
        const diffR = getR(a) - getR(b);
        const diffL = getL(a) - getL(b);
        if (orderStrategy === "right") return diffR || (a - b);
        if (orderStrategy === "left_right") return diffL || diffR || (a - b);
        return diffR || diffL || (a - b);
    });

    const sortedLeft = new Array(len);
    const sortedRight = new Array(len);
    for (let idx = 0; idx < len; idx++) {
        const p = perm[idx];
        sortedLeft[idx] = leftIndices[p];
        sortedRight[idx] = rightIndices[p];
    }
    return { leftIndices: sortedLeft, rightIndices: sortedRight };
}

export function alignAsofIndices(
    leftCols: ColumnDict,
    rightCols: ColumnDict,
    leftHeight: number,
    rightHeight: number,
    leftOnKey: string,
    rightOnKey: string,
    leftByKeys: string[],
    rightByKeys: string[],
    options: JoinAsofOptions = {} as JoinAsofOptions
): { leftIndices: number[]; rightIndices: (number | null)[] } {
    const emptyFastPath = _alignEmptySideIndices("left", leftHeight, rightHeight);
    if (emptyFastPath) return emptyFastPath;

    assertColumnExists(leftOnKey, leftCols, "Join on key", " in the left DataFrame.");
    assertColumnExists(rightOnKey, rightCols, "Join on key", " in the right DataFrame.");

    const strategy = options.strategy ?? "backward";
    const allowExactMatches = options.allowExactMatches ?? true;
    const checkSorted = options.checkSorted ?? true;

    const leftNumCol = toArrayOfType(leftCols[leftOnKey], Float64Array, {
        coerce: (v) => toValidNumber(v) ?? NaN
    }) as unknown as Float64Array;
    const rightNumCol = toArrayOfType(rightCols[rightOnKey], Float64Array, {
        coerce: (v) => toValidNumber(v) ?? NaN
    }) as unknown as Float64Array;

    if (checkSorted) {
        const assertSorted = (col: Float64Array, height: number, colName: string, side: string) => {
            for (let i = 1; i < height; i++) {
                const prev = col[i - 1];
                const curr = col[i];
                if (isValidNumber(prev) && isValidNumber(curr) && curr < prev) {
                    throw new InvalidArgumentError(`${side} DataFrame key column "${colName}" is not sorted in ascending order at row ${i}.`);
                }
            }
        };
        assertSorted(leftNumCol, leftHeight, leftOnKey, "left");
        assertSorted(rightNumCol, rightHeight, rightOnKey, "right");
    }

    const hasBy = leftByKeys.length > 0;
    const rightByMap = hasBy ? buildGroupMap(rightCols, rightByKeys, rightHeight) : null;

    const allRightCandidates: number[] = new Array(rightHeight);
    if (!hasBy) {
        for (let c = 0; c < rightHeight; c++) allRightCandidates[c] = c;
    }

    const leftIndices: number[] = new Array(leftHeight);
    const rightIndices: (number | null)[] = new Array(leftHeight);

    const getVal = (_: number, c: number) => rightNumCol[c];

    const matchCandidate = (leftVal: number, candidates: number[]): number | null => {
        const len = candidates.length;
        if (len === 0) return null;

        if (strategy === "backward") {
            const pos = binarySearch(candidates, leftVal, { side: allowExactMatches ? "right" : "left", getValue: getVal }) - 1;
            return pos >= 0 ? candidates[pos] : null;
        }
        if (strategy === "forward") {
            const pos = binarySearch(candidates, leftVal, { side: allowExactMatches ? "left" : "right", getValue: getVal });
            return pos < len ? candidates[pos] : null;
        }

        const pos = binarySearch(candidates, leftVal, { side: "right", getValue: getVal });
        let bIdx = pos - 1, fIdx = pos;
        if (!allowExactMatches) {
            if (bIdx >= 0 && rightNumCol[candidates[bIdx]] === leftVal) bIdx--;
            if (fIdx < len && rightNumCol[candidates[fIdx]] === leftVal) fIdx++;
        }
        if (bIdx < 0) return fIdx < len ? candidates[fIdx] : null;
        if (fIdx >= len) return bIdx >= 0 ? candidates[bIdx] : null;
        const bVal = rightNumCol[candidates[bIdx]];
        const fVal = rightNumCol[candidates[fIdx]];
        return Math.abs(leftVal - bVal) <= Math.abs(leftVal - fVal) ? candidates[bIdx] : candidates[fIdx];
    };

    const tol = options.tolerance !== undefined ? toValidNumber(options.tolerance) : null;

    for (let i = 0; i < leftHeight; i++) {
        leftIndices[i] = i;
        const leftVal = leftNumCol[i];

        if (!isValidNumber(leftVal)) {
            rightIndices[i] = null;
            continue;
        }

        const candidates = hasBy
            ? (rightByMap!.get(computeRowHash(leftCols, leftByKeys, i)) || [])
            : allRightCandidates;

        if (candidates.length === 0) {
            rightIndices[i] = null;
            continue;
        }

        let matchedRIdx = matchCandidate(leftVal, candidates);

        if (matchedRIdx !== null && tol !== null) {
            const rVal = rightNumCol[matchedRIdx];
            if (!isValidNumber(tol) || !isValidNumber(rVal) || Math.abs(leftVal - rVal) > tol) {
                matchedRIdx = null;
            }
        }

        rightIndices[i] = matchedRIdx;
    }

    return { leftIndices, rightIndices };
}

export function alignWhereIndices(
    leftCols: ColumnDict,
    rightCols: ColumnDict,
    leftHeight: number,
    rightHeight: number,
    predicates: IExpr[],
    options: JoinWhereOptions = {}
): { leftIndices: number[]; rightIndices: (number | null)[] } {
    const how = options.how ?? "inner";

    const emptyFastPath = _alignEmptySideIndices(how, leftHeight, rightHeight);
    if (emptyFastPath) return emptyFastPath;

    const [leftSuffix = "", rightSuffix = "_right"] = options.suffixes ?? ["", "_right"];
    const leftIndices: number[] = [];
    const rightIndices: (number | null)[] = [];

    const numPreds = predicates.length;
    const trackRight = how === "right";
    const matchedRightIndices = trackRight ? new Uint8Array(rightHeight) : null;

    const evalCols: ColumnDict = {};
    const initTargetKeys = (sourceCols: ColumnDict, checkCols: ColumnDict, suffix: string): string[] => {
        const keys = Object.keys(sourceCols);
        const len = keys.length;
        const targetKeys: string[] = new Array(len);
        for (let k = 0; k < len; k++) {
            const key = keys[k];
            const targetKey = (key in checkCols && suffix !== "") ? `${key}${suffix}` : key;
            targetKeys[k] = targetKey;
            evalCols[targetKey] = new Array(1);
        }
        return targetKeys;
    };

    const leftTargetKeys = initTargetKeys(leftCols, rightCols, leftSuffix);
    const rightTargetKeys = initTargetKeys(rightCols, leftCols, rightSuffix);
    const leftKeys = Object.keys(leftCols);
    const rightKeys = Object.keys(rightCols);
    const leftKeysLen = leftKeys.length;
    const rightKeysLen = rightKeys.length;

    const bindSideBuffers = (sourceCols: ColumnDict, keys: string[], targetKeys: string[]) => {
        const len = keys.length;
        const targetBuffers = new Array(len);
        const sourceColList = new Array(len);
        for (let k = 0; k < len; k++) {
            targetBuffers[k] = evalCols[targetKeys[k]];
            sourceColList[k] = sourceCols[keys[k]];
        }
        return { targetBuffers, sourceCols: sourceColList };
    };

    const { targetBuffers: leftTargetBuffers, sourceCols: leftSourceCols } = bindSideBuffers(leftCols, leftKeys, leftTargetKeys);
    const { targetBuffers: rightTargetBuffers, sourceCols: rightSourceCols } = bindSideBuffers(rightCols, rightKeys, rightTargetKeys);

    for (let i = 0; i < leftHeight; i++) {
        let leftMatched = false;

        for (let k = 0; k < leftKeysLen; k++) {
            leftTargetBuffers[k][0] = leftSourceCols[k][i];
        }

        rightLoop: for (let j = 0; j < rightHeight; j++) {
            for (let k = 0; k < rightKeysLen; k++) {
                rightTargetBuffers[k][0] = rightSourceCols[k][j];
            }

            for (let p = 0; p < numPreds; p++) {
                const evalRes = predicates[p]._evaluate(evalCols, 1);
                if (evalRes[0] !== true) continue rightLoop;
            }

            leftMatched = true;
            leftIndices.push(i);
            rightIndices.push(j);
            if (trackRight) matchedRightIndices![j] = 1;
        }

        if (!leftMatched && how === "left") {
            leftIndices.push(i);
            rightIndices.push(null);
        }
    }

    if (trackRight) {
        _appendUnmatchedRightRows(leftIndices, rightIndices, matchedRightIndices!, rightHeight);
    }

    return { leftIndices, rightIndices };
}

export function materializeJoinedDataFrame<R extends RowRecord = RowRecord>(
    leftCols: ColumnDict,
    rightCols: ColumnDict,
    leftSchema: DataFrameSchema,
    rightSchema: DataFrameSchema,
    leftIndices: number[],
    rightIndices: (number | null)[],
    leftKeysStr: string[],
    rightKeysStr: string[],
    options: {
        suffixes?: [string, string];
        coalesce?: boolean;
        how?: string;
    } = {}
): DataFrame<R> {
    const [leftSuffix = "", rightSuffix = "_right"] = options.suffixes || [];
    const shouldCoalesce = options.coalesce ?? true;
    const how = options.how || "inner";

    const outHeight = leftIndices.length;
    const newColumns: ColumnDict = {};
    const outSchema: DataFrameSchema = {};
    const leftKeysSet = new Set(leftKeysStr);
    const rightKeysSet = new Set(rightKeysStr);

    const allocatedNames = new Set<string>();
    const leftColKeys = Object.keys(leftCols);
    const rightColKeys = Object.keys(rightCols);

    const leftToRightKeyMap = new Map<string, string>();
    for (let i = 0; i < leftKeysStr.length; i++) {
        if (!leftToRightKeyMap.has(leftKeysStr[i])) {
            leftToRightKeyMap.set(leftKeysStr[i], rightKeysStr[i]);
        }
    }

    const resolveUniqueColumnName = (colName: string, suffix: string): string => {
        const effectiveSuffix = suffix || "_left";
        let candidate = `${colName}${effectiveSuffix}`;
        let counter = 1;
        while (allocatedNames.has(candidate)) {
            candidate = `${colName}${effectiveSuffix}_${counter++}`;
        }
        allocatedNames.add(candidate);
        return candidate;
    };

    for (let i = 0; i < leftColKeys.length; i++) {
        const k = leftColKeys[i];
        if (!(k in rightCols) || leftKeysSet.has(k) || rightKeysSet.has(k)) {
            allocatedNames.add(k);
        }
    }

    for (let i = 0; i < leftColKeys.length; i++) {
        const k = leftColKeys[i];
        const isLeftJoinKey = leftKeysSet.has(k);
        let targetName: string;
        if (k in rightCols && !isLeftJoinKey && !rightKeysSet.has(k)) {
            if (leftSuffix !== "") {
                allocatedNames.add(k);
                targetName = resolveUniqueColumnName(k, leftSuffix);
            } else if (!allocatedNames.has(k)) {
                targetName = k;
                allocatedNames.add(k);
            } else {
                targetName = resolveUniqueColumnName(k, leftSuffix);
            }
        } else {
            targetName = k;
        }

        const leftCol = leftCols[k];
        const rightK = isLeftJoinKey ? leftToRightKeyMap.get(k) : null;
        const rightCol = rightK ? rightCols[rightK] : null;

        if (isLeftJoinKey && shouldCoalesce) {
            const outCol = new Array(outHeight);
            for (let r = 0; r < outHeight; r++) {
                const lIdx = leftIndices[r];
                const rIdx = rightIndices[r];
                const leftVal = lIdx !== UNMATCHED_ROW_INDEX ? leftCol[lIdx] : null;
                const rightVal = (rIdx !== null && rightCol) ? rightCol[rIdx] : null;
                outCol[r] = leftVal ?? rightVal;
            }
            newColumns[targetName] = outCol;
        } else {
            newColumns[targetName] = gatherColumnByIndices(leftCol, leftIndices);
        }

        if (leftSchema[k]) outSchema[targetName] = leftSchema[k];
        else if (rightK && rightSchema[rightK]) outSchema[targetName] = rightSchema[rightK];
    }

    if (how !== "semi" && how !== "anti") {
        for (let i = 0; i < rightColKeys.length; i++) {
            const k = rightColKeys[i];
            if (shouldCoalesce && rightKeysSet.has(k)) continue;

            const targetName = allocatedNames.has(k) ? resolveUniqueColumnName(k, rightSuffix) : k;
            allocatedNames.add(targetName);

            newColumns[targetName] = gatherColumnByIndices(rightCols[k], rightIndices);
            if (rightSchema[k]) outSchema[targetName] = rightSchema[k];
        }
    }

    return DataFrame._createDirect<R>(newColumns, outSchema, outHeight);
}
const _TYPED_ARRAY_MAP: Record<string, RegisteredDataType> = {
    Int8Array: DataTypeRegistry.Int8,
    Uint8Array: DataTypeRegistry.UInt8,
    Uint8ClampedArray: DataTypeRegistry.UInt8,
    Int16Array: DataTypeRegistry.Int16,
    Uint16Array: DataTypeRegistry.UInt16,
    Int32Array: DataTypeRegistry.Int32,
    Uint32Array: DataTypeRegistry.UInt32,
    BigInt64Array: DataTypeRegistry.Int64,
    BigUint64Array: DataTypeRegistry.UInt64,
    Float32Array: DataTypeRegistry.Float32,
    Float64Array: DataTypeRegistry.Float64
};

/**
 * Resolves the DataType for an expression operand, whether it is an IExpr, a DataType, a literal value, or a column name.
 */
function _resolveOperandType(
    operand: unknown,
    schema: DataFrameSchema
): RegisteredDataType | undefined {
    if (operand == null) return undefined;
    if (operand instanceof DataType) return operand as RegisteredDataType;
    if (isExpr(operand)) return resolveExprOutputType(operand, schema);

    const unboxed = unboxPrimitiveObj(operand);

    // 1. Primitives & Scalars
    if (typeof unboxed === "string") return schema[unboxed] ?? DataTypeRegistry.Utf8;
    if (typeof unboxed === "boolean") return DataTypeRegistry.Boolean;
    if (typeof unboxed === "bigint") {
        return isValidBigInt(unboxed, { range: "Int64" }) ? DataTypeRegistry.Int64 : DataTypeRegistry.UInt64;
    }
    if (isValidNumber(unboxed)) {
        if (isValidInt(unboxed, { range: "Int32" })) return DataTypeRegistry.Int32;
        return Number.isInteger(unboxed) ? DataTypeRegistry.Int64 : DataTypeRegistry.Float64;
    }
    if (isValidDateObj(unboxed)) return DataTypeRegistry.Datetime;
    if (isValidBinary(unboxed, { strict: true })) return DataTypeRegistry.Binary;

    // 2. Collections & Structures
    if (Array.isArray(unboxed)) {
        let innerType: RegisteredDataType | undefined;
        for (let i = 0, len = unboxed.length; i < len; i++) {
            const item = unboxed[i];
            if (item != null && (innerType = _resolveOperandType(item, schema))) break;
        }
        return DataTypeRegistry.Array(innerType ?? DataTypeRegistry.Utf8);
    }

    if (isTypedArray(unboxed)) {
        const tag = typedArrayTagGetter ? typedArrayTagGetter.call(unboxed) : (unboxed as { constructor: { name: string } }).constructor.name;
        const inner = _TYPED_ARRAY_MAP[tag];
        return inner ? DataTypeRegistry.Array(inner) : DataTypeRegistry.Binary;
    }

    if (isObj(unboxed)) return DataTypeRegistry.Object;

    return undefined;
}

const _INT_PRECEDENCE = ["64", "32", "16", "8"] as const;

/**
 * Deduces the output DataType of a binary arithmetic operation between two DataTypes.
 */
function _deduceBinaryType(
    leftType: RegisteredDataType | undefined,
    rightType: RegisteredDataType | undefined,
    colSample?: ColumnData | unknown[]
): RegisteredDataType | undefined {
    if (!leftType || !rightType) return undefined;

    // Check if result column has boolean type
    if (colSample?.length && isArrayOfType(colSample, "boolean", { mode: "every", allowNulls: true, allowEmpty: false })) {
        return DataTypeRegistry.Boolean;
    }

    const leftIsDuration = leftType instanceof DurationType;
    const rightIsDuration = rightType instanceof DurationType;
    const leftIsTemporal = leftType.isTemporal && !leftIsDuration;
    const rightIsTemporal = rightType.isTemporal && !rightIsDuration;

    // 1. Temporal / Duration Operations
    if (leftIsTemporal || rightIsTemporal) {
        if (leftIsTemporal && rightIsTemporal) {
            const unit: DatetimeTimeUnit = (leftType as DatetimeType).timeUnit || (rightType as DatetimeType).timeUnit || "ms";
            return new DurationType(unit);
        }
        return leftIsTemporal ? leftType : rightType;
    }
    if (leftIsDuration || rightIsDuration) {
        return leftIsDuration ? leftType : rightType;
    }

    // 2. String Concatenation: Utf8 + any or any + Utf8 -> Utf8
    if (leftType.isUtf8 || rightType.isUtf8) {
        return DataTypeRegistry.Utf8;
    }

    // 3. Numeric Promotion Matrix across all Integer / Float / Decimal types
    if (leftType.isNumeric && rightType.isNumeric) {
        const hasFloat64 = leftType instanceof Float64Type || rightType instanceof Float64Type;
        const hasFloat32 = leftType instanceof Float32Type || rightType instanceof Float32Type;
        const hasDecimal = leftType instanceof DecimalType || rightType instanceof DecimalType;

        if (hasFloat64 || (hasFloat32 && hasDecimal)) return DataTypeRegistry.Float64;
        if (hasFloat32) return DataTypeRegistry.Float32;
        if (hasDecimal) return leftType instanceof DecimalType ? leftType : rightType;

        // If resulting values are non-integers (e.g. division 10 / 3 = 3.333), infer Float64
        if (colSample !== undefined) {
            for (let i = 0, len = colSample.length; i < len; i++) {
                const v = colSample[i];
                if (isValidNumber(v) && !Number.isInteger(v)) return DataTypeRegistry.Float64;
            }
        }

        // Integer Width & Signedness Resolution (64 > 32 > 16 > 8)
        if (leftType === rightType) return leftType;
        const l = leftType.name;
        const r = rightType.name;

        for (let i = 0; i < 4; i++) {
            const width = _INT_PRECEDENCE[i];
            if (l.endsWith(width) || r.endsWith(width)) {
                const key = (width !== "64" && l === `UInt${width}` && r === `UInt${width}`)
                    ? `UInt${width}`
                    : `Int${width}`;
                return DataTypeRegistry[key as keyof typeof DataTypeRegistry] as RegisteredDataType;
            }
        }
    }

    return undefined;
}

/**
 * Resolves the output DataType of an expression given the input DataFrame schema and evaluated column.
 */
export function resolveExprOutputType(
    expr: IExpr,
    schema: DataFrameSchema,
    colSample?: ColumnData | unknown[]
): RegisteredDataType | undefined {
    if (!expr) return undefined;

    // 1. Direct explicit overrides
    if (expr._castType) return expr._castType;
    if ((expr as ColumnExprInternal)._targetType instanceof DataType) return (expr as unknown as { _targetType: RegisteredDataType })._targetType;

    const colName = expr._colName;
    const baseType = colName ? schema[colName] : undefined;
    const isBareCol = (!expr._ops || expr._ops.length === 0) && !expr._aggFn && !expr._evaluateWindow;

    if (baseType && isBareCol && !expr._isUnnest) return baseType;

    // 3. Literals
    if (expr._isLiteral && expr._literalValue !== undefined) {
        return _resolveOperandType(expr._literalValue, schema);
    }

    // 4. Expression AST branches (binary, coalesce/when-then, struct field)
    if (expr._binaryMeta) {
        return _deduceBinaryType(
            _resolveOperandType(expr._binaryMeta._left, schema),
            _resolveOperandType(expr._binaryMeta._right, schema),
            colSample
        );
    }
    if (expr._branchOperands) {
        let inferred: RegisteredDataType | undefined;
        for (let i = 0, len = expr._branchOperands.length; i < len; i++) {
            const t = _resolveOperandType(expr._branchOperands[i], schema);
            if (!t) continue;
            if (!inferred) {
                inferred = t;
                continue;
            }
            if (inferred !== t && inferred.isNumeric && t.isNumeric) {
                inferred = _deduceBinaryType(inferred, t, colSample) ?? inferred;
            }
        }
        if (inferred) return inferred;
    }
    if (expr._baseExpr && expr._fieldName) {
        const parent = _resolveOperandType(expr._baseExpr, schema);
        if (parent instanceof StructType) return parent.fields?.[expr._fieldName];
    }

    // 5. Schema column references & transformations (sampling only when needed)
    const sampleVal = colSample?.[0];

    if (baseType) {
        if (baseType instanceof ArrayType && (expr._isUnnest || (colSample as { rowMap?: unknown })?.rowMap)) return baseType.innerType;
        if (!(baseType instanceof ArrayType) && Array.isArray(sampleVal)) return DataTypeRegistry.Array(baseType);
        if (expr._aggFn) {
            if (baseType.isTemporal && (isValidDateObj(sampleVal) || typeof sampleVal === "string")) return baseType;
            if (baseType instanceof DurationType && isValidNumber(sampleVal)) return baseType;
        }
    }

    // 6. Statistical aggregations
    if (expr._aggFn && isValidNumber(sampleVal)) {
        if (!Number.isInteger(sampleVal) || (baseType?.isNumeric && !(baseType instanceof DurationType))) {
            return DataTypeRegistry.Float64;
        }
        return DataTypeRegistry.Int32;
    }

    return undefined;
}