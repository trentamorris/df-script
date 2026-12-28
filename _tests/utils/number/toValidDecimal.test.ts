import { toValidDecimal } from "../../../src/utils/number";
import { assertEqual, test } from "../../testHelper";

console.log("Running utils/number/toValidDecimal.test.ts...");

/** 1. Scale rounding */
test("1. Scale rounding", () => {
    assertEqual(toValidDecimal(12.345, { scale: 2 }), 12.35, "toValidDecimal failed");
});

/** 2. Null input */
test("2. Null input", () => {
    assertEqual(toValidDecimal(null), null, "toValidDecimal null");
});

/** 3. Precision */
test("3. Precision", () => {
    assertEqual(toValidDecimal(100, { precision: 3, scale: 0 }), 100, "toValidDecimal precision 3 max 999");
});
