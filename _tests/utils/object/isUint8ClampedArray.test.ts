declare const process: any;
import { isUint8ClampedArray } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ISUINT8CLAMPEDARRAY TESTS...");
console.log("=========================================");




try {

    assert(isUint8ClampedArray(new Uint8ClampedArray(4)), "Uint8ClampedArray is true");
    assert(!isUint8ClampedArray(new Uint8Array(4)), "Uint8Array is not Uint8ClampedArray");
    assert(!isUint8ClampedArray({ [Symbol.toStringTag]: "Uint8ClampedArray" }), "spoofed Uint8ClampedArray is false");
    assert(!isUint8ClampedArray(null), "null is false");


    console.log(`SUCCESS: All isUint8ClampedArray tests passed!`);
} catch (err) {
    console.error(`FAILURE: isUint8ClampedArray test failed!`, err);
    process.exit(1);
}
