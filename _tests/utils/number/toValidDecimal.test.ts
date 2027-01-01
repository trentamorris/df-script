import { toValidDecimal } from "../../../src/utils/number";
import { assertEqual, test } from "../../testHelper";


test("Scale rounding", () => {
    assertEqual(toValidDecimal(12.345, { scale: 2 }), 12.35, "toValidDecimal failed");
});

test("Null input", () => {
    assertEqual(toValidDecimal(null), null, "toValidDecimal null");
});

test("Precision", () => {
    assertEqual(toValidDecimal(100, { precision: 3, scale: 0 }), 100, "toValidDecimal precision 3 max 999");
});
