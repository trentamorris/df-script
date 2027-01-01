/**
 * @internalfile
 */
import type { IExpr, ColumnData, ColumnDict } from "../types";
import type { BinaryMeta, KleeneBinaryOpOptions, KleeneOpOptions, ProxyPropertyResolver } from "./types";
import { isExpr } from "./exprBase";
import { isArrayOrTypedArray, sortArray, toCanonicalString } from "../utils";
import { isValidDateObj } from "../utils/object";
import { resolveWindowExpr, gatherColumnByIndices } from "../dataframe/utils";

export function createDelegatingProxy<T extends object>(
    target: T,
    resolve: ProxyPropertyResolver<T>
): T {
    return new Proxy(target, {
        get(t, prop, receiver) {
            if (prop === "constructor") return (t as { constructor: unknown }).constructor;
            if (typeof prop === "string") {
                const delegated = resolve(prop, t);
                if (delegated !== undefined) return delegated;
            }
            return Reflect.get(t, prop, receiver);
        }
    });
}

const _normDate = (v: unknown) => typeof v === "object" && isValidDateObj(v) ? v.getTime() : v;
const _isNumericOperand = (v: unknown) => typeof v === "number" || typeof v === "bigint";

function _evalUnaryOp(
    v: unknown,
    fn: (a: unknown) => unknown,
    numeric: boolean = false
): unknown {
    if (v == null) return null;
    const norm = _normDate(v);
    if (numeric && !_isNumericOperand(norm)) return null;
    try {
        return fn(norm);
    } catch (e) {
        if (typeof norm === "bigint" && e instanceof TypeError) {
            return fn(Number(norm));
        }
        throw e;
    }
}

function _evalBinaryOp(
    v: unknown,
    r: unknown,
    fn: (a: unknown, b: unknown) => unknown,
    numeric: boolean = false,
    propagateNulls: boolean = true
): unknown {
    if (propagateNulls && (v == null || r == null)) return null;
    const normV = _normDate(v);
    const normR = _normDate(r);
    if (numeric && (!_isNumericOperand(normV) || !_isNumericOperand(normR))) return null;
    try {
        return fn(normV, normR);
    } catch (e) {
        if (typeof normV === "bigint" && typeof normR === "bigint" && e instanceof TypeError) {
            return fn(Number(normV), Number(normR));
        }
        throw e;
    }
}

export function kleeneUnary(fn: (v: unknown) => unknown, options?: KleeneOpOptions) {
    const numeric = options?.numeric ?? false;
    return (vArray: ColumnData) => {
        const height = vArray.length;
        const result = new Array(height);
        for (let i = 0; i < height; i++) {
            result[i] = _evalUnaryOp(vArray[i], fn, numeric);
        }
        return result;
    };
}

export function kleeneBinary(expr: IExpr, other: unknown, fn: (v: unknown, r: unknown) => unknown, options?: KleeneBinaryOpOptions) {
    const numeric = options?.numeric ?? false;
    const propagateNulls = options?.propagateNulls ?? true;
    const op = (vArray: ColumnData, columns: ColumnDict) => {
        const height = vArray.length;
        const rResolved = expr._resolve(other, columns, height);
        const result = new Array(height);
        if (isArrayOrTypedArray(rResolved)) {
            if (height === 1 && rResolved.length > 1) {
                const v0 = vArray[0];
                const rLen = rResolved.length;
                const broadcast = new Array(rLen);
                for (let i = 0; i < rLen; i++) {
                    broadcast[i] = _evalBinaryOp(v0, rResolved[i], fn, numeric, propagateNulls);
                }
                return broadcast;
            }
            for (let i = 0; i < height; i++) {
                result[i] = _evalBinaryOp(vArray[i], rResolved[i], fn, numeric, propagateNulls);
            }
        } else {
            for (let i = 0; i < height; i++) {
                result[i] = _evalBinaryOp(vArray[i], rResolved, fn, numeric, propagateNulls);
            }
        }
        return result;
    };
    (op as unknown as { _binaryMeta: BinaryMeta })._binaryMeta = { _left: expr, _right: other };
    return op;
}

export function evaluateGlobalAgg(expr: IExpr, columns: ColumnDict, height: number): ColumnData {
    const preOpsIdx = expr._groupingOpsIndex ?? expr._ops.length;
    const preVal = expr._evaluatePre(preOpsIdx, columns, height);
    const aggVal = expr._aggFn!(Array.from(preVal));
    return expr._evaluatePost(preOpsIdx, [aggVal], columns);
}

