import { findRegex } from "../../../src/utils/string";
import { assertEqual, test } from "../../testHelper";

console.log("Running utils/string/findRegex.test.ts...");

/** 1. findRegex cases */
test("1. findRegex cases", () => {
    const res = findRegex("hello 123 world", /\d+/);
    assertEqual(res, 6, "finds byte offset index 6");
    assertEqual(findRegex("hello", /\d+/), null, "returns null when no match");
});
