import { unboxPrimitiveObj } from "../../../src/utils/object";
import { assert, assertEqual, nodeVm as _vm, test } from "../../testHelper";


test("unboxes boxed number", () => {
    assertEqual(unboxPrimitiveObj(Object(123)), 123, "unboxes number");
});

test("unboxes boxed string", () => {
    assertEqual(unboxPrimitiveObj(Object("abc")), "abc", "unboxes string");
});

test("unboxes boxed boolean", () => {
    assertEqual(unboxPrimitiveObj(Object(true)), true, "unboxes boolean");
});

test("unboxes boxed bigint", () => {
    assertEqual(unboxPrimitiveObj(Object(100n)), 100n, "unboxes bigint");
});

test("unboxes boxed symbol", () => {
    const sym = Symbol("s");
    assert(unboxPrimitiveObj(Object(sym)) === sym, "unboxes symbol");
});

test("primitive number and null returned as-is", () => {
    assertEqual(unboxPrimitiveObj(123), 123, "primitive number returned as-is");
    assertEqual(unboxPrimitiveObj(null), null, "null returned as-is");
});

test("plain object returned as-is", () => {
    const plain = { a: 1 };
    assert(unboxPrimitiveObj(plain) === plain, "plain object returned as-is");
});

test("plain object with custom valueOf is returned as-is", () => {
    const obj = { valueOf: () => 42 };
    assert(unboxPrimitiveObj(obj) === obj, "plain object with custom valueOf returned as-is");
});

test("plain object spoofing Symbol.toStringTag Number is returned as-is", () => {
    const obj = { [Symbol.toStringTag]: "Number" };
    assert(unboxPrimitiveObj(obj) === obj, "spoofed Number tag returned as-is");
});

test("plain object spoofing Symbol.toStringTag String is returned as-is", () => {
    const obj = { [Symbol.toStringTag]: "String" };
    assert(unboxPrimitiveObj(obj) === obj, "spoofed String tag returned as-is");
});

test("plain object spoofing Symbol.toStringTag Boolean is returned as-is", () => {
    const obj = { [Symbol.toStringTag]: "Boolean" };
    assert(unboxPrimitiveObj(obj) === obj, "spoofed Boolean tag returned as-is");
});

test("plain object spoofing Symbol.toStringTag BigInt is returned as-is", () => {
    const obj = { [Symbol.toStringTag]: "BigInt" };
    assert(unboxPrimitiveObj(obj) === obj, "spoofed BigInt tag returned as-is");
});

test("plain object spoofing Symbol.toStringTag Symbol is returned as-is", () => {
    const obj = { [Symbol.toStringTag]: "Symbol" };
    assert(unboxPrimitiveObj(obj) === obj, "spoofed Symbol tag returned as-is");
});

test("boxed Number with throwing own valueOf still unboxes", () => {
    const boxed = Object.assign(new Number(7), { valueOf() { throw new Error("boom"); } });
    assertEqual(unboxPrimitiveObj(boxed), 7, "unboxes despite throwing own valueOf");
});

test("unboxes boxed zero", () => {
    assert(Object.is(unboxPrimitiveObj(new Number(0)), 0), "unboxes 0");
});

test("unboxes boxed negative zero", () => {
    assert(Object.is(unboxPrimitiveObj(new Number(-0)), -0), "unboxes -0");
});

test("unboxes boxed NaN", () => {
    assert(Number.isNaN(unboxPrimitiveObj(new Number(NaN))), "unboxes NaN");
});

test("unboxes boxed Infinity", () => {
    assertEqual(unboxPrimitiveObj(new Number(Infinity)), Infinity, "unboxes Infinity");
});

test("unboxes boxed empty string", () => {
    assertEqual(unboxPrimitiveObj(new String("")), "", "unboxes empty string");
});

test("unboxes boxed false boolean", () => {
    assertEqual(unboxPrimitiveObj(new Boolean(false)), false, "unboxes false");
});

test("boxed Number with overridden Symbol.toStringTag is returned as-is", () => {
    const boxed = Object.assign(new Number(1), { [Symbol.toStringTag]: "Custom" });
    assert(unboxPrimitiveObj(boxed) === boxed, "overridden tag returns boxed object as-is");
});

test("undefined returned as-is", () => {
    assertEqual(unboxPrimitiveObj(undefined), undefined, "undefined returned as-is");
});

test("function returned as-is", () => {
    const fn = () => 1;
    assert(unboxPrimitiveObj(fn) === fn, "function returned as-is");
});

test("Object.create(null) returned as-is", () => {
    const obj = Object.create(null);
    assert(unboxPrimitiveObj(obj) === obj, "null-proto object returned as-is");
});

test("Date returned as-is", () => {
    const d = new Date();
    assert(unboxPrimitiveObj(d) === d, "Date returned as-is");
});

test("Array returned as-is", () => {
    const arr = [1, 2];
    assert(unboxPrimitiveObj(arr) === arr, "Array returned as-is");
});

