declare const process: any;
import { isStringObj } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ISSTRINGOBJ TESTS...");
console.log("=========================================");




try {

    assert(isStringObj(Object("hello")), "Object('hello') is StringObj");
    assert(!isStringObj("hello"), "primitive string is not StringObj");
    assert(!isStringObj({ [Symbol.toStringTag]: "String" }), "spoofed String is not StringObj");
    assert(!isStringObj(null), "null is not StringObj");


    console.log(`SUCCESS: All isStringObj tests passed!`);
} catch (err) {
    console.error(`FAILURE: isStringObj test failed!`, err);
    process.exit(1);
}
