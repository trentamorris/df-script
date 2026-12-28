import { isUint8ClampedArray } from "../../../src/utils/object";
import { assert, test } from "../../testHelper";

console.log("Running utils/object/isUint8ClampedArray.test.ts...");

/** 1. Uint8ClampedArray is true */
test("1. Uint8ClampedArray is true", () => {
    assert(isUint8ClampedArray(new Uint8ClampedArray(4)), "Uint8ClampedArray is true");
    assert(!isUint8ClampedArray(new Uint8Array(4)), "Uint8Array is not Uint8ClampedArray");
    assert(!isUint8ClampedArray({ [Symbol.toStringTag]: "Uint8ClampedArray" }), "spoofed Uint8ClampedArray is false");
    assert(!isUint8ClampedArray(null), "null is false");
});
