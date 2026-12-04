declare const process: any;
import { isValidBigInt } from "../../../src/utils/number";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ISVALIDBIGINT TESTS...");
console.log("=========================================");




try {
    assert(isValidBigInt(0n), "isValidBigInt: 0n failed");
    assert(isValidBigInt(10n), "isValidBigInt: primitive bigint failed");
    assert(!isValidBigInt(10 as any), "isValidBigInt: primitive number should return false");
    assert(isValidBigInt(9223372036854775807n, { range: "Int64" }), "Int64 max valid");
    assert(!isValidBigInt(-1n, { range: "UInt64" }), "UInt64 negative invalid");


    console.log(`SUCCESS: All isValidBigInt tests passed!`);
} catch (err) {
    console.error(`FAILURE: isValidBigInt test failed!`, err);
    process.exit(1);
}
