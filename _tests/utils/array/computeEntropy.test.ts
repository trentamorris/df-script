import { test } from "../../testHelper";
import { computeEntropy } from "../../../src/utils/array";


test("Uniform array returns +0 entropy", () => {
    const uniform = [1, 1, 1, 1];
    const ent0 = computeEntropy(uniform);
    if (ent0 === null || Math.abs(ent0) > 1e-6 || Object.is(ent0, -0)) {
        throw new Error(`Expected +0 entropy for uniform array, got ${ent0}`);
    }
});

test("Diverse array returns positive entropy", () => {
    const diverse = [1, 2, 3, 4];
    const ent = computeEntropy(diverse);
    if (ent === null || ent <= 0) {
        throw new Error(`Expected positive entropy, got ${ent}`);
    }
});

test("Empty, null, or all-null/NaN inputs return null", () => {
    if (
        computeEntropy([]) !== null ||
        computeEntropy(null as any) !== null ||
        computeEntropy([null, undefined, Number.NaN]) !== null
    ) {
        throw new Error("Expected null for empty/null/all-NaN inputs");
    }
});

test("Invalid base (<= 0, === 1, NaN, Infinity) returns null", () => {
    const diverse = [1, 2, 3, 4];
    if (
        computeEntropy(diverse, { base: 0 }) !== null ||
        computeEntropy(diverse, { base: -2 }) !== null ||
        computeEntropy(diverse, { base: 1 }) !== null ||
        computeEntropy(diverse, { base: Number.NaN }) !== null ||
        computeEntropy(diverse, { base: Number.POSITIVE_INFINITY }) !== null
    ) {
        throw new Error("Expected null for invalid base");
    }
});

test("Custom base (base: 2 for 4 equiprobable items returns 2 bits)", () => {
    const diverse = [1, 2, 3, 4];
    const entBits = computeEntropy(diverse, { base: 2 });
    if (entBits === null || Math.abs(entBits - 2) > 1e-6) {
        throw new Error(`Expected 2 bits for 4 equiprobable items, got ${entBits}`);
    }
});

test("normalize: false with valid probabilities", () => {
    const probEnt = computeEntropy([0.5, 0.5], { base: 2, normalize: false });
    if (probEnt === null || Math.abs(probEnt - 1) > 1e-6) {
        throw new Error(`Expected 1 bit for [0.5, 0.5], got ${probEnt}`);
    }
    const unnormProbEnt = computeEntropy([2, 2], { base: 2, normalize: false });
    if (unnormProbEnt === null || Math.abs(unnormProbEnt - 1) > 1e-6) {
        throw new Error(`Expected 1 bit for [2, 2], got ${unnormProbEnt}`);
    }
    const zeroProbEnt = computeEntropy([0, 1], { base: 2, normalize: false });
    if (zeroProbEnt === null || Math.abs(zeroProbEnt) > 1e-6) {
        throw new Error(`Expected 0 for [0, 1], got ${zeroProbEnt}`);
    }
});

test("normalize: false with invalid probabilities returns null", () => {
    if (
        computeEntropy([0.5, -0.5], { normalize: false }) !== null ||
        computeEntropy([0.5, Number.POSITIVE_INFINITY], { normalize: false }) !== null ||
        computeEntropy([0, 0], { normalize: false }) !== null
    ) {
        throw new Error("Expected null for negative, infinite, or all-zero probabilities");
    }
});

test("Embedded nulls/NaNs skipped in both modes", () => {
    const entWithNulls = computeEntropy([null, "a", "b", Number.NaN], { base: 2 });
    if (entWithNulls === null || Math.abs(entWithNulls - 1) > 1e-6) {
        throw new Error(`Expected 1 bit with nulls skipped, got ${entWithNulls}`);
    }
    const probWithNulls = computeEntropy([null, 0.5, 0.5, Number.NaN], { base: 2, normalize: false });
    if (probWithNulls === null || Math.abs(probWithNulls - 1) > 1e-6) {
        throw new Error(`Expected 1 bit for probs with nulls skipped, got ${probWithNulls}`);
    }
});

test("Extreme scale underflow in normalize: false ([1e-300, 1e300] -> 0, not NaN/null)", () => {
    const extremeEnt = computeEntropy([1e-300, 1e300], { normalize: false });
    if (extremeEnt === null || Math.abs(extremeEnt) > 1e-6) {
        throw new Error(`Expected 0 for extreme scale underflow, got ${extremeEnt}`);
    }
});
