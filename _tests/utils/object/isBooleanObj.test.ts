declare const process: any;
import { isBooleanObj } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ISBOOLEANOBJ TESTS...");
console.log("=========================================");




try {

    assert(isBooleanObj(Object(true)), "Object(true) is BooleanObj");
    assert(!isBooleanObj(true), "primitive boolean is not BooleanObj");
    assert(!isBooleanObj({ [Symbol.toStringTag]: "Boolean" }), "spoofed Boolean is not BooleanObj");
    assert(!isBooleanObj(null), "null is not BooleanObj");


    console.log(`SUCCESS: All isBooleanObj tests passed!`);
} catch (err) {
    console.error(`FAILURE: isBooleanObj test failed!`, err);
    process.exit(1);
}
