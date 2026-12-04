declare const process: any;
import { isArrayBuffer } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ISARRAYBUFFER TESTS...");
console.log("=========================================");




try {

    assert(isArrayBuffer(new ArrayBuffer(8)), "new ArrayBuffer is ArrayBuffer");
    assert(!isArrayBuffer(new Uint8Array(8)), "Uint8Array is not ArrayBuffer");
    assert(!isArrayBuffer({ [Symbol.toStringTag]: "ArrayBuffer" }), "spoofed ArrayBuffer is not ArrayBuffer");
    assert(!isArrayBuffer(null), "null is not ArrayBuffer");


    console.log(`SUCCESS: All isArrayBuffer tests passed!`);
} catch (err) {
    console.error(`FAILURE: isArrayBuffer test failed!`, err);
    process.exit(1);
}
