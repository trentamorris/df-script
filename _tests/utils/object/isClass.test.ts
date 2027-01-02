import { isClass } from "../../../src/utils/object";
import { assert, nodeVm as _vm, test } from "../../testHelper";


test("ES6 class declaration is recognized as a class", () => {
    class BaseClass {}
    assert(isClass(BaseClass), "ES6 class is class");
});

test("Extended ES6 subclass is recognized as a class", () => {
    class BaseClass {}
    class SubClass extends BaseClass {}
    assert(isClass(SubClass), "extended ES6 class is class");
});

test("Anonymous class expression is recognized as a class", () => {
    const AnonClass = class {};
    assert(isClass(AnonClass), "anonymous class expression is class");
});

test("Named class expression is recognized as a class", () => {
    const NamedClass = class InnerName {};
    assert(isClass(NamedClass), "named class expression is class");
});

test("Standard function is not a class", () => {
    assert(!isClass(function() {}), "standard function is not class");
});

test("Arrow function is not a class", () => {
    assert(!isClass(() => {}), "arrow function is not class");
});

test("Async function is not a class", () => {
    assert(!isClass(async function() {}), "async function is not class");
});

test("Async arrow function is not a class", () => {
    assert(!isClass(async () => {}), "async arrow function is not class");
});

test("Generator function is not a class", () => {
    assert(!isClass(function*() {}), "generator function is not class");
});

test("Async generator function is not a class", () => {
    assert(!isClass(async function*() {}), "async generator function is not class");
});

test("Object method shorthand is not a class", () => {
    const obj = { method() {} };
    assert(!isClass(obj.method), "object method shorthand is not class");
});

test("Function with class keyword in body or comment is not a class", () => {
    function fakeClass() {
        /* class Fake {} */
        return "class Fake {}";
    }
    assert(!isClass(fakeClass), "function containing class keyword is not class");
});

test("Bound regular function is not a class", () => {
    assert(!isClass((function() {}).bind(null)), "bound regular function is not class");
});

test("Date constructor is recognized as a class", () => {
    assert(isClass(Date), "Date constructor is class");
});

test("Map constructor is recognized as a class", () => {
    assert(isClass(Map), "Map constructor is class");
});

test("Set constructor is recognized as a class", () => {
    assert(isClass(Set), "Set constructor is class");
});

test("Array constructor is recognized as a class", () => {
    assert(isClass(Array), "Array constructor is class");
});

test("Object constructor is recognized as a class", () => {
    assert(isClass(Object), "Object constructor is class");
});

test("Error constructor is recognized as a class", () => {
    assert(isClass(Error), "Error constructor is class");
});

test("TypeError constructor is recognized as a class", () => {
    assert(isClass(TypeError), "TypeError constructor is class");
});

test("RegExp constructor is recognized as a class", () => {
    assert(isClass(RegExp), "RegExp constructor is class");
});

test("Promise constructor is recognized as a class", () => {
    assert(isClass(Promise), "Promise constructor is class");
});

test("WeakMap constructor is recognized as a class", () => {
    assert(isClass(WeakMap), "WeakMap constructor is class");
});

test("WeakSet constructor is recognized as a class", () => {
    assert(isClass(WeakSet), "WeakSet constructor is class");
});

test("ArrayBuffer constructor is recognized as a class", () => {
    assert(isClass(ArrayBuffer), "ArrayBuffer constructor is class");
});

test("Uint8Array constructor is recognized as a class", () => {
    assert(isClass(Uint8Array), "Uint8Array constructor is class");
});

test("DataView constructor is recognized as a class", () => {
    assert(isClass(DataView), "DataView constructor is class");
});

test("URLSearchParams constructor is recognized as a class", () => {
    assert(isClass(URLSearchParams), "URLSearchParams constructor is class");
});

test("Symbol native function is not a class", () => {
    assert(!isClass(Symbol), "Symbol is not class");
});

test("BigInt native function is not a class", () => {
    assert(!isClass(BigInt), "BigInt is not class");
});

test("parseInt native function is not a class", () => {
    assert(!isClass(parseInt), "parseInt is not class");
});

test("Array.isArray native function is not a class", () => {
    assert(!isClass(Array.isArray), "Array.isArray is not class");
});

test("Object.keys native function is not a class", () => {
    assert(!isClass(Object.keys), "Object.keys is not class");
});

test("Math.max native function is not a class", () => {
    assert(!isClass(Math.max), "Math.max is not class");
});

test("Math namespace object is not a class", () => {
    assert(!isClass(Math), "Math is not class");
});

test("JSON namespace object is not a class", () => {
    assert(!isClass(JSON), "JSON is not class");
});

test("Revoked Proxy wrapping a class returns false without throwing", () => {
    const { proxy, revoke } = Proxy.revocable(class {}, {});
    revoke();
    assert(!isClass(proxy), "revoked proxy wrapping class is not class");
});

test("null is not a class", () => {
    assert(!isClass(null), "null is not class");
});

test("undefined is not a class", () => {
    assert(!isClass(undefined), "undefined is not class");
});

