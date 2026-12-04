declare const process: any;
import { toValidInt } from "../../../src/utils/number";
import { assertEqual } from "../../testHelper";

console.log("=========================================");
console.log("STARTING TOVALIDINT TESTS...");
console.log("=========================================");




try {
    assertEqual(toValidInt("42"), 42, "toValidInt('42') failed");
    assertEqual(toValidInt("42.8", { coerce: "truncate" }), 42, "toValidInt truncate failed");
    assertEqual(toValidInt("42.8", { coerce: "round" }), 43, "toValidInt round failed");
    assertEqual(toValidInt("42.8", { coerce: "floor" }), 42, "toValidInt floor failed");
    assertEqual(toValidInt("42.2", { coerce: "ceil" }), 43, "toValidInt ceil failed");
    assertEqual(toValidInt("invalid"), null, "toValidInt invalid should be null");
    assertEqual(toValidInt(300, { range: "UInt8" }), 255, "toValidInt out of range clamps to limits.max (255)");
    assertEqual(toValidInt(-50, { range: "UInt8" }), 0, "toValidInt negative value clamps to limits.min (0)");


    console.log(`SUCCESS: All toValidInt tests passed!`);
} catch (err) {
    console.error(`FAILURE: toValidInt test failed!`, err);
    process.exit(1);
}
