declare const process: any;
import { toCleanRegExp } from "../../../src/utils/string";
import { assert, assertEqual } from "../../testHelper";

console.log("=========================================");
console.log("STARTING TOCLEANREGEXP TESTS...");
console.log("=========================================");




try {

    const r1 = toCleanRegExp("hello", "abc");
    assert(r1?.reg instanceof RegExp, "creates RegExp from string");
    assertEqual(r1?.reg.source, "abc", "regex source");
    assertEqual(r1?.input, "hello", "input string preserved");
    const r2 = toCleanRegExp("hello", /xyz/i);
    assertEqual(r2?.reg.source, "xyz", "existing RegExp source");
    assertEqual(r2?.reg.flags, "i", "existing RegExp flags");
    assertEqual(toCleanRegExp(null, "abc"), null, "null input returns null");


    console.log(`SUCCESS: All toCleanRegExp tests passed!`);
} catch (err) {
    console.error(`FAILURE: toCleanRegExp test failed!`, err);
    process.exit(1);
}
