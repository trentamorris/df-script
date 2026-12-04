declare const process: any;
import { isSharedArrayBuffer } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ISSHAREDARRAYBUFFER TESTS...");
console.log("=========================================");




try {

    if (typeof SharedArrayBuffer !== "undefined") {
        assert(isSharedArrayBuffer(new SharedArrayBuffer(8)), "SharedArrayBuffer is true");
    }
    assert(!isSharedArrayBuffer(new ArrayBuffer(8)), "ArrayBuffer is not SharedArrayBuffer");
    assert(!isSharedArrayBuffer({ [Symbol.toStringTag]: "SharedArrayBuffer" }), "spoofed is false");
    assert(!isSharedArrayBuffer(null), "null is false");


    console.log(`SUCCESS: All isSharedArrayBuffer tests passed!`);
} catch (err) {
    console.error(`FAILURE: isSharedArrayBuffer test failed!`, err);
    process.exit(1);
}
