import { isDetachedBuffer } from "../../../src/utils/object";
import { assert, test } from "../../testHelper";

console.log("Running utils/object/isDetachedBuffer.test.ts...");

/** 1. fresh ArrayBuffer is not detached */
test("1. fresh ArrayBuffer is not detached", () => {
    const ab = new ArrayBuffer(8);
    assert(!isDetachedBuffer(ab), "fresh ArrayBuffer is not detached");
    assert(!isDetachedBuffer(null), "null is not detached buffer");
    assert(!isDetachedBuffer({}), "plain object is not detached buffer");
});
