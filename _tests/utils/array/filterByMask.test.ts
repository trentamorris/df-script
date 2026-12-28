import { test } from "../../testHelper";
import { filterByMask } from "../../../src/utils/array";

console.log("Running utils/array/filterByMask.test.ts...");

/** 1. Filter by boolean array mask */
test("1. Filter by boolean array mask", () => {
    if (JSON.stringify(filterByMask([10, 20, 30, 40], [true, false, true, false])) !== JSON.stringify([10, 30])) {
        throw new Error("filterByMask boolean array failed");
    }
});

/** 2. Filter by scalar boolean mask */
test("2. Filter by scalar boolean mask", () => {
    if (JSON.stringify(filterByMask([1, 2, 3], true)) !== JSON.stringify([1, 2, 3])) {
        throw new Error("filterByMask scalar true failed");
    }
    if (JSON.stringify(filterByMask([1, 2, 3], false)) !== JSON.stringify([])) {
        throw new Error("filterByMask scalar false failed");
    }
});

/** 3. Empty and null array inputs */
test("3. Empty and null array inputs", () => {
    if (JSON.stringify(filterByMask([], [true, true])) !== JSON.stringify([])) {
        throw new Error("filterByMask empty array failed");
    }
    if (JSON.stringify(filterByMask(null, [true])) !== JSON.stringify([])) {
        throw new Error("filterByMask null array failed");
    }
});

/** 4. Nullify option */
test("4. Nullify option", () => {
    if (JSON.stringify(filterByMask([10, 20, 30, 40], [true, false, true, false], { nullify: true })) !== JSON.stringify([10, null, 30, null])) {
        throw new Error("filterByMask nullify option failed");
    }
    if (JSON.stringify(filterByMask([1, 2], false, { nullify: true })) !== JSON.stringify([null, null])) {
        throw new Error("filterByMask nullify scalar false failed");
    }
});

/** 5. TypedArray (Float64Array) filtering */
test("5. TypedArray (Float64Array) filtering", () => {
    const emptyTyped = filterByMask(new Float64Array(0), []);
    if (!(emptyTyped instanceof Float64Array) || emptyTyped.length !== 0) {
        throw new Error("filterByMask empty Float64Array failed");
    }
    const filteredTyped = filterByMask(new Float64Array([1, 2, 3]), [true, false, true]);
    if (!(filteredTyped instanceof Float64Array) || filteredTyped.length !== 2 || filteredTyped[0] !== 1 || filteredTyped[1] !== 3) {
        throw new Error("filterByMask Float64Array failed");
    }
});
