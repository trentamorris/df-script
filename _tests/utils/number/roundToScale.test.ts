import { roundToScale } from "../../../src/utils/number";
import { assert, assertEqual, test } from "../../testHelper";

console.log("Running utils/number/roundToScale.test.ts...");

/** 1. Negative scale */
test("1. Negative scale", () => {
    assertEqual(roundToScale(1234, -1), 1230, "roundToScale negative scale -1 failed");
    assertEqual(roundToScale(1234, -2), 1200, "roundToScale negative scale -2 failed");
});

/** 2. Positive scale */
test("2. Positive scale", () => {
    assertEqual(roundToScale(1.005, 2), 1.01, "roundToScale positive scale failed");
});

/** 3. Large scientific notation */
test("3. Large scientific notation", () => {
    assert(Number.isFinite(roundToScale(1e25, -10)), "roundToScale large scientific notation does not return NaN");
});
