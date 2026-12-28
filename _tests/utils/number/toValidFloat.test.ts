import { toValidFloat } from "../../../src/utils/number";
import { assert, assertEqual, test } from "../../testHelper";

console.log("Running utils/number/toValidFloat.test.ts...");

/** 1. Coercion from supported types */
test("1. Coercion from supported types", () => {
    assertEqual(toValidFloat(12.3), 12.3, "toValidFloat(12.3) failed");
    assertEqual(toValidFloat(true), 1, "toValidFloat(true) failed");
    assertEqual(toValidFloat(10n), 10, "toValidFloat(10n) failed");
    assertEqual(toValidFloat(new Date(1000)), 1000, "toValidFloat(Date) failed");
    assertEqual(toValidFloat("12.3"), 12.3, "toValidFloat('12.3') failed");
});

/** 2. Non-finite values */
test("2. Non-finite values", () => {
    assertEqual(toValidFloat("Infinity"), Infinity, "toValidFloat('Infinity') failed");
    assertEqual(toValidFloat("-Infinity"), -Infinity, "toValidFloat('-Infinity') failed");
    assertEqual(toValidFloat(Infinity), Infinity, "toValidFloat(Infinity) failed");
    assert(Number.isNaN(toValidFloat("NaN") as number), "toValidFloat('NaN') should return NaN");
    assert(Number.isNaN(toValidFloat(NaN) as number), "toValidFloat(NaN) should return NaN");
});

/** 3. Invalid string returns null */
test("3. Invalid string returns null", () => {
    assertEqual(toValidFloat("invalid"), null, "toValidFloat('invalid') should return null");
});

/** 4. Options */
test("4. Options", () => {
    assertEqual(toValidFloat("12.3", { floatPrecision: "Float32" }), Math.fround(12.3), "toValidFloat precision option failed");
    assertEqual(toValidFloat("Infinity", { allowNonFiniteNumbers: false }), null, "toValidFloat allowNonFiniteNumbers: false failed");
});
