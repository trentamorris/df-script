import { isValidFloat } from "../../../src/utils/number";
import { assert, test } from "../../testHelper";


test("Default finite float checks", () => {
    assert(isValidFloat(12.3), "isValidFloat(12.3) failed");
    assert(isValidFloat(0), "isValidFloat(0) failed");
    assert(!isValidFloat(NaN), "isValidFloat(NaN) should be false by default");
    assert(!isValidFloat(Infinity), "isValidFloat(Infinity) should be false by default");
});

test("Options", () => {
    assert(isValidFloat(Infinity, { allowNonFiniteNumbers: true }), "isValidFloat(Infinity, allowNonFiniteNumbers)");
    assert(isValidFloat(12.3, { floatPrecision: "Float32" }), "isValidFloat Float32");
});
