declare const process: any;
import { toValidDecimal } from "../../../src/utils/number";
import { assertEqual } from "../../testHelper";

console.log("=========================================");
console.log("STARTING TOVALIDDECIMAL TESTS...");
console.log("=========================================");




try {
    assertEqual(toValidDecimal(12.345, { scale: 2 }), 12.35, "toValidDecimal failed");
    assertEqual(toValidDecimal(null), null, "toValidDecimal null");
    assertEqual(toValidDecimal(100, { precision: 3, scale: 0 }), 100, "toValidDecimal precision 3 max 999");


    console.log(`SUCCESS: All toValidDecimal tests passed!`);
} catch (err) {
    console.error(`FAILURE: toValidDecimal test failed!`, err);
    process.exit(1);
}