export function evaluateGroupedExpr(
    expr: IExpr,
    parentColumns: ColumnDict,
    parentHeight: number,
    groupIndicesList: number[][],
    outColumns: ColumnDict
): ColumnData {
    const splitIdx = expr._groupingOpsIndex ?? expr._ops.length;
    const preVal = expr._evaluatePre(splitIdx, parentColumns, parentHeight);
    const numGroups = groupIndicesList.length;
    const grouped = new Array(numGroups);

    for (let g = 0; g < numGroups; g++) {
        const indices = groupIndicesList[g];
        const slice = gatherColumnByIndices(preVal, indices) as unknown[];
        if (expr._aggFn) {
            grouped[g] = expr._aggFn(slice);
            continue;
        }
        if (!expr._evaluateWindow) {
            grouped[g] = slice;
            continue;
        }
        const winLen = slice.length;
        const winOut = new Array(winLen);
        for (let k = 0; k < winLen; k++) winOut[k] = expr._evaluateWindow(slice, indices, k);
        grouped[g] = winOut;
    }

    return expr._aggFn ? expr._evaluatePost(splitIdx, grouped, outColumns) : grouped;
}

export function evaluateExpression(expr: IExpr, columns: ColumnDict, height: number): ColumnData {
    if (expr._isWindow) {
        return resolveWindowExpr(expr, columns, height);
    }
    if (expr._isGlobalAgg?.()) {
        return evaluateGlobalAgg(expr, columns, height);
    }
    return expr._evaluate(columns, height);
}

export function evaluateArg(
    arg: unknown,
    columns: ColumnDict | null | undefined,
    height: number
): unknown {
    if (isExpr(arg)) {
        return evaluateExpression(arg, columns || {}, height);
    }
    if (typeof arg === "string" && columns != null && (arg in columns)) {
        return columns[arg];
    }
    return arg;
}

export function isEvaluatedColumn(
    arg: unknown,
    evaluatedVal: unknown,
    columns: ColumnDict | null | undefined,
    height: number
): boolean {
    return (
        isArrayOrTypedArray(evaluatedVal) &&
        evaluatedVal.length === height &&
        (isExpr(arg) || (typeof arg === "string" && columns != null && (arg in columns)))
    );
}

export function evaluateArgsMatrix(
    args: unknown[],
    columns: ColumnDict | null | undefined,
    height: number
): { evaluatedArrays: unknown[]; isCol: boolean[] } {
    const len = args.length;
    const evaluatedArrays = new Array(len);
    const isCol = new Array(len);

    for (let j = 0; j < len; j++) {
        const raw = args[j];
        const evaluated = evaluateArg(raw, columns, height);
        evaluatedArrays[j] = evaluated;
        isCol[j] = isEvaluatedColumn(raw, evaluated, columns, height);
    }

    return { evaluatedArrays, isCol };
}

function _buildCanonicalSet(vals: unknown): Set<string> {
    const set = new Set<string>();
    const arr = isArrayOrTypedArray(vals) ? vals : [vals];
    for (let j = 0; j < arr.length; j++) set.add(toCanonicalString(arr[j]));
    return set;
}

export function computeIsIn(vArray: ArrayLike<unknown>, columns: unknown, values: unknown): unknown[] {
    const height = vArray.length;
    const exprValues = isExpr(values);
    const resolved = exprValues ? evaluateExpression(values, columns as ColumnDict, height) : null;
    const staticSet = exprValues ? null : _buildCanonicalSet(values);
    const result = new Array(height);

    for (let i = 0; i < height; i++) {
        const v = vArray[i];
        if (v == null) {
            result[i] = null;
            continue;
        }
        const set = staticSet ?? _buildCanonicalSet(resolved![i]);
        result[i] = set.has(toCanonicalString(v));
    }
    return result;
}

export function computeRank(
    arr: unknown[],
    value: unknown,
    options: { ignoreNulls?: boolean; dense?: boolean } = {}
): number | null {
    if (value == null) return null;

    const cacheKey = options.dense ? "_denseRankCache" : "_rankCache";
    let valueToRank = (arr as unknown as Record<string, Map<unknown, number> | undefined>)[cacheKey];

    if (!valueToRank) {
        let targetArr = arr;
        if (options.ignoreNulls) {
            targetArr = [];
            const len = arr.length;
            for (let i = 0; i < len; i++) {
                if (arr[i] != null) targetArr.push(arr[i]);
            }
        }
        if (options.dense) {
            targetArr = Array.from(new Set(targetArr));
        }

        const sorted = sortArray(targetArr);
        valueToRank = new Map();
        const len = sorted.length;
        for (let i = 0; i < len; i++) {
            const v = sorted[i];
            if (!valueToRank.has(v)) {
                valueToRank.set(v, i + 1);
            }
        }
        (arr as unknown as Record<string, Map<unknown, number>>)[cacheKey] = valueToRank;
    }

    return valueToRank.get(value) ?? null;
}