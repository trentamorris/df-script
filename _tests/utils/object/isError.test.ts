declare const process: any;
import { isError } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ISERROR TESTS...");
console.log("=========================================");




try {

    assert(isError(new Error("boom")), "Error is Error");
    assert(isError(new TypeError("type")), "TypeError is Error");
    assert(isError(new RangeError("range")), "RangeError is Error");
    assert(!isError({ message: "boom" }), "duck-typed object is not Error");
    assert(!isError(null), "null is not Error");


    console.log(`SUCCESS: All isError tests passed!`);
} catch (err) {
    console.error(`FAILURE: isError test failed!`, err);
    process.exit(1);
}
