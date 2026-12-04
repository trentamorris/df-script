declare const process: any;
import { isValidInt } from "../../../src/utils/number";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ISVALIDINT TESTS...");
console.log("=========================================");




try {
    assert(isValidInt(42), "isValidInt(42) failed");
    assert(!isValidInt(42.5), "isValidInt(42.5) should be false");
    assert(isValidInt(-128, { range: "Int8" }), "isValidInt(-128, Int8)");
    assert(!isValidInt(128, { range: "Int8" }), "isValidInt(128, Int8) out of range");
    assert(isValidInt(255, { range: "UInt8" }), "isValidInt(255, UInt8)");
    assert(!isValidInt(-1, { range: "UInt8" }), "isValidInt(-1, UInt8) out of range");


    console.log(`SUCCESS: All isValidInt tests passed!`);
} catch (err) {
    console.error(`FAILURE: isValidInt test failed!`, err);
    process.exit(1);
}
