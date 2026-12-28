import { test } from "../../testHelper";
import { computeWeightedAverage } from "../../../src/utils/array";

console.log("Running utils/array/computeWeightedAverage.test.ts...");

/** 1. Weighted average for non-empty pairs */
test("1. Weighted average for non-empty pairs", () => {
    const pairs: [number, number][] = [
        [10, 1],
        [20, 2],
        [30, 1]
    ];
    // (10*1 + 20*2 + 30*1) / (1 + 2 + 1) = (10 + 40 + 30) / 4 = 80 / 4 = 20
    const wAvg = computeWeightedAverage(pairs);
    if (wAvg !== 20) throw new Error(`Expected weighted average 20, got ${wAvg}`);
});

/** 2. Empty array returns null */
test("2. Empty array returns null", () => {
    if (computeWeightedAverage([]) !== null) throw new Error("Empty array should return null");
});
