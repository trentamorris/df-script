declare const process: any;
import { isBlankString } from "../../../src/utils/string";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ISBLANKSTRING TESTS...");
console.log("=========================================");




try {

    assert(isBlankString(""), "empty string is blank");
    assert(isBlankString("   "), "whitespace string is blank");
    assert(isBlankString("\t\n\r"), "tab/newline string is blank");
    assert(!isBlankString("a"), "'a' is not blank");
    assert(!isBlankString("  a  "), "'  a  ' is not blank");
    assert(!isBlankString(null as any), "null is not blank string");
    assert(!isBlankString(undefined as any), "undefined is not blank string");


    console.log(`SUCCESS: All isBlankString tests passed!`);
} catch (err) {
    console.error(`FAILURE: isBlankString test failed!`, err);
    process.exit(1);
}
