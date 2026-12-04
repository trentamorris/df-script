declare const process: any;
import { roundToScale } from "../../../src/utils/number";
import { assert, assertEqual } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ROUNDTOSCALE TESTS...");
console.log("=========================================");




try {
    assertEqual(roundToScale(1234, -1), 1230, "roundToScale negative scale -1 failed");
    assertEqual(roundToScale(1234, -2), 1200, "roundToScale negative scale -2 failed");
    assertEqual(roundToScale(1.005, 2), 1.01, "roundToScale positive scale failed");
    assert(Number.isFinite(roundToScale(1e25, -10)), "roundToScale large scientific notation does not return NaN");


    console.log(`SUCCESS: All roundToScale tests passed!`);
} catch (err) {
    console.error(`FAILURE: roundToScale test failed!`, err);
    process.exit(1);
}
