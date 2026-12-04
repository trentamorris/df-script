declare const process: any;
import { isValidFloat } from "../../../src/utils/number";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ISVALIDFLOAT TESTS...");
console.log("=========================================");




try {
    assert(isValidFloat(12.3), "isValidFloat(12.3) failed");
    assert(isValidFloat(0), "isValidFloat(0) failed");
    assert(!isValidFloat(NaN), "isValidFloat(NaN) should be false by default");
    assert(!isValidFloat(Infinity), "isValidFloat(Infinity) should be false by default");
    assert(isValidFloat(Infinity, { allowNonFiniteNumbers: true }), "isValidFloat(Infinity, allowNonFiniteNumbers)");
    assert(isValidFloat(12.3, { floatPrecision: "Float32" }), "isValidFloat Float32");


    console.log(`SUCCESS: All isValidFloat tests passed!`);
} catch (err) {
    console.error(`FAILURE: isValidFloat test failed!`, err);
    process.exit(1);
}
