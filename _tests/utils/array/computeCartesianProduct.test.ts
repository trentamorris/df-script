import { test } from "../../testHelper";
import { computeCartesianProduct } from "../../../src/utils/array";

console.log("Running utils/array/computeCartesianProduct.test.ts...");

/** 1. Non-empty cartesian product */
test("1. Non-empty cartesian product", () => {
    const prod = computeCartesianProduct(2, 3);
    if (!prod || prod.leftIndices.length !== 6 || prod.rightIndices.length !== 6) {
        throw new Error("Cartesian product length should be 6");
    }
    if (prod.leftIndices[0] !== 0 || prod.rightIndices[0] !== 0) throw new Error("prod[0] mismatch");
    if (prod.leftIndices[5] !== 1 || prod.rightIndices[5] !== 2) throw new Error("prod[5] mismatch");
});

/** 2. Empty cartesian product */
test("2. Empty cartesian product", () => {
    const emptyProd = computeCartesianProduct(0, 5);
    if (emptyProd.leftIndices.length !== 0) throw new Error("empty cartesian product failed");
});
