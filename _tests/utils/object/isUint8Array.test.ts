import { isUint8Array } from "../../../src/utils/object";
import { assert, test } from "../../testHelper";

console.log("Running utils/object/isUint8Array.test.ts...");

/** 1. Uint8Array is true */
test("1. Uint8Array is true", () => {
    assert(isUint8Array(new Uint8Array(4)), "Uint8Array is true");
    assert(!isUint8Array(new Uint8ClampedArray(4)), "Uint8ClampedArray is not Uint8Array");
    assert(!isUint8Array(new Int8Array(4)), "Int8Array is not Uint8Array");
    assert(!isUint8Array({ [Symbol.toStringTag]: "Uint8Array" }), "spoofed Uint8Array is false");
    assert(!isUint8Array(null), "null is false");
});
