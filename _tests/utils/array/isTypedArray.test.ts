import { test } from "../../testHelper";
import { isTypedArray } from "../../../src/utils/array";

console.log("Running utils/array/isTypedArray.test.ts...");

/** 1. Typed arrays return true */
test("1. Typed arrays return true", () => {
    if (!isTypedArray(new Uint8Array(2))) throw new Error("Uint8Array failed");
    if (!isTypedArray(new Int32Array(4))) throw new Error("Int32Array failed");
    if (!isTypedArray(new Float64Array(1))) throw new Error("Float64Array failed");
    if (!isTypedArray(new BigInt64Array(1))) throw new Error("BigInt64Array failed");
});

/** 2. Regular arrays, DataView, and non-array values return false */
test("2. Regular arrays, DataView, and non-array values return false", () => {
    if (isTypedArray([])) throw new Error("Array should not be typed array");
    if (isTypedArray(new DataView(new ArrayBuffer(8)))) throw new Error("DataView should not be typed array");
    if (isTypedArray(null)) throw new Error("null should not be typed array");
    if (isTypedArray(undefined)) throw new Error("undefined should not be typed array");
    if (isTypedArray(42)) throw new Error("scalar should not be typed array");
    if (isTypedArray({ length: 2 })) throw new Error("array-like object should not be typed array");
});
