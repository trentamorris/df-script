import { DANGEROUS_OBJ_PROPERTIES } from "../constants";
import type { SafeObjPropertyKeyOptions, TypedArrayConstructor } from "./types";

const _fnToString = Function.prototype.toString;
const _objToString = Object.prototype.toString;
const _getProtoOf = Object.getPrototypeOf;
const _getOwnDesc = Object.getOwnPropertyDescriptor;
const _hasOwn = Object.hasOwn;

const _getGetter = (proto: object | undefined, prop: PropertyKey) =>
    proto ? _getOwnDesc(proto, prop)?.get : undefined;
const _getValue = (proto: object | undefined, prop: PropertyKey) =>
    proto ? _getOwnDesc(proto, prop)?.value : undefined;

const _typedArrayCtorProto = _getProtoOf(Uint8Array);

export const typedArrayTagGetter = typeof Uint8Array === "function"
    ? _getGetter(_getProtoOf(Uint8Array.prototype), Symbol.toStringTag)
    : undefined;

const _regExpSource = _getGetter(RegExp.prototype, "source");
const _setSize = _getGetter(Set.prototype, "size");
const _mapSize = _getGetter(Map.prototype, "size");

const _dateValueOf = _getValue(Date.prototype, "valueOf");
const _urlSearchParamsHas = typeof URLSearchParams === "function"
    ? _getValue(URLSearchParams.prototype, "has")
    : undefined;
const _objectCtorString = _fnToString.call(Object);

const _UNBOX_BY_TAG: Record<string, Function | undefined> = {
    "[object Number]": _getValue(Number.prototype, "valueOf"),
    "[object String]": _getValue(String.prototype, "valueOf"),
    "[object Boolean]": _getValue(Boolean.prototype, "valueOf"),
    "[object BigInt]": typeof BigInt === "function" ? _getValue(BigInt.prototype, "valueOf") : undefined,
    "[object Symbol]": _getValue(Symbol.prototype, "valueOf")
};

export function isObj(v: unknown): v is Record<PropertyKey, unknown> {
    return typeof v === "object" && v !== null && !Array.isArray(v);
}

export function isSafeObjPropertyKey(
    key: unknown,
    options: SafeObjPropertyKeyOptions = {}
): key is string {
    if (typeof key !== "string") return false;
    if (options.allowConstructor && key === "constructor") return true;
    return !(DANGEROUS_OBJ_PROPERTIES as readonly string[]).includes(key);
}

export function isPlainObj(v: unknown): v is Record<PropertyKey, unknown> {
    try {
        if (!isObj(v)) return false;
        if (_objToString.call(v) !== "[object Object]") return false;

        const proto = _getProtoOf(v);
        if (proto === null || proto === Object.prototype) return true;
        if (_getProtoOf(proto) !== null) return false;

        const ctor = _getValue(proto, "constructor");

        return (
            typeof ctor === "function" &&
            typeof _getValue(proto, "isPrototypeOf") === "function" &&
            typeof _getValue(proto, "toString") === "function" &&
            _fnToString.call(ctor) === _objectCtorString
        );
    } catch {
        return false;
    }
}

function _noop() { }

const _symbolCtorStr = _fnToString.call(Symbol);
const _bigIntCtorStr = typeof BigInt === "function" ? _fnToString.call(BigInt) : "";

export function isClass(v: unknown): v is new (...args: unknown[]) => unknown {
    if (typeof v !== "function") return false;

    try {
        const desc = _getOwnDesc(v, "prototype");
        if (!desc || desc.writable) return false;

        const fnStr = _fnToString.call(v);
        if (fnStr === _symbolCtorStr || fnStr === _bigIntCtorStr) return false;

        Reflect.construct(_noop, [], v as Function);
        return true;
    } catch {
        return false;
    }
}

export function isTypedArrayConstructor(v: unknown): v is TypedArrayConstructor {
    return typeof v === "function" && _typedArrayCtorProto !== undefined && Object.prototype.isPrototypeOf.call(_typedArrayCtorProto, v);
}


function _checkNativeSlot(v: unknown, tag: string, probe?: Function, probeArg?: unknown): boolean {
    if (!isObj(v)) return false;

    try {
        if (probe) {
            probe.call(v, probeArg);
            return true;
        }
        return !_hasOwn(v, Symbol.toStringTag) && _objToString.call(v) === tag;
    } catch {
        return false;
    }
}

export function isValidDateObj(v: unknown): v is Date {
    if (!isObj(v)) return false;

    try {
        if (_dateValueOf) return !Number.isNaN(_dateValueOf.call(v));
        return _checkNativeSlot(v, "[object Date]") && !Number.isNaN((v as unknown as Date).getTime());
    } catch {
        return false;
    }
}

export function isRegExp(v: unknown): v is RegExp {
    return _checkNativeSlot(v, "[object RegExp]", _regExpSource);
}

export function isSet(v: unknown): v is Set<unknown> {
    return _checkNativeSlot(v, "[object Set]", _setSize);
}

export function isMap(v: unknown): v is Map<unknown, unknown> {
    return _checkNativeSlot(v, "[object Map]", _mapSize);
}

export function isURLSearchParams(v: unknown): v is URLSearchParams {
    return _checkNativeSlot(v, "[object URLSearchParams]", _urlSearchParamsHas, "key");
}

export function isError(v: unknown): v is Error {
    if (!isObj(v)) return false;

    try {
        if (v instanceof Error) return true;

        for (let p: object | null = v; p !== null; p = _getProtoOf(p)) {
            if (!_hasOwn(p, Symbol.toStringTag) && _objToString.call(p) === "[object Error]") return true;
        }
    } catch {
        return false;
    }

    return false;
}

export function unboxPrimitiveObj(v: unknown): unknown {
    if (!isObj(v)) return v;

    try {
        return _UNBOX_BY_TAG[_objToString.call(v)]?.call(v) ?? v;
    } catch {
        return v;
    }
}