test("number primitive is not a class", () => {
    assert(!isClass(123), "number is not class");
});

test("string containing class keyword is not a class", () => {
    assert(!isClass("class Foo {}"), "string containing class keyword is not class");
});

test("plain object is not a class", () => {
    assert(!isClass({}), "plain object is not class");
});

test("array instance is not a class", () => {
    assert(!isClass([]), "array instance is not class");
});

test("String constructor is recognized as a class", () => {
    assert(isClass(String), "String constructor is class");
});

test("Number constructor is recognized as a class", () => {
    assert(isClass(Number), "Number constructor is class");
});

test("Boolean constructor is recognized as a class", () => {
    assert(isClass(Boolean), "Boolean constructor is class");
});

test("Function constructor is recognized as a class", () => {
    assert(isClass(Function), "Function constructor is class");
});

test("WeakRef constructor is recognized as a class", () => {
    assert(isClass(WeakRef), "WeakRef constructor is class");
});

test("FinalizationRegistry constructor is recognized as a class", () => {
    assert(isClass(FinalizationRegistry), "FinalizationRegistry constructor is class");
});

test("Intl.DateTimeFormat constructor is recognized as a class", () => {
    assert(isClass(Intl.DateTimeFormat), "Intl.DateTimeFormat constructor is class");
});

test("URL constructor is recognized as a class", () => {
    assert(isClass(URL), "URL constructor is class");
});

test("Class extending null is recognized as a class", () => {
    class NullSub extends null {}
    assert(isClass(NullSub), "class extending null is class");
});

test("Class with private fields is recognized as a class", () => {
    class WithPrivate {
        #secret = 1;
        getSecret() { return this.#secret; }
    }
    assert(isClass(WithPrivate), "class with private fields is class");
});

test("Cross-realm ES6 class is recognized as a class", () => {
    if (_vm) assert(isClass(_vm.runInNewContext("(class Foo {})")), "cross-realm ES6 class is class");
});

test("Cross-realm Date is recognized as a class", () => {
    if (_vm) assert(isClass(_vm.runInNewContext("Date")), "cross-realm Date is class");
});

test("Cross-realm regular function is not a class", () => {
    if (_vm) assert(!isClass(_vm.runInNewContext("(function() {})")), "cross-realm function is not class");
});

test("Cross-realm Symbol is not a class", () => {
    if (_vm) assert(!isClass(_vm.runInNewContext("Symbol")), "cross-realm Symbol is not class");
});

test("Cross-realm BigInt is not a class", () => {
    if (_vm) assert(!isClass(_vm.runInNewContext("BigInt")), "cross-realm BigInt is not class");
});

test("Proxy constructor has no prototype and is not recognized as a class", () => {
    assert(!isClass(Proxy), "Proxy constructor is not class");
});

test("Bound class is not recognized as a class", () => {
    class Foo {}
    assert(!isClass(Foo.bind(null)), "bound class is not class");
});

test("Live Proxy wrapping a class is recognized as a class", () => {
    class Foo {}
    assert(isClass(new Proxy(Foo, {})), "live Proxy wrapping class is class");
});

test("Proxy with throwing getOwnPropertyDescriptor trap returns false without throwing", () => {
    const throwingProxy = new Proxy(class {}, {
        getOwnPropertyDescriptor() {
            throw new Error("trap threw");
        }
    });
    assert(!isClass(throwingProxy), "Proxy with throwing descriptor trap is not class");
});

test("Class instance method is not a class", () => {
    class Foo {
        instanceMethod() {}
    }
    assert(!isClass(Foo.prototype.instanceMethod), "class instance method is not class");
});

test("Class static method is not a class", () => {
    class Foo {
        static staticMethod() {}
    }
    assert(!isClass(Foo.staticMethod), "class static method is not class");
});

test("Function.prototype is not a class", () => {
    assert(!isClass(Function.prototype), "Function.prototype is not class");
});

test("Function with spoofed own toString is not a class", () => {
    function spoofed() {}
    spoofed.toString = () => "class Fake {}";
    assert(!isClass(spoofed), "function with spoofed toString is not class");
});

test("Arrow function with non-writable own prototype is not a class", () => {
    const arrow = () => {};
    Object.defineProperty(arrow, "prototype", { value: {}, writable: false });
    assert(!isClass(arrow), "non-constructible arrow function with non-writable prototype is not class");
});

test("Abstract %TypedArray% base constructor is not a class", () => {
    assert(!isClass(Object.getPrototypeOf(Uint8Array)), "%TypedArray% is not class");
});

test("Constructible bound function with accessor getter on prototype is not a class", () => {
    const bound = (function () {}).bind(null);
    Object.defineProperty(bound, "prototype", { get: () => ({}), configurable: true });
    assert(!isClass(bound), "constructible function with getter prototype descriptor is not class");
});

test("Class whose constructor always throws is still recognized without invoking constructor", () => {
    class AlwaysThrows {
        constructor() { throw new Error("should never run"); }
    }
    assert(isClass(AlwaysThrows), "isClass must not invoke constructor");
});
