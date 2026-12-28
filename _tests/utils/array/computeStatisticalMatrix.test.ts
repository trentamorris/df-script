import { test } from "../../testHelper";
import { computeStatisticalMatrix } from "../../../src/utils/array";

console.log("Running utils/array/computeStatisticalMatrix.test.ts...");

/** 1. Pearson correlation and covariance for correlated pairs */
test("1. Pearson correlation and covariance for correlated pairs", () => {
    const pairs: [number, number][] = [
        [1, 2],
        [2, 4],
        [3, 6],
        [4, 8],
        [5, 10]
    ];
    const stats = computeStatisticalMatrix(pairs);
    if (!stats || stats.correlation === null || Math.abs(stats.correlation - 1) > 1e-6) {
        throw new Error("Pearson correlation calculation failed: " + JSON.stringify(stats));
    }
    if (stats.covariance === null || stats.covariance <= 0) {
        throw new Error("Covariance calculation failed: " + JSON.stringify(stats));
    }
});

/** 2. Single pair yields null stats */
test("2. Single pair yields null stats", () => {
    const singlePair: [number, number][] = [[1, 2]];
    const singleStats = computeStatisticalMatrix(singlePair);
    if (!singleStats || singleStats.correlation !== null || singleStats.covariance !== null) {
        throw new Error("Single pair should yield null stats");
    }
});
