import { typedArrayTagGetter } from "../../../src/utils/object";
import { assert, assertEqual, test } from "../../testHelper";


test("typedArrayTagGetter is a function getter", () => {
    assert(typeof typedArrayTagGetter === "function", "typedArrayTagGetter is a function getter");
});

test("gets tag for Uint8Array", () => {
    const u8 = new Uint8Array(2);
    assertEqual(typedArrayTagGetter?.call(u8), "Uint8Array", "gets tag for Uint8Array");
});

test("gets tag for Float64Array", () => {
    const f64 = new Float64Array(2);
    assertEqual(typedArrayTagGetter?.call(f64), "Float64Array", "gets tag for Float64Array");
});
