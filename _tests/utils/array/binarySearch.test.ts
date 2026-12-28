import { test } from "../../testHelper";
import { binarySearch } from "../../../src/utils/array";

console.log("Running utils/array/binarySearch.test.ts...");

/** 1. Find exact matches in sorted array */
test("1. Find exact matches in sorted array", () => {
    const sorted = [10, 20, 30, 40, 50];
    if (binarySearch(sorted, 30) !== 2) throw new Error("binarySearch found 30 at index 2 failed");
    if (binarySearch(sorted, 10) !== 0) throw new Error("binarySearch found 10 at index 0 failed");
    if (binarySearch(sorted, 50) !== 4) throw new Error("binarySearch found 50 at index 4 failed");
});

/** 2. Return insertion point for missing value */
test("2. Return insertion point for missing value", () => {
    const sorted = [10, 20, 30, 40, 50];
    // Bisect returns the insertion point index (for 25 in [10, 20, 30, 40, 50], it's index 2)
    const insertIdx = binarySearch(sorted, 25);
    if (insertIdx !== 2) throw new Error("binarySearch insertion point for 25 failed: " + insertIdx);
});
