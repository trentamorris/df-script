import type { SafeObjPropertyKeyOptions, TypedArrayConstructor } from "./types";

const _getGetter = (proto: object | undefined, prop: PropertyKey) =>
    proto ? Object.getOwnPropertyDescriptor(proto, prop)?.get : undefined;
const _getValue = (proto: object | undefined, prop: PropertyKey) =>
    proto ? Object.getOwnPropertyDescriptor(proto, prop)?.value : undefined;

export const typedArrayTagGetter = typeof Uint8Array === "function"
    ? _getGetter(Object.getPrototypeOf(Uint8Array.prototype), Symbol.toStringTag)
    : undefined;

function _checkNativeSlot(v: unknown, tag: string, probe?: Function, probeArg?: unknown): boolean {
    try {
        if (!isObj(v)) return false;
        if (probe) {
            probe.call(v, probeArg);
            return true;
        }
        return !(Symbol.toStringTag in v) && Object.prototype.toString.call(v) === tag;
    } catch {
        return false;
    }
}

export function isObj(v: unknown): v is Record<PropertyKey, unknown> {
    return typeof v === "object" && v !== null && !Array.isArray(v);
}

const _DANGEROUS_OBJ_PROPERTIES: readonly string[] = ["__proto__", "proto", "constructor", "prototype"];

export function isSafeObjPropertyKey(
    key: unknown,
    options: SafeObjPropertyKeyOptions = {}
): key is string {
    if (typeof key !== "string") return false;
    if (options.allowConstructor && key === "constructor") return true;
    return !_DANGEROUS_OBJ_PROPERTIES.includes(key);
}

const _objectCtorString = Function.prototype.toString.call(Object);

export function isPlainObj(v: unknown): v is Record<PropertyKey, unknown> {
    try {
        if (!isObj(v)) return false;
        if (Object.prototype.toString.call(v) !== "[object Object]") return false;

        const proto = Object.getPrototypeOf(v);
        if (proto === null || proto === Object.prototype) return true;
        if (Object.getPrototypeOf(proto) !== null) return false;

        const ctor = _getValue(proto, "constructor");

        return (
            typeof ctor === "function" &&
            typeof _getValue(proto, "isPrototypeOf") === "function" &&
            typeof _getValue(proto, "toString") === "function" &&
            Function.prototype.toString.call(ctor) === _objectCtorString
        );
    } catch {
        return false;
    }
}

const _typedArrayCtorProto = typeof Uint8Array === "function"
    ? Object.getPrototypeOf(Uint8Array)
    : undefined;

function _noop() { }
const _symbolCtorStr = Function.prototype.toString.call(Symbol);
const _bigIntCtorStr = typeof BigInt === "function" ? Function.prototype.toString.call(BigInt) : "";

export function isClass(v: unknown): v is new (...args: unknown[]) => unknown {
    if (typeof v !== "function" || v === _typedArrayCtorProto) return false;

    try {
        const desc = Object.getOwnPropertyDescriptor(v, "prototype");
        if (!desc || desc.writable !== false) return false;

        const fnStr = Function.prototype.toString.call(v);
        if (fnStr === _symbolCtorStr || fnStr === _bigIntCtorStr) return false;

        Reflect.construct(_noop, [], v as Function);
        return true;
    } catch {
        return false;
    }
}

export function isTypedArrayConstructor(v: unknown): v is TypedArrayConstructor {
    return isClass(v) && _typedArrayCtorProto !== undefined && Object.prototype.isPrototypeOf.call(_typedArrayCtorProto, v);
}

const _dateValueOf = _getValue(Date.prototype, "valueOf");

export function isValidDateObj(v: unknown): v is Date {
    try {
        if (!isObj(v)) return false;
        if (_dateValueOf) return !Number.isNaN(_dateValueOf.call(v));
        return _checkNativeSlot(v, "[object Date]") && !Number.isNaN((v as unknown as Date).getTime());
    } catch {
        return false;
    }
}

const _regExpSource = _getGetter(RegExp.prototype, "source");

export function isRegExp(v: unknown): v is RegExp {
    return v !== RegExp.prototype && _checkNativeSlot(v, "[object RegExp]", _regExpSource);
}

const _setSize = _getGetter(Set.prototype, "size");

export function isSet(v: unknown): v is Set<unknown> {
    return _checkNativeSlot(v, "[object Set]", _setSize);
}

const _mapSize = _getGetter(Map.prototype, "size");

export function isMap(v: unknown): v is Map<unknown, unknown> {
    return _checkNativeSlot(v, "[object Map]", _mapSize);
}

const _urlSearchParamsHas = typeof URLSearchParams === "function"
    ? _getValue(URLSearchParams.prototype, "has")
    : undefined;

export function isURLSearchParams(v: unknown): v is URLSearchParams {
    return _checkNativeSlot(v, "[object URLSearchParams]", _urlSearchParamsHas, "key");
}

const _nativeIsError = (Error as { isError?: (v: unknown) => v is Error }).isError;

export function isError(v: unknown): v is Error {
    try {
        if (!isObj(v)) return false;
        if (typeof _nativeIsError === "function") return _nativeIsError(v);
        return !(Symbol.toStringTag in v) && Object.prototype.toString.call(v) === "[object Error]";
    } catch {
        return false;
    }
}

const _PRIMITIVE_PROTOS = new Set<object>([
    Number.prototype,
    String.prototype,
    Boolean.prototype
]);

const _UNBOX_BY_TAG: Record<string, Function | undefined> = {
    "[object Number]": _getValue(Number.prototype, "valueOf"),
    "[object String]": _getValue(String.prototype, "valueOf"),
    "[object Boolean]": _getValue(Boolean.prototype, "valueOf"),
    "[object BigInt]": typeof BigInt === "function" ? _getValue(BigInt.prototype, "valueOf") : undefined,
    "[object Symbol]": _getValue(Symbol.prototype, "valueOf")
};

export function unboxPrimitiveObj(v: unknown): unknown {
    try {
        if (!isObj(v) || _PRIMITIVE_PROTOS.has(v)) return v;
        return _UNBOX_BY_TAG[Object.prototype.toString.call(v)]?.call(v) ?? v;
    } catch {
        return v;
    }
}
