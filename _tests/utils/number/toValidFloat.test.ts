declare const process: any;
import { toValidFloat } from "../../../src/utils/number";
import { assert, assertEqual } from "../../testHelper";

console.log("=========================================");
console.log("STARTING TOVALIDFLOAT TESTS...");
console.log("=========================================");




try {
    assertEqual(toValidFloat(12.3), 12.3, "toValidFloat(12.3) failed");
    assertEqual(toValidFloat(true), 1, "toValidFloat(true) failed");
    assertEqual(toValidFloat(10n), 10, "toValidFloat(10n) failed");
    assertEqual(toValidFloat(new Date(1000)), 1000, "toValidFloat(Date) failed");
    assertEqual(toValidFloat("12.3"), 12.3, "toValidFloat('12.3') failed");
    assertEqual(toValidFloat("Infinity"), Infinity, "toValidFloat('Infinity') failed");
    assertEqual(toValidFloat("-Infinity"), -Infinity, "toValidFloat('-Infinity') failed");
    assertEqual(toValidFloat(Infinity), Infinity, "toValidFloat(Infinity) failed");
    assert(Number.isNaN(toValidFloat("NaN") as number), "toValidFloat('NaN') should return NaN");
    assert(Number.isNaN(toValidFloat(NaN) as number), "toValidFloat(NaN) should return NaN");
    assertEqual(toValidFloat("invalid"), null, "toValidFloat('invalid') should return null");

    // options checks
    assertEqual(toValidFloat("12.3", { floatPrecision: "Float32" }), Math.fround(12.3), "toValidFloat precision option failed");
    assertEqual(toValidFloat("Infinity", { allowNonFiniteNumbers: false }), null, "toValidFloat allowNonFiniteNumbers: false failed");


    console.log(`SUCCESS: All toValidFloat tests passed!`);
} catch (err) {
    console.error(`FAILURE: toValidFloat test failed!`, err);
    process.exit(1);
}
