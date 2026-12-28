import { test } from "../../testHelper";
import { computeKurtosis } from "../../../src/utils/array";

console.log("Running utils/array/computeKurtosis.test.ts...");

/** 1. Basic kurtosis calculation */
test("1. Basic kurtosis calculation", () => {
    const data = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const kurt = computeKurtosis(data);
    if (kurt === null) throw new Error("Kurtosis calculation failed");
});

/** 2. With bias: false, count < 4 returns null */
test("2. With bias: false, count < 4 returns null", () => {
    const shortData = [1, 2];
    if (computeKurtosis(shortData, { bias: false }) !== null) {
        throw new Error("Too few data points should return null with bias: false");
    }
});

/** 3. Constant sequence (variance = 0) returns null */
test("3. Constant sequence (variance = 0) returns null", () => {
    if (computeKurtosis([9, 9, 9, 9, 9]) !== null) {
        throw new Error("Constant sequence should return null kurtosis");
    }
});

/** 4. Embedded nulls with sufficient valid items */
test("4. Embedded nulls with sufficient valid items", () => {
    const withNulls = [null, 1, 2, null, 3, 4, 5, null];
    const kWithNulls = computeKurtosis(withNulls);
    if (kWithNulls === null) throw new Error("Kurtosis with embedded nulls failed");
});

/** 5. Fisher = false (Pearson's kurtosis = Fisher + 3) */
test("5. Fisher = false (Pearson's kurtosis = Fisher + 3)", () => {
    const data = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const kPearson = computeKurtosis(data, { fisher: false });
    const kFisher = computeKurtosis(data, { fisher: true });
    if (kPearson === null || kFisher === null || Math.abs(kPearson - kFisher - 3) > 1e-6) {
        throw new Error(`Expected Pearson = Fisher + 3, got Pearson=${kPearson}, Fisher=${kFisher}`);
    }
});

/** 6. Non-array or invalid input returns null */
test("6. Non-array or invalid input returns null", () => {
    if (computeKurtosis(null as any) !== null || computeKurtosis("invalid" as any) !== null) {
        throw new Error("Invalid input should return null");
    }
});

/** 7. Empty and single-element inputs return null */
test("7. Empty and single-element inputs return null", () => {
    if (computeKurtosis([]) !== null || computeKurtosis([42]) !== null) {
        throw new Error("Empty or single-element input should return null");
    }
});

/** 8. Typed arrays (Int32Array) */
test("8. Typed arrays (Int32Array)", () => {
    const data = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const kurt = computeKurtosis(data);
    const typedArr = new Int32Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const kTyped = computeKurtosis(typedArr);
    if (kTyped === null || kurt === null || Math.abs(kTyped - kurt) > 1e-6) {
        throw new Error(`Typed array kurtosis mismatch: expected ${kurt}, got ${kTyped}`);
    }
});

/** 9. Scale invariance (multiplying all values by 1000 preserves kurtosis) */
test("9. Scale invariance (multiplying all values by 1000 preserves kurtosis)", () => {
    const data = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const kurt = computeKurtosis(data);
    const scaledData = data.map(x => x * 1000);
    const kScaled = computeKurtosis(scaledData);
    if (kScaled === null || kurt === null || Math.abs(kScaled - kurt) > 1e-6) {
        throw new Error(`Scale invariance violated: expected ${kurt}, got ${kScaled}`);
    }
});

/** 10. All negative numbers */
test("10. All negative numbers", () => {
    const data = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const kurt = computeKurtosis(data);
    const negKurtData = [-10, -9, -8, -7, -6, -5, -4, -3, -2, -1];
    const kNeg = computeKurtosis(negKurtData);
    if (kNeg === null || kurt === null || Math.abs(kNeg - kurt) > 1e-6) {
        throw new Error(`Negative symmetric kurtosis mismatch: expected ${kurt}, got ${kNeg}`);
    }
});

/** 11. Bimodal symmetric distribution (platykurtic / negative excess kurtosis) */
test("11. Bimodal symmetric distribution (platykurtic / negative excess kurtosis)", () => {
    const bimodalData = [1, 1, 1, 1, 1, 10, 10, 10, 10, 10];
    const kBimodal = computeKurtosis(bimodalData);
    if (kBimodal === null || kBimodal >= 0) {
        throw new Error(`Expected platykurtic (negative excess kurtosis), got ${kBimodal}`);
    }
});

/** 12. Unbiased formula scale factor verification */
test("12. Unbiased formula scale factor verification", () => {
    const data = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const biasedKurt = computeKurtosis(data, { bias: true, fisher: true });
    const unbiasedKurt = computeKurtosis(data, { bias: false, fisher: true });
    const N = data.length;
    const expectedUnbiasedKurt = ((N - 1) / ((N - 2) * (N - 3))) * ((N + 1) * biasedKurt! + 6);
    if (unbiasedKurt === null || Math.abs(unbiasedKurt - expectedUnbiasedKurt) > 1e-5) {
        throw new Error(`Unbiased kurtosis mismatch: expected ${expectedUnbiasedKurt}, got ${unbiasedKurt}`);
    }
});

/** 13. options = null falls back to defaults without throwing */
test("13. options = null falls back to defaults without throwing", () => {
    const data = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const kurt = computeKurtosis(data);
    const kNullOpts = computeKurtosis(data, null as any);
    if (kNullOpts === null || kurt === null || Math.abs(kNullOpts - kurt) > 1e-12) {
        throw new Error(`Expected options=null to match default kurtosis ${kurt}, got ${kNullOpts}`);
    }
});

/** 14. Biased Pearson kurtosis (bias: true, fisher: false) */
test("14. Biased Pearson kurtosis (bias: true, fisher: false)", () => {
    const data = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const biasedKurt = computeKurtosis(data, { bias: true, fisher: true });
    const kBiasedPearson = computeKurtosis(data, { bias: true, fisher: false });
    if (kBiasedPearson === null || Math.abs(kBiasedPearson - (biasedKurt! + 3)) > 1e-12) {
        throw new Error(`Biased Pearson kurtosis mismatch: got ${kBiasedPearson}`);
    }
});
