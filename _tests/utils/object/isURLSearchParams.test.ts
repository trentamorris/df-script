declare const process: any;
import { isURLSearchParams } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ISURLSEARCHPARAMS TESTS...");
console.log("=========================================");




try {

    assert(isURLSearchParams(new URLSearchParams("a=1")), "URLSearchParams is true");
    assert(!isURLSearchParams({ [Symbol.toStringTag]: "URLSearchParams" }), "spoofed URLSearchParams is false");
    assert(!isURLSearchParams("a=1"), "string is not URLSearchParams");
    assert(!isURLSearchParams(null), "null is not URLSearchParams");


    console.log(`SUCCESS: All isURLSearchParams tests passed!`);
} catch (err) {
    console.error(`FAILURE: isURLSearchParams test failed!`, err);
    process.exit(1);
}
