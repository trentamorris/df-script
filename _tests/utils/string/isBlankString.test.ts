import { isBlankString } from "../../../src/utils/string";
import { assert, test } from "../../testHelper";

console.log("Running utils/string/isBlankString.test.ts...");

/** 1. isBlankString cases */
test("1. isBlankString cases", () => {
    assert(isBlankString(""), "empty string is blank");
    assert(isBlankString("   "), "whitespace string is blank");
    assert(isBlankString("\t\n\r"), "tab/newline string is blank");
    assert(!isBlankString("a"), "'a' is not blank");
    assert(!isBlankString("  a  "), "'  a  ' is not blank");
    assert(!isBlankString(null as any), "null is not blank string");
    assert(!isBlankString(undefined as any), "undefined is not blank string");
});
