import { isPlainObj } from "../../../src/utils/object";
import { assert, nodeVm as _vm, test } from "../../testHelper";

test("Literal {} is a plain object", () => {
    assert(isPlainObj({}), "literal {} is plain obj");
});

test("Populated object literal is a plain object", () => {
    assert(isPlainObj({ a: 1 }), "{ a: 1 } is plain obj");
});

test("Object.create(null) is a plain object", () => {
    assert(isPlainObj(Object.create(null)), "Object.create(null) is plain obj");
});

test("Object.create(Object.prototype) is a plain object", () => {
    assert(isPlainObj(Object.create(Object.prototype)), "Object.create(Object.prototype) is plain obj");
});

test("new Object() is a plain object", () => {
    assert(isPlainObj(new Object()), "new Object is plain obj");
});

test("null is not a plain object", () => {
    assert(!isPlainObj(null), "null is not plain obj");
});

test("undefined is not a plain object", () => {
    assert(!isPlainObj(undefined), "undefined is not plain obj");
});

test("Number primitive is not a plain object", () => {
    assert(!isPlainObj(42), "number is not plain obj");
});

test("String primitive is not a plain object", () => {
    assert(!isPlainObj("str"), "string is not plain obj");
});

test("Boolean primitive is not a plain object", () => {
    assert(!isPlainObj(true), "boolean is not plain obj");
});

test("BigInt primitive is not a plain object", () => {
    assert(!isPlainObj(BigInt(1)), "bigint is not plain obj");
});

test("Symbol primitive is not a plain object", () => {
    assert(!isPlainObj(Symbol("s")), "symbol is not plain obj");
});

test("Regular function is not a plain object", () => {
    assert(!isPlainObj(function () {}), "function is not plain obj");
});

test("Arrow function is not a plain object", () => {
    assert(!isPlainObj(() => {}), "arrow function is not plain obj");
});

test("Array is not a plain object", () => {
    assert(!isPlainObj([]), "array is not plain obj");
});

test("Date is not a plain object", () => {
    assert(!isPlainObj(new Date()), "Date is not plain obj");
});

test("RegExp is not a plain object", () => {
    assert(!isPlainObj(/abc/), "RegExp is not plain obj");
});

test("Map is not a plain object", () => {
    assert(!isPlainObj(new Map()), "Map is not plain obj");
});

test("Set is not a plain object", () => {
    assert(!isPlainObj(new Set()), "Set is not plain obj");
});

test("WeakMap is not a plain object", () => {
    assert(!isPlainObj(new WeakMap()), "WeakMap is not plain obj");
});

test("WeakSet is not a plain object", () => {
    assert(!isPlainObj(new WeakSet()), "WeakSet is not plain obj");
});

test("Error is not a plain object", () => {
    assert(!isPlainObj(new Error("err")), "Error is not plain obj");
});

test("Promise is not a plain object", () => {
    assert(!isPlainObj(Promise.resolve()), "Promise is not plain obj");
});

test("ArrayBuffer is not a plain object", () => {
    assert(!isPlainObj(new ArrayBuffer(8)), "ArrayBuffer is not plain obj");
});

test("Uint8Array is not a plain object", () => {
    assert(!isPlainObj(new Uint8Array(4)), "Uint8Array is not plain obj");
});

test("Int32Array is not a plain object", () => {
    assert(!isPlainObj(new Int32Array(2)), "Int32Array is not plain obj");
});

test("URLSearchParams is not a plain object", () => {
    assert(!isPlainObj(new URLSearchParams()), "URLSearchParams is not plain obj");
});

test("Boxed String is not a plain object", () => {
    assert(!isPlainObj(new String("a")), "boxed String is not plain obj");
});

test("Boxed Number is not a plain object", () => {
    assert(!isPlainObj(new Number(1)), "boxed Number is not plain obj");
});

