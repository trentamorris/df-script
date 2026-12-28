import { typedArrayTagGetter } from "../../../src/utils/object";
import { assert, assertEqual, test } from "../../testHelper";

console.log("Running utils/object/typedArrayTagGetter.test.ts...");

/** 1. typedArrayTagGetter is a function getter */
test("1. typedArrayTagGetter is a function getter", () => {
    assert(typeof typedArrayTagGetter === "function", "typedArrayTagGetter is a function getter");
});

/** 2. gets tag for Uint8Array */
test("2. gets tag for Uint8Array", () => {
    const u8 = new Uint8Array(2);
    assertEqual(typedArrayTagGetter?.call(u8), "Uint8Array", "gets tag for Uint8Array");
});

/** 3. gets tag for Float64Array */
test("3. gets tag for Float64Array", () => {
    const f64 = new Float64Array(2);
    assertEqual(typedArrayTagGetter?.call(f64), "Float64Array", "gets tag for Float64Array");
});
