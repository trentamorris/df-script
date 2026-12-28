import { isValidFloat } from "../../../src/utils/number";
import { assert, test } from "../../testHelper";

console.log("Running utils/number/isValidFloat.test.ts...");

/** 1. Default finite float checks */
test("1. Default finite float checks", () => {
    assert(isValidFloat(12.3), "isValidFloat(12.3) failed");
    assert(isValidFloat(0), "isValidFloat(0) failed");
    assert(!isValidFloat(NaN), "isValidFloat(NaN) should be false by default");
    assert(!isValidFloat(Infinity), "isValidFloat(Infinity) should be false by default");
});

/** 2. Options */
test("2. Options", () => {
    assert(isValidFloat(Infinity, { allowNonFiniteNumbers: true }), "isValidFloat(Infinity, allowNonFiniteNumbers)");
    assert(isValidFloat(12.3, { floatPrecision: "Float32" }), "isValidFloat Float32");
});