test("Boxed Boolean is not a plain object", () => {
    assert(!isPlainObj(new Boolean(true)), "boxed Boolean is not plain obj");
});

test("Boxed BigInt is not a plain object", () => {
    assert(!isPlainObj(Object(1n)), "boxed BigInt is not plain obj");
});

test("Boxed Symbol is not a plain object", () => {
    assert(!isPlainObj(Object(Symbol("s"))), "boxed Symbol is not plain obj");
});

test("Class instance is not a plain object", () => {
    class MyClass {}
    assert(!isPlainObj(new MyClass()), "class instance is not plain obj");
});

test("Subclass instance is not a plain object", () => {
    class MyClass {}
    class SubClass extends MyClass {}
    assert(!isPlainObj(new SubClass()), "subclass instance is not plain obj");
});

test("Object.create(customProto) is not a plain object", () => {
    const customProto = { greet() {} };
    assert(!isPlainObj(Object.create(customProto)), "Object.create(customProto) is not plain obj");
});

test("Host-like object with custom prototype is not plain", () => {
    const HostProto = Object.create(Object.prototype, {
        [Symbol.toStringTag]: { value: "HTMLDivElement" }
    });
    const hostLikeObj = Object.create(HostProto);
    assert(!isPlainObj(hostLikeObj), "Host-like object with custom prototype is not plain");
});

test("Cross-realm plain object is plain when vm is available", () => {
    if (_vm) assert(isPlainObj(_vm.runInNewContext("({})")), "cross-realm plain object is plain obj");
});

test("Spoofed prototype with null parent and own constructor Object missing isPrototypeOf and toString is not plain", () => {
    const fakeProto = Object.assign(Object.create(null), { constructor: Object });
    const spoofed = Object.create(fakeProto);
    assert(!isPlainObj(spoofed), "spoofed prototype missing isPrototypeOf and toString is not plain obj");
});

test("Spoofed prototype with isPrototypeOf but missing toString is not plain", () => {
    const fakeProto = Object.assign(Object.create(null), {
        constructor: Object,
        isPrototypeOf: Object.prototype.isPrototypeOf
    });
    const spoofed = Object.create(fakeProto);
    assert(!isPlainObj(spoofed), "spoofed prototype missing toString is not plain obj");
});

test("Spoofed prototype with isPrototypeOf and toString as a getter is not plain", () => {
    const fakeProto = Object.create(null, {
        constructor: { value: Object },
        isPrototypeOf: { value: Object.prototype.isPrototypeOf },
        toString: {
            get() {
                return Object.prototype.toString;
            }
        }
    });
    const spoofed = Object.create(fakeProto);
    assert(!isPlainObj(spoofed), "spoofed prototype with toString getter is not plain obj");
});

test("Spoofed prototype with toString and isPrototypeOf but non-Object or inherited constructor is not plain", () => {
    const fakeProtoNonObjCtor = Object.assign(Object.create(null), {
        constructor: class FakeObject {},
        isPrototypeOf: Object.prototype.isPrototypeOf,
        toString: Object.prototype.toString
    });
    assert(!isPlainObj(Object.create(fakeProtoNonObjCtor)), "spoofed prototype with non-Object constructor is not plain obj");

    const fakeProtoNoOwnCtor = Object.assign(Object.create(null), {
        isPrototypeOf: Object.prototype.isPrototypeOf,
        toString: Object.prototype.toString
    });
    assert(!isPlainObj(Object.create(fakeProtoNoOwnCtor)), "spoofed prototype without own constructor is not plain obj");
});

