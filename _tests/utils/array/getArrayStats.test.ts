import { test } from "../../testHelper";
import { getArrayStats } from "../../../src/utils/array";

console.log("Running utils/array/getArrayStats.test.ts...");

/** 1. Stats with NaN values */
test("1. Stats with NaN values", () => {
    const statsWithNaN = getArrayStats([NaN, 5, 2, NaN, 8]);
    if (statsWithNaN.min !== 2) throw new Error(`Expected min 2, got ${statsWithNaN.min}`);
    if (statsWithNaN.max !== 8) throw new Error(`Expected max 8, got ${statsWithNaN.max}`);
    if (statsWithNaN.nullCount !== 2) throw new Error(`Expected nullCount 2, got ${statsWithNaN.nullCount}`);
    if (statsWithNaN.count !== 3) throw new Error(`Expected count 3, got ${statsWithNaN.count}`);
    if (statsWithNaN.sum !== 15) throw new Error(`Expected sum 15, got ${statsWithNaN.sum}`);
    if (!statsWithNaN.isNumeric) throw new Error(`Expected isNumeric true`);
});

/** 2. Stats with Infinity and -Infinity */
test("2. Stats with Infinity and -Infinity", () => {
    const statsWithInfinity = getArrayStats([Infinity, 5, 2, -Infinity]);
    if (statsWithInfinity.min !== -Infinity) throw new Error(`Expected min -Infinity, got ${statsWithInfinity.min}`);
    if (statsWithInfinity.max !== Infinity) throw new Error(`Expected max Infinity, got ${statsWithInfinity.max}`);
    if (statsWithInfinity.nullCount !== 0) throw new Error(`Expected nullCount 0, got ${statsWithInfinity.nullCount}`);
    if (statsWithInfinity.count !== 2) throw new Error(`Expected count 2, got ${statsWithInfinity.count}`);
    if (statsWithInfinity.sum !== 7) throw new Error(`Expected sum 7, got ${statsWithInfinity.sum}`);
});

/** 3. Empty array stats */
test("3. Empty array stats", () => {
    const emptyStats = getArrayStats([]);
    if (emptyStats.count !== 0 || emptyStats.min !== null || emptyStats.max !== null) {
        throw new Error("Empty array stats failed");
    }
});
