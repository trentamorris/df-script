declare const process: any;
import { isNumberObj } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ISNUMBEROBJ TESTS...");
console.log("=========================================");




try {

    assert(isNumberObj(Object(123)), "Object(123) is NumberObj");
    assert(!isNumberObj(123), "primitive number is not NumberObj");
    assert(!isNumberObj({ [Symbol.toStringTag]: "Number" }), "spoofed Number is not NumberObj");
    assert(!isNumberObj(null), "null is not NumberObj");


    console.log(`SUCCESS: All isNumberObj tests passed!`);
} catch (err) {
    console.error(`FAILURE: isNumberObj test failed!`, err);
    process.exit(1);
}
