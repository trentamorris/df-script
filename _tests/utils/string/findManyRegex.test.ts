declare const process: any;
import { findManyRegex } from "../../../src/utils/string";
import { assert, assertEqual } from "../../testHelper";

console.log("=========================================");
console.log("STARTING FINDMANYREGEX TESTS...");
console.log("=========================================");




try {

    const res = findManyRegex("hello 123 world", [/\d+/, /world/]);
    assertEqual(res?.length, 2, "finds multiple regex matches");

    // literal: true respects non-overlapping filtering
    const litNonOverlap = findManyRegex("ab", ["a", "ab"], { literal: true, overlapping: false });
    assertEqual(litNonOverlap, [0, null], "literal: true respects overlapping: false");

    // literal: true escapes regex metacharacters when overlapping: false
    const litDot = findManyRegex("a.b", ["."], { literal: true });
    assertEqual(litDot, [1], "literal: true escapes '.' instead of matching 'a'");

    // literal: true validates overlapping && leftmost
    let threwOverlapLeftmost = false;
    try {
        findManyRegex("ab", ["a", "ab"], { literal: true, overlapping: true, leftmost: true });
    } catch {
        threwOverlapLeftmost = true;
    }
    assert(threwOverlapLeftmost, "literal: true throws when overlapping && leftmost");


    console.log(`SUCCESS: All findManyRegex tests passed!`);
} catch (err) {
    console.error(`FAILURE: findManyRegex test failed!`, err);
    process.exit(1);
}
