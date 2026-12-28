import { isValidDateObj } from "../../../src/utils/object";
import { assert, test } from "../../testHelper";

console.log("Running utils/object/isValidDateObj.test.ts...");

/** 1. valid Date is valid date obj */
test("1. valid Date is valid date obj", () => {
    assert(isValidDateObj(new Date()), "valid Date is valid date obj");
    assert(!isValidDateObj(new Date(NaN)), "invalid Date (NaN) is not valid date obj");
    assert(!isValidDateObj({ [Symbol.toStringTag]: "Date" }), "spoofed Date is not valid date obj");
    assert(!isValidDateObj(Object.create(Date.prototype)), "Date.prototype clone without slot is not valid date obj");
    assert(!isValidDateObj(null), "null is not valid date obj");
    assert(!isValidDateObj("2026-01-01"), "string date is not valid date obj");
});
