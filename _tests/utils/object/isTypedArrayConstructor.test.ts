import { isTypedArrayConstructor } from "../../../src/utils/object";
import { assert, test } from "../../testHelper";

test("Float64Array should be recognized", () => {
    assert(isTypedArrayConstructor(Float64Array), "Float64Array should be recognized");
});

test("Float32Array should be recognized", () => {
    assert(isTypedArrayConstructor(Float32Array), "Float32Array should be recognized");
});

test("Int32Array should be recognized", () => {
    assert(isTypedArrayConstructor(Int32Array), "Int32Array should be recognized");
});

test("Int16Array should be recognized", () => {
    assert(isTypedArrayConstructor(Int16Array), "Int16Array should be recognized");
});

test("Int8Array should be recognized", () => {
    assert(isTypedArrayConstructor(Int8Array), "Int8Array should be recognized");
});

test("Uint32Array should be recognized", () => {
    assert(isTypedArrayConstructor(Uint32Array), "Uint32Array should be recognized");
});

test("Uint16Array should be recognized", () => {
    assert(isTypedArrayConstructor(Uint16Array), "Uint16Array should be recognized");
});

test("Uint8Array should be recognized", () => {
    assert(isTypedArrayConstructor(Uint8Array), "Uint8Array should be recognized");
});

test("Uint8ClampedArray should be recognized", () => {
    assert(isTypedArrayConstructor(Uint8ClampedArray), "Uint8ClampedArray should be recognized");
});

test("BigInt64Array should be recognized", () => {
    assert(isTypedArrayConstructor(BigInt64Array), "BigInt64Array should be recognized");
});

test("BigUint64Array should be recognized", () => {
    assert(isTypedArrayConstructor(BigUint64Array), "BigUint64Array should be recognized");
});

test("CustomFloat64Array subclass should be recognized", () => {
    class CustomFloat64Array extends Float64Array {}
    assert(isTypedArrayConstructor(CustomFloat64Array), "CustomFloat64Array subclass should be recognized");
});

test("CustomUint8Array subclass should be recognized", () => {
    class CustomUint8Array extends Uint8Array {}
    assert(isTypedArrayConstructor(CustomUint8Array), "CustomUint8Array subclass should be recognized");
});

test("Array should fail", () => {
    assert(!isTypedArrayConstructor(Array), "Array should fail");
});

test("ArrayBuffer should fail", () => {
    assert(!isTypedArrayConstructor(ArrayBuffer), "ArrayBuffer should fail");
});

test("SharedArrayBuffer should fail", () => {
    if (typeof SharedArrayBuffer !== "undefined") {
        assert(!isTypedArrayConstructor(SharedArrayBuffer), "SharedArrayBuffer should fail");
    }
});

test("DataView should fail", () => {
    assert(!isTypedArrayConstructor(DataView), "DataView should fail");
});

test("Date should fail", () => {
    assert(!isTypedArrayConstructor(Date), "Date should fail");
});

test("RegExp should fail", () => {
    assert(!isTypedArrayConstructor(RegExp), "RegExp should fail");
});

test("Map should fail", () => {
    assert(!isTypedArrayConstructor(Map), "Map should fail");
});

test("Set should fail", () => {
    assert(!isTypedArrayConstructor(Set), "Set should fail");
});

test("WeakMap should fail", () => {
    assert(!isTypedArrayConstructor(WeakMap), "WeakMap should fail");
});

test("WeakSet should fail", () => {
    assert(!isTypedArrayConstructor(WeakSet), "WeakSet should fail");
});

test("Promise should fail", () => {
    assert(!isTypedArrayConstructor(Promise), "Promise should fail");
});

test("Object should fail", () => {
    assert(!isTypedArrayConstructor(Object), "Object should fail");
});

test("Function should fail", () => {
    assert(!isTypedArrayConstructor(Function), "Function should fail");
});

test("Boolean should fail", () => {
    assert(!isTypedArrayConstructor(Boolean), "Boolean should fail");
});

test("String should fail", () => {
    assert(!isTypedArrayConstructor(String), "String should fail");
});

test("Number should fail", () => {
    assert(!isTypedArrayConstructor(Number), "Number should fail");
});

test("Symbol should fail", () => {
    assert(!isTypedArrayConstructor(Symbol), "Symbol should fail");
});

test("BigInt should fail", () => {
    assert(!isTypedArrayConstructor(BigInt), "BigInt should fail");
});

test("Error should fail", () => {
    assert(!isTypedArrayConstructor(Error), "Error should fail");
});

test("TypeError should fail", () => {
    assert(!isTypedArrayConstructor(TypeError), "TypeError should fail");
});

test("CustomClass should fail", () => {
    class CustomClass {}
    assert(!isTypedArrayConstructor(CustomClass), "CustomClass should fail");
});

test("SubCustomClass should fail", () => {
    class CustomClass {}
    class SubCustomClass extends CustomClass {}
    assert(!isTypedArrayConstructor(SubCustomClass), "SubCustomClass should fail");
});

