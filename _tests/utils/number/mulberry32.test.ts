declare const process: any;
import { mulberry32 } from "../../../src/utils/number";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING MULBERRY32 TESTS...");
console.log("=========================================");




try {
    const rng = mulberry32(12345);
    const r1 = rng();
    const r2 = rng();
    assert(typeof r1 === "number" && r1 >= 0 && r1 < 1, "mulberry32 value 1 out of range");
    assert(typeof r2 === "number" && r2 >= 0 && r2 < 1 && r1 !== r2, "mulberry32 value 2 invalid");


    console.log(`SUCCESS: All mulberry32 tests passed!`);
} catch (err) {
    console.error(`FAILURE: mulberry32 test failed!`, err);
    process.exit(1);
}
