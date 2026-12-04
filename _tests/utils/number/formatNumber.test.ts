declare const process: any;
import { formatNumber } from "../../../src/utils/number";
import { assertEqual } from "../../testHelper";

console.log("=========================================");
console.log("STARTING FORMATNUMBER TESTS...");
console.log("=========================================");




try {
    const format = formatNumber({ locale: "en-US", minimumFractionDigits: 2, useGrouping: true });
    assertEqual(format(1234567.89), "1,234,567.89", "formatNumber formatted 1234567.89");
    assertEqual(format(-1234.5), "-1,234.50", "formatNumber negative");
    assertEqual(format(100n), "100.00", "formatNumber bigint");
    assertEqual(format("invalid"), "NaN", "formatNumber fallback on invalid defaults to 'NaN'");
    const formatCustomFallback = formatNumber({ fallback: "" });
    assertEqual(formatCustomFallback("invalid"), "", "formatNumber custom fallback");


    console.log(`SUCCESS: All formatNumber tests passed!`);
} catch (err) {
    console.error(`FAILURE: formatNumber test failed!`, err);
    process.exit(1);
}
