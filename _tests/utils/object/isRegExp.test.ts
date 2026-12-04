declare const process: any;
import { isRegExp } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ISREGEXP TESTS...");
console.log("=========================================");




try {

    assert(isRegExp(/abc/), "literal RegExp is RegExp");
    assert(isRegExp(new RegExp("abc")), "new RegExp is RegExp");
    assert(!isRegExp({ [Symbol.toStringTag]: "RegExp" }), "spoofed RegExp is not RegExp");
    assert(!isRegExp("/abc/"), "string regex is not RegExp");
    assert(!isRegExp(null), "null is not RegExp");


    console.log(`SUCCESS: All isRegExp tests passed!`);
} catch (err) {
    console.error(`FAILURE: isRegExp test failed!`, err);
    process.exit(1);
}
