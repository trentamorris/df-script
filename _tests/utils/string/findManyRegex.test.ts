import { findManyRegex } from "../../../src/utils/string";
import { assert, assertEqual, test } from "../../testHelper";

console.log("Running utils/string/findManyRegex.test.ts...");

/** 1. Basic multiple regex matches */
test("1. Basic multiple regex matches", () => {
    const res = findManyRegex("hello 123 world", [/\d+/, /world/]);
    assertEqual(res?.length, 2, "finds multiple regex matches");
});

/** 2. literal: true respects non-overlapping filtering */
test("2. literal: true respects non-overlapping filtering", () => {
    const litNonOverlap = findManyRegex("ab", ["a", "ab"], { literal: true, overlapping: false });
    assertEqual(litNonOverlap, [0, null], "literal: true respects overlapping: false");
});

/** 3. literal: true escapes regex metacharacters */
test("3. literal: true escapes regex metacharacters", () => {
    const litDot = findManyRegex("a.b", ["."], { literal: true });
    assertEqual(litDot, [1], "literal: true escapes '.' instead of matching 'a'");
});

/** 4. literal: true throws when overlapping && leftmost */
test("4. literal: true throws when overlapping && leftmost", () => {
    let threwOverlapLeftmost = false;
    try {
        findManyRegex("ab", ["a", "ab"], { literal: true, overlapping: true, leftmost: true });
    } catch {
        threwOverlapLeftmost = true;
    }
    assert(threwOverlapLeftmost, "literal: true throws when overlapping && leftmost");
});