test("Plain object with own Symbol.toStringTag or throwing Symbol.toStringTag getter is not plain", () => {
    const tagged = { [Symbol.toStringTag]: "Custom" };
    assert(!isPlainObj(tagged), "plain object with own Symbol.toStringTag is not plain obj");

    const throwingTag = Object.defineProperty({}, Symbol.toStringTag, {
        get() {
            throw new Error("toStringTag getter threw");
        }
    });
    assert(!isPlainObj(throwingTag), "plain object with throwing Symbol.toStringTag getter is not plain obj");

    const nullProtoTagged = Object.create(null);
    nullProtoTagged[Symbol.toStringTag] = "Custom";
    assert(!isPlainObj(nullProtoTagged), "Object.create(null) with own Symbol.toStringTag is not plain obj");
});

test("Proxy wrapping a plain object, revoked proxy, and throwing getPrototypeOf trap", () => {
    const plainProxy = new Proxy({ a: 1 }, {});
    assert(isPlainObj(plainProxy), "Proxy wrapping a plain object is plain obj");

    const { proxy: revoked, revoke } = Proxy.revocable({}, {});
    revoke();
    assert(!isPlainObj(revoked), "revoked Proxy is not plain obj");

    const throwingProxy = new Proxy({}, {
        getPrototypeOf() {
            throw new Error("getPrototypeOf trap threw");
        }
    });
    assert(!isPlainObj(throwingProxy), "Proxy with throwing getPrototypeOf trap is not plain obj");
});

test("Plain object with own constructor property shadowing Object.prototype.constructor is still plain", () => {
    const obj = { constructor: class Foo {} };
    assert(isPlainObj(obj), "plain object with own constructor property is plain obj");
});

test("Math is not a plain object", () => {
    assert(!isPlainObj(Math), "Math is not plain obj");
});

test("JSON is not a plain object", () => {
    assert(!isPlainObj(JSON), "JSON is not plain obj");
});

test("Reflect is not a plain object", () => {
    assert(!isPlainObj(Reflect), "Reflect is not plain obj");
});

test("Intl is not a plain object", () => {
    assert(!isPlainObj(Intl), "Intl is not plain obj");
});

test("globalThis is not a plain object", () => {
    assert(!isPlainObj(globalThis), "globalThis is not plain obj");
});

test("Atomics is not a plain object", () => {
    if (typeof Atomics !== "undefined") {
        assert(!isPlainObj(Atomics), "Atomics is not plain obj");
    }
});

test("Sloppy arguments object is not a plain object", () => {
    const sloppyArgs = (function () { return arguments; })();
    assert(!isPlainObj(sloppyArgs), "sloppy arguments is not plain obj");
});

test("Strict arguments object is not a plain object", () => {
    const strictArgs = (function () { "use strict"; return arguments; })();
    assert(!isPlainObj(strictArgs), "strict arguments is not plain obj");
});

test("Frozen plain object is still plain", () => {
    assert(isPlainObj(Object.freeze({ a: 1 })), "frozen plain obj is plain");
});

test("Sealed plain object is still plain", () => {
    assert(isPlainObj(Object.seal({ a: 1 })), "sealed plain obj is plain");
});

test("Non-extensible plain object is still plain", () => {
    assert(isPlainObj(Object.preventExtensions({ a: 1 })), "non-extensible plain obj is plain");
});

test("Literal __proto__: null object is still plain", () => {
    assert(isPlainObj({ __proto__: null }), "literal __proto__: null is plain");
});

test("Plain object with own computed __proto__ property is still plain", () => {
    assert(isPlainObj({ ["__proto__"]: 123 }), "own computed __proto__ property is plain");
});

test("Plain object with symbol key is still plain", () => {
    assert(isPlainObj({ [Symbol("k")]: 1 }), "plain obj with symbol key is plain");
});

test("Plain object with throwing own getter is still plain", () => {
    const withThrowingGetter = Object.defineProperty({}, "boom", {
        get() { throw new Error("should not be read"); }
    });
    assert(isPlainObj(withThrowingGetter), "plain obj with throwing own getter is plain");
});

