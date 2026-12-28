import { isObj } from "../../../src/utils/object";
import { assert, test } from "../../testHelper";

console.log("Running utils/object/isObj.test.ts...");

/** 1. Null, undefined, and primitives are not isObj */
test("1. Null, undefined, and primitives are not isObj", () => {
    assert(!isObj(null), "null is not isObj");
    assert(!isObj(undefined), "undefined is not isObj");
    assert(!isObj(42), "number is not isObj");
    assert(!isObj("abc"), "string is not isObj");
    assert(!isObj(true), "boolean is not isObj");
    assert(!isObj(Symbol("test")), "symbol is not isObj");
    assert(!isObj(100n), "bigint is not isObj");
});

/** 2. Array is excluded from isObj */
test("2. Array is excluded from isObj", () => {
    assert(!isObj([]), "array is excluded from isObj");
});

/** 3. Plain object and Date are recognized as isObj */
test("3. Plain object and Date are recognized as isObj", () => {
    assert(isObj({}), "plain object is isObj");
    assert(isObj(new Date()), "Date is isObj");
});

/** 4. Proxy is recognized as isObj without triggering throwing property get traps */
test("4. Proxy is recognized as isObj without triggering throwing property get traps", () => {
    const bombHandler: ProxyHandler<any> = {
        get() { throw new Error("TRAP: property get attempted!"); },
        has() { throw new Error("TRAP: 'in' operator attempted!"); },
        getPrototypeOf() { return Object.prototype; },
        getOwnPropertyDescriptor() { throw new Error("TRAP: getOwnPropertyDescriptor attempted!"); }
    };
    const proxyBomb = new Proxy({}, bombHandler);
    assert(isObj(proxyBomb), "Proxy is recognized as isObj without triggering throwing property get traps");
});
