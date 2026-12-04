declare const process: any;
import { typedArrayTagGetter } from "../../../src/utils/object";
import { assert, assertEqual } from "../../testHelper";

console.log("=========================================");
console.log("STARTING TYPEDARRAYTAGGETTER TESTS...");
console.log("=========================================");




try {

    assert(typeof typedArrayTagGetter === "function", "typedArrayTagGetter is a function getter");
    const u8 = new Uint8Array(2);
    assertEqual(typedArrayTagGetter?.call(u8), "Uint8Array", "gets tag for Uint8Array");
    const f64 = new Float64Array(2);
    assertEqual(typedArrayTagGetter?.call(f64), "Float64Array", "gets tag for Float64Array");


    console.log(`SUCCESS: All typedArrayTagGetter tests passed!`);
} catch (err) {
    console.error(`FAILURE: typedArrayTagGetter test failed!`, err);
    process.exit(1);
}