test("Plain object shadowing Object.prototype methods is still plain", () => {
    const shadowedProtoMethods = {
        toString: null,
        valueOf: 123,
        hasOwnProperty: () => false,
        isPrototypeOf: "nope"
    };
    assert(isPlainObj(shadowedProtoMethods), "plain obj shadowing Object.prototype methods is plain");
});

test("Generator object is not a plain object", () => {
    function* genFn() { yield 1; }
    assert(!isPlainObj(genFn()), "generator object is not plain obj");
});

test("Array iterator is not a plain object", () => {
    assert(!isPlainObj([][Symbol.iterator]()), "Array iterator is not plain obj");
});

test("DataView is not a plain object", () => {
    assert(!isPlainObj(new DataView(new ArrayBuffer(8))), "DataView is not plain obj");
});

test("URL is not a plain object", () => {
    assert(!isPlainObj(new URL("https://example.com")), "URL is not plain obj");
});

test("Class instance reparented to Object.prototype is plain", () => {
    class Box {}
    assert(isPlainObj(Object.setPrototypeOf(new Box(), Object.prototype)), "reparented class instance is plain obj");
});

test("Plain object reparented to custom prototype is not plain", () => {
    class Box {}
    assert(!isPlainObj(Object.setPrototypeOf({}, Box.prototype)), "plain obj reparented to Box.prototype is not plain obj");
});

test("Array reparented to Object.prototype is not plain", () => {
    assert(!isPlainObj(Object.setPrototypeOf([], Object.prototype)), "Array reparented to Object.prototype is not plain obj");
});

test("Cross-realm Math is not a plain object", () => {
    if (_vm) assert(!isPlainObj(_vm.runInNewContext("Math")), "cross-realm Math is not plain obj");
});

test("Cross-realm JSON is not a plain object", () => {
    if (_vm) assert(!isPlainObj(_vm.runInNewContext("JSON")), "cross-realm JSON is not plain obj");
});

test("Cross-realm Object.create(null) is a plain object", () => {
    if (_vm) assert(isPlainObj(_vm.runInNewContext("Object.create(null)")), "cross-realm Object.create(null) is plain obj");
});

test("Cross-realm Array is not a plain object", () => {
    if (_vm) assert(!isPlainObj(_vm.runInNewContext("[]")), "cross-realm Array is not plain obj");
});

test("Cross-realm Date is not a plain object", () => {
    if (_vm) assert(!isPlainObj(_vm.runInNewContext("new Date()")), "cross-realm Date is not plain obj");
});

test("Cross-realm RegExp is not a plain object", () => {
    if (_vm) assert(!isPlainObj(_vm.runInNewContext("/abc/")), "cross-realm RegExp is not plain obj");
});

test("Cross-realm Map is not a plain object", () => {
    if (_vm) assert(!isPlainObj(_vm.runInNewContext("new Map()")), "cross-realm Map is not plain obj");
});

test("Cross-realm class instance is not a plain object", () => {
    if (_vm) assert(!isPlainObj(_vm.runInNewContext("new (class A {})()")), "cross-realm class instance is not plain obj");
});

test("Proxy wrapping an Array is not a plain object", () => {
    assert(!isPlainObj(new Proxy([], {})), "Proxy wrapping Array is not plain obj");
});

test("Proxy wrapping an Array with spoofed getPrototypeOf is not a plain object", () => {
    const spoofedProtoProxy = new Proxy([], {
        getPrototypeOf() {
            return Object.prototype;
        }
    });
    assert(!isPlainObj(spoofedProtoProxy), "Proxy wrapping Array spoofing getPrototypeOf is not plain obj");
});

test("Spoofed prototype with constructor getter is not a plain object", () => {
    const fakeProto = Object.create(null, {
        isPrototypeOf: { value: Object.prototype.isPrototypeOf },
        toString: { value: Object.prototype.toString },
        constructor: { get() { return Object; } }
    });
    assert(!isPlainObj(Object.create(fakeProto)), "spoofed prototype with constructor getter is not plain obj");
});
