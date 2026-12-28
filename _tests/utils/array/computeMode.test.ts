import { test } from "../../testHelper";
import { computeMode } from "../../../src/utils/array";

console.log("Running utils/array/computeMode.test.ts...");

/** 1. Multimodal array with NaN values */
test("1. Multimodal array with NaN values", () => {
    const modesWithNaN = computeMode([NaN, 5, 5, NaN, NaN, 2, 2]);
    if (!modesWithNaN || modesWithNaN.length !== 2 || modesWithNaN[0] !== 2 || modesWithNaN[1] !== 5) {
        throw new Error(`Expected modes to be [2, 5], got ${JSON.stringify(modesWithNaN)}`);
    }
});

/** 2. Single mode */
test("2. Single mode", () => {
    const singleMode = computeMode([1, 2, 2, 3]);
    if (!singleMode || singleMode.length !== 1 || singleMode[0] !== 2) {
        throw new Error("Single mode failed");
    }
});

/** 3. Empty array returns null */
test("3. Empty array returns null", () => {
    const emptyMode = computeMode([]);
    if (emptyMode !== null) throw new Error("Empty array mode should return null");
});
