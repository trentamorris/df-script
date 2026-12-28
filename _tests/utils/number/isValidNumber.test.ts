import { isValidNumber } from "../../../src/utils/number";
import { assert, test } from "../../testHelper";

console.log("Running utils/number/isValidNumber.test.ts...");

/** 1. Default number checks */
test("1. Default number checks", () => {
    assert(isValidNumber(12.3), "isValidNumber(12.3) failed");
    assert(isValidNumber(0), "isValidNumber(0) failed");
    assert(!isValidNumber(NaN), "isValidNumber(NaN) should be false");
    assert(!isValidNumber(Infinity), "isValidNumber(Infinity) should be false");
});

/** 2. Options */
test("2. Options", () => {
    assert(isValidNumber(NaN, { allowNaN: true }), "isValidNumber(NaN, allowNaN) failed");
    assert(isValidNumber(Infinity, { allowNonFiniteNumbers: true }), "isValidNumber(Infinity, allowNonFiniteNumbers) failed");
});

/** 3. Non-number inputs */
test("3. Non-number inputs", () => {
    assert(!isValidNumber("123" as any), "isValidNumber string should be false");
    assert(!isValidNumber(null as any), "isValidNumber null should be false");
});
