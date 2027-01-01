import { toCleanRegExp } from "../../../src/utils/string";
import { assert, assertEqual, test } from "../../testHelper";


test("Creates RegExp from string pattern", () => {
    const r1 = toCleanRegExp("hello", "abc");
    assert(r1?.reg instanceof RegExp, "creates RegExp from string");
    assertEqual(r1?.reg.source, "abc", "regex source");
    assertEqual(r1?.input, "hello", "input string preserved");
});

test("Preserves existing RegExp source and flags", () => {
    const r2 = toCleanRegExp("hello", /xyz/i);
    assertEqual(r2?.reg.source, "xyz", "existing RegExp source");
    assertEqual(r2?.reg.flags, "i", "existing RegExp flags");
});

test("Null input returns null", () => {
    assertEqual(toCleanRegExp(null, "abc"), null, "null input returns null");
});
