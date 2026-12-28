import { DANGEROUS_OBJ_PROPERTIES } from "../constants";
import type { SafeObjPropertyKeyOptions, TypedArrayConstructor } from "./types";
const _TAG_DATE = "[object Date]";
const _TAG_REGEXP = "[object RegExp]";
const _TAG_SET = "[object Set]";
const _TAG_MAP = "[object Map]";
const _TAG_ERROR = "[object Error]";
const _TAG_URL_PARAMS = "[object URLSearchParams]";
const _TAG_UINT8ARRAY = "[object Uint8Array]";
const _TAG_UINT8CLAMPEDARRAY = "[object Uint8ClampedArray]";
const _TAG_ARRAYBUFFER = "[object ArrayBuffer]";
const _TAG_SHAREDARRAYBUFFER = "[object SharedArrayBuffer]";
const _TAG_DATAVIEW = "[object DataView]";
const _TAG_OBJECT = "[object Object]";

const _getProto = (ctor: unknown) => (typeof ctor === "function" ? ctor.prototype : undefined);
const _getGetter = (proto: object | undefined, prop: PropertyKey) =>
    proto ? Object.getOwnPropertyDescriptor(proto, prop)?.get : undefined;

const _dateProto = _getProto(Date);
const _regExpProto = _getProto(RegExp);
const _setProto = _getProto(Set);
const _mapProto = _getProto(Map);
const _urlParamsProto = _getProto(typeof URLSearchParams === "function" ? URLSearchParams : undefined);
const _stringProto = _getProto(String);
const _numberProto = _getProto(Number);
const _booleanProto = _getProto(Boolean);
const _bigIntProto = _getProto(BigInt);
const _symbolProto = _getProto(Symbol);
const _arrayBufferProto = _getProto(ArrayBuffer);
const _sharedArrayBufferProto = _getProto(typeof SharedArrayBuffer === "function" ? SharedArrayBuffer : undefined);
const _dataViewProto = _getProto(DataView);
const _typedArrayCtorProto = Object.getPrototypeOf(Uint8Array);

export const typedArrayTagGetter = typeof Uint8Array === "function"
    ? _getGetter(Object.getPrototypeOf(Uint8Array.prototype), Symbol.toStringTag)
    : undefined;

const _regExpSource = _getGetter(_regExpProto, "source");
const _setSize = _getGetter(_setProto, "size");
const _mapSize = _getGetter(_mapProto, "size");
const _arrayBufferByteLength = _getGetter(_arrayBufferProto, "byteLength");
const _arrayBufferSlice = _arrayBufferProto?.slice;
const _sharedArrayBufferByteLength = _getGetter(_sharedArrayBufferProto, "byteLength");
const _dataViewByteLength = _getGetter(_dataViewProto, "byteLength");

const _dateValueOf = _dateProto?.valueOf;
const _urlSearchParamsHas = _urlParamsProto?.has;
const _stringValueOf = _stringProto?.valueOf;
const _numberValueOf = _numberProto?.valueOf;
const _booleanValueOf = _booleanProto?.valueOf;
const _bigIntValueOf = _bigIntProto?.valueOf;
const _symbolValueOf = _symbolProto?.valueOf;
const _objectCtorString = Function.prototype.toString.call(Object);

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
    if (!isObj(v)) return false;

    try {
        if (
            !Object.prototype.hasOwnProperty.call(v, Symbol.toStringTag) &&
            Object.prototype.toString.call(v) !== _TAG_OBJECT
        ) {
            return false;
        }

        const proto = Object.getPrototypeOf(v);
        if (proto === null) return true;
        if (Object.getPrototypeOf(proto) !== null) return false;

        if (!Object.prototype.hasOwnProperty.call(proto, "isPrototypeOf")) return false;

        const desc = Object.getOwnPropertyDescriptor(proto, "toString");
        if (!desc || typeof desc.value !== "function") return false;

        const ctor = Object.prototype.hasOwnProperty.call(proto, "constructor") && proto.constructor;
        if (typeof ctor !== "function") return false;

        return Function.prototype.toString.call(ctor) === _objectCtorString;
    } catch {
        return false;
    }
}

function _dummyProxyTarget() { }
const _dummyProxy = new Proxy(_dummyProxyTarget, { construct() { return this; } });
const _dummyArrayBuffer = typeof ArrayBuffer === "function" ? new ArrayBuffer(0) : undefined;
const _dummyConstructProbes: readonly unknown[][] = [
    [],
    [_dummyProxyTarget],
    [_dummyArrayBuffer],
    [{}]
];

const _LEADING_JS_COMMENTS_REGEX = /^(?:\s+|\/\*[\s\S]*?\*\/|\/\/[^\r\n]*)+/;
const _CLASS_DECL_REGEX = /^(?:@[\w$.]+(?:\([^)]*\))?\s+)*class\b/;

