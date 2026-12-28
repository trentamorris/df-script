import { mulberry32 } from "../../../src/utils/number";
import { assert, test } from "../../testHelper";

console.log("Running utils/number/mulberry32.test.ts...");

/** 1. Values are in [0, 1) and differ */
test("1. Values are in [0, 1) and differ", () => {
    const rng = mulberry32(12345);
    const r1 = rng();
    const r2 = rng();
    assert(typeof r1 === "number" && r1 >= 0 && r1 < 1, "mulberry32 value 1 out of range");
    assert(typeof r2 === "number" && r2 >= 0 && r2 < 1 && r1 !== r2, "mulberry32 value 2 invalid");
});
