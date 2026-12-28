import { test } from "../../testHelper";
import { computeDotProduct } from "../../../src/utils/array";

console.log("Running utils/array/computeDotProduct.test.ts...");

/** 1. Non-empty pairs dot product */
test("1. Non-empty pairs dot product", () => {
    const pairs: [number, number][] = [
        [1, 4],
        [2, 5],
        [3, 6]
    ];
    const dot = computeDotProduct(pairs);
    // 1*4 + 2*5 + 3*6 = 4 + 10 + 18 = 32
    if (dot !== 32) throw new Error(`Expected dot product 32, got ${dot}`);
});

/** 2. Empty pairs returns null */
test("2. Empty pairs returns null", () => {
    if (computeDotProduct([]) !== null) throw new Error("Empty dot product should be null");
});
