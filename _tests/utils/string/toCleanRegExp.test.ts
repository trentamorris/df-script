import { toCleanRegExp } from "../../../src/utils/string";
import { assert, assertEqual, test } from "../../testHelper";

console.log("Running utils/string/toCleanRegExp.test.ts...");

/** 1. Creates RegExp from string pattern */
test("1. Creates RegExp from string pattern", () => {
    const r1 = toCleanRegExp("hello", "abc");
    assert(r1?.reg instanceof RegExp, "creates RegExp from string");
    assertEqual(r1?.reg.source, "abc", "regex source");
    assertEqual(r1?.input, "hello", "input string preserved");
});

/** 2. Preserves existing RegExp source and flags */
test("2. Preserves existing RegExp source and flags", () => {
    const r2 = toCleanRegExp("hello", /xyz/i);
    assertEqual(r2?.reg.source, "xyz", "existing RegExp source");
    assertEqual(r2?.reg.flags, "i", "existing RegExp flags");
});

/** 3. Null input returns null */
test("3. Null input returns null", () => {
    assertEqual(toCleanRegExp(null, "abc"), null, "null input returns null");
});
