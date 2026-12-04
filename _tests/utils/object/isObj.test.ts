declare const process: any;
import { isObj } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ISOBJ TESTS...");
console.log("=========================================");




try {

    assert(!isObj(null), "null is not isObj");
    assert(!isObj(undefined), "undefined is not isObj");
    assert(!isObj(42), "number is not isObj");
    assert(!isObj("abc"), "string is not isObj");
    assert(!isObj(true), "boolean is not isObj");
    assert(!isObj(Symbol("test")), "symbol is not isObj");
    assert(!isObj(100n), "bigint is not isObj");
    assert(!isObj([]), "array is excluded from isObj");
    assert(isObj({}), "plain object is isObj");
    assert(isObj(new Date()), "Date is isObj");

    const bombHandler: ProxyHandler<any> = {
        get() { throw new Error("TRAP: property get attempted!"); },
        has() { throw new Error("TRAP: 'in' operator attempted!"); },
        getPrototypeOf() { return Object.prototype; },
        getOwnPropertyDescriptor() { throw new Error("TRAP: getOwnPropertyDescriptor attempted!"); }
    };
    const proxyBomb = new Proxy({}, bombHandler);
    assert(isObj(proxyBomb), "Proxy is recognized as isObj without triggering throwing property get traps");


    console.log(`SUCCESS: All isObj tests passed!`);
} catch (err) {
    console.error(`FAILURE: isObj test failed!`, err);
    process.exit(1);
}
