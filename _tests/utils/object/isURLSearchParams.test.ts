import { isURLSearchParams } from "../../../src/utils/object";
import { assert, test } from "../../testHelper";

console.log("Running utils/object/isURLSearchParams.test.ts...");

/** 1. URLSearchParams is true */
test("1. URLSearchParams is true", () => {
    assert(isURLSearchParams(new URLSearchParams("a=1")), "URLSearchParams is true");
    assert(!isURLSearchParams({ [Symbol.toStringTag]: "URLSearchParams" }), "spoofed URLSearchParams is false");
    assert(!isURLSearchParams("a=1"), "string is not URLSearchParams");
    assert(!isURLSearchParams(null), "null is not URLSearchParams");
});