export function isClass(v: unknown): v is new (...args: unknown[]) => unknown {
    if (typeof v !== "function") return false;

    try {
        const fnStr = Function.prototype.toString.call(v);

        const s = fnStr.replace(_LEADING_JS_COMMENTS_REGEX, "");
        if (_CLASS_DECL_REGEX.test(s)) return true;

        const desc = Object.getOwnPropertyDescriptor(v, "prototype");
        if (desc && !desc.writable && fnStr.includes("[native code]")) {
            const len = _dummyConstructProbes.length;
            for (let i = 0; i < len; i++) {
                try {
                    Reflect.construct(v as Function, _dummyConstructProbes[i], _dummyProxy);
                    return true;
                } catch { }
            }
        }
    } catch {
        return false;
    }

    return false;
}

export function isTypedArrayConstructor(v: unknown): v is TypedArrayConstructor {
    return typeof v === "function" && _typedArrayCtorProto !== undefined && Object.prototype.isPrototypeOf.call(_typedArrayCtorProto, v);
}

function _checkNativeSlot(
    v: unknown,
    tag: string,
    getterOrMethod: Function | undefined,
    expectedReturn?: unknown
): boolean {
    if (!isObj(v)) return false;

    if (getterOrMethod) {
        try {
            const res = getterOrMethod.call(v);
            return expectedReturn !== undefined ? res === expectedReturn : true;
        } catch {
            return false;
        }
    }

    try {
        if (Object.prototype.hasOwnProperty.call(v, Symbol.toStringTag)) return false;
        return Object.prototype.toString.call(v) === tag;
    } catch {
        return false;
    }
}

export function isValidDateObj(v: unknown): v is Date {
    if (!isObj(v)) return false;
    if (_dateValueOf) {
        try { return !Number.isNaN(_dateValueOf.call(v)); } catch { return false; }
    }
    try {
        if (Object.prototype.hasOwnProperty.call(v, Symbol.toStringTag)) return false;
        return Object.prototype.toString.call(v) === _TAG_DATE && !Number.isNaN((v as unknown as Date).getTime());
    } catch {
        return false;
    }
}

export function isRegExp(v: unknown): v is RegExp {
    return _checkNativeSlot(v, _TAG_REGEXP, _regExpSource);
}

export function isSet(v: unknown): v is Set<unknown> {
    return _checkNativeSlot(v, _TAG_SET, _setSize);
}

export function isMap(v: unknown): v is Map<unknown, unknown> {
    return _checkNativeSlot(v, _TAG_MAP, _mapSize);
}

export function isURLSearchParams(v: unknown): v is URLSearchParams {
    if (!isObj(v)) return false;
    if (_urlSearchParamsHas) {
        try {
            _urlSearchParamsHas.call(v, "key");
            return true;
        } catch {
            return false;
        }
    }
    return _checkNativeSlot(v, _TAG_URL_PARAMS, undefined);
}

export function isError(v: unknown): v is Error {
    if (!isObj(v)) return false;

    try {
        if (v instanceof Error) return true;

        let p: unknown = v;
        while (p !== null) {
            if (!Object.prototype.hasOwnProperty.call(p, Symbol.toStringTag)) {
                if (Object.prototype.toString.call(p) === _TAG_ERROR) return true;
            }
            p = Object.getPrototypeOf(p);
        }
    } catch {
        return false;
    }

    return false;
}

export function isDetachedBuffer(v: unknown): boolean {
    if (!isObj(v)) return false;

    try {
        const buf = ArrayBuffer.isView(v) ? v.buffer : v;

        if (isSharedArrayBuffer(buf)) return false;
        if (!isArrayBuffer(buf)) return false;

        if ("detached" in buf && (buf as { detached?: boolean }).detached !== undefined) {
            return (buf as { detached?: boolean }).detached === true;
        }

        _arrayBufferSlice?.call(buf, 0, 0);
        return false;
    } catch {
        return true;
    }
}

export function isArrayBuffer(v: unknown): v is ArrayBuffer {
    return _checkNativeSlot(v, _TAG_ARRAYBUFFER, _arrayBufferByteLength);
}

export function isSharedArrayBuffer(v: unknown): v is SharedArrayBuffer {
    return _checkNativeSlot(v, _TAG_SHAREDARRAYBUFFER, _sharedArrayBufferByteLength);
}

export function isDataView(v: unknown): v is DataView {
    return _checkNativeSlot(v, _TAG_DATAVIEW, _dataViewByteLength);
}

export function isUint8Array(v: unknown): v is Uint8Array {
    return _checkNativeSlot(v, _TAG_UINT8ARRAY, typedArrayTagGetter, "Uint8Array");
}

export function isUint8ClampedArray(v: unknown): v is Uint8ClampedArray {
    return _checkNativeSlot(v, _TAG_UINT8CLAMPEDARRAY, typedArrayTagGetter, "Uint8ClampedArray");
}

const _PRIMITIVE_VALUE_OFS = [_numberValueOf, _stringValueOf, _booleanValueOf, _bigIntValueOf, _symbolValueOf];

export function unboxPrimitiveObj(v: unknown): unknown {
    if (!isObj(v)) return v;

    const len = _PRIMITIVE_VALUE_OFS.length;
    for (let i = 0; i < len; i++) {
        const fn = _PRIMITIVE_VALUE_OFS[i];
        if (fn) {
            try { return fn.call(v); } catch { }
        }
    }

    return v;
}