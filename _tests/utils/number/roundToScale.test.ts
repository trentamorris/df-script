import { roundToScale } from "../../../src/utils/number";
import { assert, assertEqual, test } from "../../testHelper";


test("Negative scale", () => {
    assertEqual(roundToScale(1234, -1), 1230, "roundToScale negative scale -1 failed");
    assertEqual(roundToScale(1234, -2), 1200, "roundToScale negative scale -2 failed");
});

test("Positive scale", () => {
    assertEqual(roundToScale(1.005, 2), 1.01, "roundToScale positive scale failed");
});

test("Large scientific notation", () => {
    assert(Number.isFinite(roundToScale(1e25, -10)), "roundToScale large scientific notation does not return NaN");
});
