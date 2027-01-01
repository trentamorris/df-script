import { isError } from "../../../src/utils/object";
import { assert, test } from "../../testHelper";


test("Error is Error", () => {
    assert(isError(new Error("boom")), "Error is Error");
    assert(isError(new TypeError("type")), "TypeError is Error");
    assert(isError(new RangeError("range")), "RangeError is Error");
    assert(!isError({ message: "boom" }), "duck-typed object is not Error");
    assert(!isError(null), "null is not Error");
});
