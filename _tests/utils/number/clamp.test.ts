import { clamp } from "../../../src/utils/number";
import { assertEqual, test } from "../../testHelper";

console.log("Running utils/number/clamp.test.ts...");

/** 1. Number clamping */
test("1. Number clamping", () => {
    assertEqual(clamp(5, { min: 0, max: 10 }), 5, "clamp middle failed");
    assertEqual(clamp(-5, { min: 0, max: 10 }), 0, "clamp min failed");
    assertEqual(clamp(15, { min: 0, max: 10 }), 10, "clamp max failed");
});

/** 2. BigInt clamping */
test("2. BigInt clamping", () => {
    assertEqual(clamp(5n, { min: 0n, max: 10n }), 5n, "clamp bigint");
});
