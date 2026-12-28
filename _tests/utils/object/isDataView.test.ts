import { isDataView } from "../../../src/utils/object";
import { assert, test } from "../../testHelper";

console.log("Running utils/object/isDataView.test.ts...");

/** 1. DataView is true */
test("1. DataView is true", () => {
    const dv = new DataView(new ArrayBuffer(8));
    assert(isDataView(dv), "DataView is true");
    assert(!isDataView(new ArrayBuffer(8)), "ArrayBuffer is not DataView");
    assert(!isDataView({ [Symbol.toStringTag]: "DataView" }), "spoofed DataView is false");
    assert(!isDataView(null), "null is false");
});
