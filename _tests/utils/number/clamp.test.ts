declare const process: any;
import { clamp } from "../../../src/utils/number";
import { assertEqual } from "../../testHelper";

console.log("=========================================");
console.log("STARTING CLAMP TESTS...");
console.log("=========================================");




try {
    assertEqual(clamp(5, { min: 0, max: 10 }), 5, "clamp middle failed");
    assertEqual(clamp(-5, { min: 0, max: 10 }), 0, "clamp min failed");
    assertEqual(clamp(15, { min: 0, max: 10 }), 10, "clamp max failed");
    assertEqual(clamp(5n, { min: 0n, max: 10n }), 5n, "clamp bigint");


    console.log(`SUCCESS: All clamp tests passed!`);
} catch (err) {
    console.error(`FAILURE: clamp test failed!`, err);
    process.exit(1);
}
