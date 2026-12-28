import { formatNumber } from "../../../src/utils/number";
import { assertEqual, test } from "../../testHelper";

console.log("Running utils/number/formatNumber.test.ts...");

/** 1. Formatting with locale, grouping and fraction digits */
test("1. Formatting with locale, grouping and fraction digits", () => {
    const format = formatNumber({ locale: "en-US", minimumFractionDigits: 2, useGrouping: true });
    assertEqual(format(1234567.89), "1,234,567.89", "formatNumber formatted 1234567.89");
    assertEqual(format(-1234.5), "-1,234.50", "formatNumber negative");
    assertEqual(format(100n), "100.00", "formatNumber bigint");
    assertEqual(format("invalid"), "NaN", "formatNumber fallback on invalid defaults to 'NaN'");
});

/** 2. Custom fallback */
test("2. Custom fallback", () => {
    const formatCustomFallback = formatNumber({ fallback: "" });
    assertEqual(formatCustomFallback("invalid"), "", "formatNumber custom fallback");
});
