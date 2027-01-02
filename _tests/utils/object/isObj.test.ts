import { isObj } from "../../../src/utils/object";
import { assert, test } from "../../testHelper";


test("null is not isObj", () => {
    assert(!isObj(null), "null is not isObj");
});

test("undefined is not isObj", () => {
    assert(!isObj(undefined), "undefined is not isObj");
});

test("number primitive is not isObj", () => {
    assert(!isObj(42), "number is not isObj");
});

test("string primitive is not isObj", () => {
    assert(!isObj("abc"), "string is not isObj");
});

test("boolean primitive is not isObj", () => {
    assert(!isObj(true), "boolean is not isObj");
});

test("symbol primitive is not isObj", () => {
    assert(!isObj(Symbol("test")), "symbol is not isObj");
});

test("bigint primitive is not isObj", () => {
    assert(!isObj(100n), "bigint is not isObj");
});

test("Array is excluded from isObj", () => {
    assert(!isObj([]), "array is excluded from isObj");
});

test("Plain object is recognized as isObj", () => {
    assert(isObj({}), "plain object is isObj");
});

test("Date is recognized as isObj", () => {
    assert(isObj(new Date()), "Date is isObj");
});

test("Function is not isObj", () => {
    assert(!isObj(() => {}), "function is not isObj");
});

test("Class constructor is not isObj", () => {
    class Foo {}
    assert(!isObj(Foo), "class constructor is not isObj");
});

test("Object.create(null) is recognized as isObj", () => {
    assert(isObj(Object.create(null)), "Object.create(null) is isObj");
});

test("Array-like plain object is recognized as isObj", () => {
    assert(isObj({ length: 2, 0: "a", 1: "b" }), "array-like plain object is isObj");
});

test("Proxy is recognized as isObj without triggering throwing traps", () => {
    const bombHandler: ProxyHandler<any> = {
        get() { throw new Error("TRAP: property get attempted!"); },
        has() { throw new Error("TRAP: 'in' operator attempted!"); },
        getPrototypeOf() { throw new Error("TRAP: getPrototypeOf attempted!"); },
        getOwnPropertyDescriptor() { throw new Error("TRAP: getOwnPropertyDescriptor attempted!"); }
    };
    const proxyBomb = new Proxy({}, bombHandler);
    assert(isObj(proxyBomb), "Proxy is recognized as isObj without triggering throwing traps");
});