test("RegExp returned as-is", () => {
    const re = /abc/;
    assert(unboxPrimitiveObj(re) === re, "RegExp returned as-is");
});

test("Map returned as-is", () => {
    const m = new Map();
    assert(unboxPrimitiveObj(m) === m, "Map returned as-is");
});

test("Set returned as-is", () => {
    const s = new Set();
    assert(unboxPrimitiveObj(s) === s, "Set returned as-is");
});

test("class instance returned as-is", () => {
    class Box {}
    const b = new Box();
    assert(unboxPrimitiveObj(b) === b, "class instance returned as-is");
});

test("cross-realm boxed Number unboxes", () => {
    if (_vm) assertEqual(unboxPrimitiveObj(_vm.runInNewContext("new Number(42)")), 42, "unboxes cross-realm Number");
});

test("Proxy wrapping a boxed Number is returned as-is", () => {
    const p = new Proxy(new Number(1), {});
    assert(unboxPrimitiveObj(p) === p, "Proxy wrapping boxed Number returned as-is");
});

test("subclass of Number unboxes", () => {
    class MyNum extends Number {}
    assertEqual(unboxPrimitiveObj(new MyNum(5)), 5, "unboxes Number subclass");
});

test("subclass of String unboxes", () => {
    class MyStr extends String {}
    assertEqual(unboxPrimitiveObj(new MyStr("hi")), "hi", "unboxes String subclass");
});

test("subclass of Boolean unboxes", () => {
    class MyBool extends Boolean {}
    assertEqual(unboxPrimitiveObj(new MyBool(true)), true, "unboxes Boolean subclass");
});

test("boxed Number reparented to null prototype still unboxes", () => {
    const reparented = Object.setPrototypeOf(new Number(9), null);
    assertEqual(unboxPrimitiveObj(reparented), 9, "unboxes null-proto boxed Number");
});

test("throwing Symbol.toStringTag getter returns input without throwing", () => {
    const throwingTag = Object.defineProperty({}, Symbol.toStringTag, {
        get() { throw new Error("tag threw"); }
    });
    assert(unboxPrimitiveObj(throwingTag) === throwingTag, "throwing Symbol.toStringTag returned as-is");
});

test("boxed -Infinity unboxes", () => {
    assertEqual(unboxPrimitiveObj(new Number(-Infinity)), -Infinity, "unboxes -Infinity");
});

test("boxed 0n unboxes", () => {
    assertEqual(unboxPrimitiveObj(Object(0n)), 0n, "unboxes 0n");
});

test("cross-realm boxed String unboxes", () => {
    if (_vm) assertEqual(unboxPrimitiveObj(_vm.runInNewContext("new String('hi')")), "hi", "unboxes cross-realm String");
});

test("cross-realm boxed Boolean unboxes", () => {
    if (_vm) assertEqual(unboxPrimitiveObj(_vm.runInNewContext("new Boolean(false)")), false, "unboxes cross-realm Boolean");
});

test("cross-realm boxed BigInt unboxes", () => {
    if (_vm) assertEqual(unboxPrimitiveObj(_vm.runInNewContext("Object(7n)")), 7n, "unboxes cross-realm BigInt");
});

test("cross-realm boxed Symbol unboxes with exact identity", () => {
    if (_vm) {
        const [boxed, sym] = _vm.runInNewContext("(() => { const s = Symbol('x'); return [Object(s), s]; })()");
        assert(unboxPrimitiveObj(boxed) === sym, "unboxes cross-realm Symbol with exact identity");
    }
});

test("Number.prototype is returned as-is", () => {
    assert(unboxPrimitiveObj(Number.prototype) === Number.prototype, "Number.prototype returned as-is");
});

test("String.prototype is returned as-is", () => {
    assert(unboxPrimitiveObj(String.prototype) === String.prototype, "String.prototype returned as-is");
});

test("Boolean.prototype is returned as-is", () => {
    assert(unboxPrimitiveObj(Boolean.prototype) === Boolean.prototype, "Boolean.prototype returned as-is");
});

test("revoked Proxy is returned as-is without throwing", () => {
    const { proxy, revoke } = Proxy.revocable(new Number(1), {});
    revoke();
    assert(unboxPrimitiveObj(proxy) === proxy, "revoked Proxy returned as-is");
});

test("BigInt.prototype is returned as-is", () => {
    assert(unboxPrimitiveObj(BigInt.prototype) === BigInt.prototype, "BigInt.prototype returned as-is");
});

test("Symbol.prototype is returned as-is", () => {
    assert(unboxPrimitiveObj(Symbol.prototype) === Symbol.prototype, "Symbol.prototype returned as-is");
});

test("Object.create(Number.prototype) without internal slot is returned as-is", () => {
    const fake = Object.create(Number.prototype);
    assert(unboxPrimitiveObj(fake) === fake, "Object.create(Number.prototype) returned as-is");
});
