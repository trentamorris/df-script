declare const process: any;
import { isValidDateObj } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ISVALIDDATEOBJ TESTS...");
console.log("=========================================");




try {

    assert(isValidDateObj(new Date()), "valid Date is valid date obj");
    assert(!isValidDateObj(new Date(NaN)), "invalid Date (NaN) is not valid date obj");
    assert(!isValidDateObj({ [Symbol.toStringTag]: "Date" }), "spoofed Date is not valid date obj");
    assert(!isValidDateObj(Object.create(Date.prototype)), "Date.prototype clone without slot is not valid date obj");
    assert(!isValidDateObj(null), "null is not valid date obj");
    assert(!isValidDateObj("2026-01-01"), "string date is not valid date obj");


    console.log(`SUCCESS: All isValidDateObj tests passed!`);
} catch (err) {
    console.error(`FAILURE: isValidDateObj test failed!`, err);
    process.exit(1);
}
