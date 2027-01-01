import { test } from "../../testHelper";
import { computeSkewness } from "../../../src/utils/array";


test("Symmetric array returns ~0 skewness", () => {
    const symmetric = [1, 2, 3, 4, 5];
    const skew = computeSkewness(symmetric);
    if (skew === null || Math.abs(skew) > 1e-6) {
        throw new Error(`Expected symmetric skewness ~0, got ${skew}`);
    }
});

test("Right-skewed array returns positive skewness", () => {
    const rightSkewed = [1, 2, 2, 3, 10];
    const rSkew = computeSkewness(rightSkewed);
    if (rSkew === null || rSkew <= 0) {
        throw new Error(`Expected positive skewness, got ${rSkew}`);
    }
});

test("Constant sequence (variance = 0) returns null", () => {
    if (computeSkewness([42, 42, 42, 42]) !== null) {
        throw new Error("Constant sequence should return null skewness");
    }
});

test("Embedded nulls and single valid value returns null", () => {
    if (computeSkewness([null, 10, null, null]) !== null) {
        throw new Error("Single valid value should return null skewness");
    }
});

test("Float64Array input with negative skew", () => {
    const leftSkewed = new Float64Array([1, 8, 9, 10, 10]);
    const lSkew = computeSkewness(leftSkewed);
    if (lSkew === null || lSkew >= 0) {
        throw new Error(`Expected negative skewness, got ${lSkew}`);
    }
});

test("Fewer than 3 values with bias: false returns null", () => {
    if (computeSkewness([1, 2], { bias: false }) !== null) {
        throw new Error("Fewer than 3 values with bias=false should return null");
    }
});

test("Empty or single-element array returns null", () => {
    if (computeSkewness([100]) !== null || computeSkewness([]) !== null) {
        throw new Error("Empty or single-element array should return null");
    }
});

test("Huge magnitude numbers without precision overflow (scale invariance)", () => {
    const rightSkewed = [1, 2, 2, 3, 10];
    const rSkew = computeSkewness(rightSkewed);
    const bigData = [1e12, 2e12, 2e12, 3e12, 10e12];
    const bigSkew = computeSkewness(bigData);
    if (bigSkew === null || rSkew === null || Math.abs(bigSkew - rSkew) > 1e-4) {
        throw new Error(`Scale invariance violated: expected ~${rSkew}, got ${bigSkew}`);
    }
});

test("All negative values preserving correct skew sign", () => {
    const negData = [-10, -3, -2, -2, -1];
    const negSkew = computeSkewness(negData);
    if (negSkew === null || negSkew >= 0) {
        throw new Error(`Expected negative skewness for negData, got ${negSkew}`);
    }
});

test("NaN and undefined values mixed with numbers", () => {
    const rightSkewed = [1, 2, 2, 3, 10];
    const rSkew = computeSkewness(rightSkewed);
    const mixedInvalid = [NaN, 1, 2, undefined, 2, 3, 10, null];
    const mixedSkew = computeSkewness(mixedInvalid);
    if (mixedSkew === null || rSkew === null || Math.abs(mixedSkew - rSkew) > 1e-4) {
        throw new Error(`Expected mixed invalid values to filter cleanly, got ${mixedSkew}`);
    }
});

test("Bimodal symmetric distribution (skew ~ 0)", () => {
    const bimodal = [1, 1, 1, 10, 10, 10];
    const biSkew = computeSkewness(bimodal);
    if (biSkew === null || Math.abs(biSkew) > 1e-6) {
        throw new Error(`Expected bimodal symmetric skew ~ 0, got ${biSkew}`);
    }
});

test("Unbiased adjustment scale factor correctness", () => {
    const rightSkewed = [1, 2, 2, 3, 10];
    const biasedSkew = computeSkewness(rightSkewed, { bias: true });
    const unbiasedSkew = computeSkewness(rightSkewed, { bias: false });
    const n = 5;
    const expectedUnbiased = (Math.sqrt(n * (n - 1)) / (n - 2)) * biasedSkew!;
    if (unbiasedSkew === null || Math.abs(unbiasedSkew - expectedUnbiased) > 1e-5) {
        throw new Error(`Unbiased formula mismatch: expected ${expectedUnbiased}, got ${unbiasedSkew}`);
    }
});

test("options = null falls back to defaults without throwing", () => {
    const rightSkewed = [1, 2, 2, 3, 10];
    const rSkew = computeSkewness(rightSkewed);
    const nullOptsSkew = computeSkewness(rightSkewed, null as any);
    if (nullOptsSkew === null || rSkew === null || Math.abs(nullOptsSkew - rSkew) > 1e-12) {
        throw new Error(`Expected options=null to match default skewness ${rSkew}, got ${nullOptsSkew}`);
    }
});

test("Symmetric dataset normalizes -0 to +0", () => {
    const symZero = computeSkewness([-1, 0, 1]);
    if (symZero !== 0 || Object.is(symZero, -0)) {
        throw new Error(`Expected +0 for symmetric [-1, 0, 1], got ${symZero}`);
    }
});
