import { test } from "../../testHelper";
import { computeWeightedAverage } from "../../../src/utils/array";


test("Weighted average for non-empty pairs", () => {
    const pairs: [number, number][] = [
        [10, 1],
        [20, 2],
        [30, 1]
    ];
    // (10*1 + 20*2 + 30*1) / (1 + 2 + 1) = (10 + 40 + 30) / 4 = 80 / 4 = 20
    const wAvg = computeWeightedAverage(pairs);
    if (wAvg !== 20) throw new Error(`Expected weighted average 20, got ${wAvg}`);
});

test("Empty array returns null", () => {
    if (computeWeightedAverage([]) !== null) throw new Error("Empty array should return null");
});
