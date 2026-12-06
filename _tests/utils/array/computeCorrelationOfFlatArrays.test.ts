import { computeCorrelationOfFlatArrays } from "../../../src/utils/array";

console.log("Running utils/array/computeCorrelationOfFlatArrays.test.ts...");

/** 1. Perfect positive correlation */
{
    const a = [1, 2, 3, 4, 5];
    const b = [2, 4, 6, 8, 10];
    const corr = computeCorrelationOfFlatArrays(a, b, a.length);
    if (corr === null || Math.abs(corr - 1) > 1e-6) {
        throw new Error(`Expected correlation 1, got ${corr}`);
    }
}

/** 2. Perfect negative correlation */
{
    const a = [1, 2, 3, 4, 5];
    const inverseB = [10, 8, 6, 4, 2];
    const negCorr = computeCorrelationOfFlatArrays(a, inverseB, a.length);
    if (negCorr === null || Math.abs(negCorr - (-1)) > 1e-6) {
        throw new Error(`Expected correlation -1, got ${negCorr}`);
    }
}
