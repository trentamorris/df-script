import { test } from "../../testHelper";
import { sortArray } from "../../../src/utils/array";


test("Sort mixed types ascending", () => {
    const mixedTypes = ["banana", 10, true, "apple", 2, false];
    const sortedMixed = sortArray(mixedTypes);
    const expectedSorted = [false, true, 2, 10, "apple", "banana"];
    for (let i = 0; i < expectedSorted.length; i++) {
        if (sortedMixed[i] !== expectedSorted[i]) {
            throw new Error(`Expected sortedMixed[${i}] to be ${expectedSorted[i]}, got ${sortedMixed[i]}`);
        }
    }
});

test("Sort mixed types descending", () => {
    const mixedTypes = ["banana", 10, true, "apple", 2, false];
    const sortedMixedDesc = sortArray(mixedTypes, { descending: true });
    const expectedSortedDesc = [true, false, 10, 2, "banana", "apple"];
    for (let i = 0; i < expectedSortedDesc.length; i++) {
        if (sortedMixedDesc[i] !== expectedSortedDesc[i]) {
            throw new Error(`Expected sortedMixedDesc[${i}] to be ${expectedSortedDesc[i]}, got ${sortedMixedDesc[i]}`);
        }
    }
});

test("Sort with nullsLast: true", () => {
    const withNulls = [3, null, 1, 2];
    const sortedNullsLast = sortArray(withNulls, { nullsLast: true });
    if (sortedNullsLast[3] !== null || sortedNullsLast[0] !== 1) {
        throw new Error("nullsLast: true failed");
    }
});
