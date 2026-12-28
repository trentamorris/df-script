import { isValidBigInt } from "../../../src/utils/number";
import { assert, test } from "../../testHelper";

console.log("Running utils/number/isValidBigInt.test.ts...");

/** 1. Primitive bigint and number checks */
test("1. Primitive bigint and number checks", () => {
    assert(isValidBigInt(0n), "isValidBigInt: 0n failed");
    assert(isValidBigInt(10n), "isValidBigInt: primitive bigint failed");
    assert(!isValidBigInt(10 as any), "isValidBigInt: primitive number should return false");
});

/** 2. Range checks */
test("2. Range checks", () => {
    assert(isValidBigInt(9223372036854775807n, { range: "Int64" }), "Int64 max valid");
    assert(!isValidBigInt(-1n, { range: "UInt64" }), "UInt64 negative invalid");
});
