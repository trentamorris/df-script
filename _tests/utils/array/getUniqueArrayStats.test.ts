import { test } from "../../testHelper";
import { getUniqueArrayStats } from "../../../src/utils/array";

console.log("Running utils/array/getUniqueArrayStats.test.ts...");

/** 1. Basic unique array stats and frequencies */
test("1. Basic unique array stats and frequencies", () => {
    const stats1 = getUniqueArrayStats([1, 2, 2, 3, 3, 3]);
    if (stats1.count !== 3) throw new Error("Expected count to be 3");
    if (stats1.values.length !== 3) throw new Error("Expected 3 unique values");
    if (!stats1.frequencies || stats1.frequencies.get(3) !== 3) throw new Error("Expected freq of 3 to be 3");
});

/** 2. Strict mode with object references */
test("2. Strict mode with object references", () => {
    const objA = { id: 1 };
    const objB = { id: 1 };
    const objC = { id: 2 };
    const stats2 = getUniqueArrayStats([objA, objB, objC], { strict: true });
    if (stats2.count !== 2) throw new Error("Expected strict count to be 2");
});
