declare const process: any;
import { isUint8Array } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ISUINT8ARRAY TESTS...");
console.log("=========================================");




try {

    assert(isUint8Array(new Uint8Array(4)), "Uint8Array is true");
    assert(!isUint8Array(new Uint8ClampedArray(4)), "Uint8ClampedArray is not Uint8Array");
    assert(!isUint8Array(new Int8Array(4)), "Int8Array is not Uint8Array");
    assert(!isUint8Array({ [Symbol.toStringTag]: "Uint8Array" }), "spoofed Uint8Array is false");
    assert(!isUint8Array(null), "null is false");


    console.log(`SUCCESS: All isUint8Array tests passed!`);
} catch (err) {
    console.error(`FAILURE: isUint8Array test failed!`, err);
    process.exit(1);
}
