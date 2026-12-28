import { toValidInt } from "../../../src/utils/number";
import { assertEqual, test } from "../../testHelper";

console.log("Running utils/number/toValidInt.test.ts...");

/** 1. String parsing */
test("1. String parsing", () => {
    assertEqual(toValidInt("42"), 42, "toValidInt('42') failed");
    assertEqual(toValidInt("invalid"), null, "toValidInt invalid should be null");
});

/** 2. Coerce modes */
test("2. Coerce modes", () => {
    assertEqual(toValidInt("42.8", { coerce: "truncate" }), 42, "toValidInt truncate failed");
    assertEqual(toValidInt("42.8", { coerce: "round" }), 43, "toValidInt round failed");
    assertEqual(toValidInt("42.8", { coerce: "floor" }), 42, "toValidInt floor failed");
    assertEqual(toValidInt("42.2", { coerce: "ceil" }), 43, "toValidInt ceil failed");
});

/** 3. Range clamping */
test("3. Range clamping", () => {
    assertEqual(toValidInt(300, { range: "UInt8" }), 255, "toValidInt out of range clamps to limits.max (255)");
    assertEqual(toValidInt(-50, { range: "UInt8" }), 0, "toValidInt negative value clamps to limits.min (0)");
});
