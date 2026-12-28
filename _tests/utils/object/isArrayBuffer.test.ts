import { isArrayBuffer } from "../../../src/utils/object";
import { assert, test } from "../../testHelper";

console.log("Running utils/object/isArrayBuffer.test.ts...");

/** 1. new ArrayBuffer is ArrayBuffer */
test("1. new ArrayBuffer is ArrayBuffer", () => {
    assert(isArrayBuffer(new ArrayBuffer(8)), "new ArrayBuffer is ArrayBuffer");
    assert(!isArrayBuffer(new Uint8Array(8)), "Uint8Array is not ArrayBuffer");
    assert(!isArrayBuffer({ [Symbol.toStringTag]: "ArrayBuffer" }), "spoofed ArrayBuffer is not ArrayBuffer");
    assert(!isArrayBuffer(null), "null is not ArrayBuffer");
});