test("Arrow function should fail", () => {
    assert(!isTypedArrayConstructor(() => {}), "Arrow function should fail");
});

test("Regular function should fail", () => {
    assert(!isTypedArrayConstructor(function normalFn() {}), "Regular function should fail");
});

test("Async function should fail", () => {
    assert(!isTypedArrayConstructor(async function asyncFn() {}), "Async function should fail");
});

test("Generator function should fail", () => {
    assert(!isTypedArrayConstructor(function* genFn() {}), "Generator function should fail");
});

test("Function with spoofed instance prototype should fail", () => {
    const fakeCtor = function () {};
    fakeCtor.prototype = Object.create(Float64Array.prototype);
    assert(!isTypedArrayConstructor(fakeCtor), "Function with spoofed instance prototype should fail (ctor does not inherit from %TypedArray%)");
});

test("Plain object inheriting %TypedArray% should fail", () => {
    const fakeObjWithProto = Object.create(Object.getPrototypeOf(Uint8Array));
    assert(!isTypedArrayConstructor(fakeObjWithProto), "Plain object inheriting %TypedArray% should fail (not a function)");
});

test("Float64Array instance should fail", () => {
    assert(!isTypedArrayConstructor(new Float64Array(10)), "Float64Array instance should fail");
});

test("Uint8Array instance should fail", () => {
    assert(!isTypedArrayConstructor(new Uint8Array([1, 2, 3])), "Uint8Array instance should fail");
});

test("ArrayBuffer instance should fail", () => {
    assert(!isTypedArrayConstructor(new ArrayBuffer(16)), "ArrayBuffer instance should fail");
});

test("DataView instance should fail", () => {
    assert(!isTypedArrayConstructor(new DataView(new ArrayBuffer(16))), "DataView instance should fail");
});

test("Array instance should fail", () => {
    assert(!isTypedArrayConstructor([1, 2, 3]), "Array instance should fail");
});

test("null should fail", () => {
    assert(!isTypedArrayConstructor(null), "null should fail");
});

test("undefined should fail", () => {
    assert(!isTypedArrayConstructor(undefined), "undefined should fail");
});

test("number should fail", () => {
    assert(!isTypedArrayConstructor(123), "number should fail");
});

test("NaN should fail", () => {
    assert(!isTypedArrayConstructor(NaN), "NaN should fail");
});

test("Infinity should fail", () => {
    assert(!isTypedArrayConstructor(Infinity), "Infinity should fail");
});

test("true should fail", () => {
    assert(!isTypedArrayConstructor(true), "true should fail");
});

test("false should fail", () => {
    assert(!isTypedArrayConstructor(false), "false should fail");
});

test("string should fail", () => {
    assert(!isTypedArrayConstructor("Float64Array"), "string should fail");
});

test("Symbol should fail", () => {
    assert(!isTypedArrayConstructor(Symbol("Float64Array")), "Symbol should fail");
});

test("bigint should fail", () => {
    assert(!isTypedArrayConstructor(100n), "bigint should fail");
});

test("Object.create(null) should fail", () => {
    assert(!isTypedArrayConstructor(Object.create(null)), "Object.create(null) should fail");
});

test("Transparent proxy over Float64Array should pass", () => {
    const proxiedCtor = new Proxy(Float64Array, {});
    assert(isTypedArrayConstructor(proxiedCtor), "Transparent proxy over Float64Array should pass");
});

test("Non-constructible arrow function reparented to %TypedArray% should fail", () => {
    const fn = () => {};
    Object.setPrototypeOf(fn, Object.getPrototypeOf(Uint8Array));
    assert(!isTypedArrayConstructor(fn), "arrow function inheriting %TypedArray% should fail");
});

test("Float16Array passes when supported by the runtime", () => {
    const Float16 = (globalThis as any).Float16Array;
    if (typeof Float16 === "function") {
        assert(isTypedArrayConstructor(Float16), "Float16Array should be recognized");
    }
});

test("Abstract %TypedArray% base should fail", () => {
    assert(!isTypedArrayConstructor(Object.getPrototypeOf(Uint8Array)), "%TypedArray% abstract base should fail");
});

test("Float64Array.prototype should fail", () => {
    assert(!isTypedArrayConstructor(Float64Array.prototype), "Float64Array.prototype should fail");
});

test("Bound Float64Array should fail", () => {
    assert(!isTypedArrayConstructor(Float64Array.bind(null)), "bound Float64Array should fail");
});

test("Revoked Proxy wrapping Float64Array should fail without throwing", () => {
    const { proxy: revoked, revoke } = Proxy.revocable(Float64Array, {});
    revoke();
    assert(!isTypedArrayConstructor(revoked), "revoked Proxy(Float64Array) should fail");
});

test("Class with spoofed Float64Array.prototype should fail", () => {
    class FakeCtor {}
    Object.setPrototypeOf(FakeCtor.prototype, Float64Array.prototype);
    assert(!isTypedArrayConstructor(FakeCtor), "class with spoofed instance proto should fail");
});
