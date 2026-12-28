import { isValidInt } from "../../../src/utils/number";
import { assert, test } from "../../testHelper";

console.log("Running utils/number/isValidInt.test.ts...");

/** 1. Default integer checks */
test("1. Default integer checks", () => {
    assert(isValidInt(42), "isValidInt(42) failed");
    assert(!isValidInt(42.5), "isValidInt(42.5) should be false");
});

/** 2. Int8 range */
test("2. Int8 range", () => {
    assert(isValidInt(-128, { range: "Int8" }), "isValidInt(-128, Int8)");
    assert(!isValidInt(128, { range: "Int8" }), "isValidInt(128, Int8) out of range");
});

/** 3. UInt8 range */
test("3. UInt8 range", () => {
    assert(isValidInt(255, { range: "UInt8" }), "isValidInt(255, UInt8)");
    assert(!isValidInt(-1, { range: "UInt8" }), "isValidInt(-1, UInt8) out of range");
});
