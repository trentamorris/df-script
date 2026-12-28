import { isSharedArrayBuffer } from "../../../src/utils/object";
import { assert, test } from "../../testHelper";

console.log("Running utils/object/isSharedArrayBuffer.test.ts...");

/** 1. ArrayBuffer is not SharedArrayBuffer */
test("1. ArrayBuffer is not SharedArrayBuffer", () => {
    if (typeof SharedArrayBuffer !== "undefined") {
        assert(isSharedArrayBuffer(new SharedArrayBuffer(8)), "SharedArrayBuffer is true");
    }
    assert(!isSharedArrayBuffer(new ArrayBuffer(8)), "ArrayBuffer is not SharedArrayBuffer");
    assert(!isSharedArrayBuffer({ [Symbol.toStringTag]: "SharedArrayBuffer" }), "spoofed is false");
    assert(!isSharedArrayBuffer(null), "null is false");
});
