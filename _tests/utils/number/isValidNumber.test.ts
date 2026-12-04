declare const process: any;
import { isValidNumber } from "../../../src/utils/number";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ISVALIDNUMBER TESTS...");
console.log("=========================================");




try {
    assert(isValidNumber(12.3), "isValidNumber(12.3) failed");
    assert(isValidNumber(0), "isValidNumber(0) failed");
    assert(!isValidNumber(NaN), "isValidNumber(NaN) should be false");
    assert(!isValidNumber(Infinity), "isValidNumber(Infinity) should be false");
    assert(isValidNumber(NaN, { allowNaN: true }), "isValidNumber(NaN, allowNaN) failed");
    assert(isValidNumber(Infinity, { allowNonFiniteNumbers: true }), "isValidNumber(Infinity, allowNonFiniteNumbers) failed");
    assert(!isValidNumber("123" as any), "isValidNumber string should be false");
    assert(!isValidNumber(null as any), "isValidNumber null should be false");


    console.log(`SUCCESS: All isValidNumber tests passed!`);
} catch (err) {
    console.error(`FAILURE: isValidNumber test failed!`, err);
    process.exit(1);
}
