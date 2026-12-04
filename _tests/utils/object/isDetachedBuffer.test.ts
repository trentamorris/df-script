declare const process: any;
import { isDetachedBuffer } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ISDETACHEDBUFFER TESTS...");
console.log("=========================================");




try {

    const ab = new ArrayBuffer(8);
    assert(!isDetachedBuffer(ab), "fresh ArrayBuffer is not detached");
    assert(!isDetachedBuffer(null), "null is not detached buffer");
    assert(!isDetachedBuffer({}), "plain object is not detached buffer");


    console.log(`SUCCESS: All isDetachedBuffer tests passed!`);
} catch (err) {
    console.error(`FAILURE: isDetachedBuffer test failed!`, err);
    process.exit(1);
}
