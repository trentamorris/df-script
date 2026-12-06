import { isBinaryObj } from "../../../src/utils/binary";

console.log("Running utils/binary/isBinaryObj.test.ts...");

/** 1. Binary object types are accepted */
{
    if (!isBinaryObj(new Uint8Array(4))) throw new Error("Uint8Array should be binary object");
    if (!isBinaryObj(new Uint8ClampedArray(4))) throw new Error("Uint8ClampedArray should be binary object");
    if (!isBinaryObj(new ArrayBuffer(8))) throw new Error("ArrayBuffer should be binary object");
    if (!isBinaryObj(new DataView(new ArrayBuffer(8)))) throw new Error("DataView should not fail");
}

/** 2. SharedArrayBuffer is accepted when available */
{
    if (typeof SharedArrayBuffer !== "undefined") {
        if (!isBinaryObj(new SharedArrayBuffer(8))) throw new Error("SharedArrayBuffer should be binary object");
    }
}

/** 3. Non-binary values are rejected */
{
    if (isBinaryObj(null)) throw new Error("null is not binary obj");
    if (isBinaryObj(undefined)) throw new Error("undefined is not binary obj");
    if (isBinaryObj("hello")) throw new Error("string is not binary obj");
    if (isBinaryObj([1, 2, 3])) throw new Error("array is not binary obj");
    if (isBinaryObj({})) throw new Error("Plain object is not binary obj");
}

/** 4. Non-Uint8 typed arrays are rejected */
{
    if (isBinaryObj(new Float32Array(4))) throw new Error("Float32Array is not Uint8Array binary obj");
    if (isBinaryObj(new Int32Array(4))) throw new Error("Int32Array is not Uint8Array binary obj");
}
