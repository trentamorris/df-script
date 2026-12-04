declare const process: any;
import { findRegex } from "../../../src/utils/string";
import { assertEqual } from "../../testHelper";

console.log("=========================================");
console.log("STARTING FINDREGEX TESTS...");
console.log("=========================================");




try {

    const res = findRegex("hello 123 world", /\d+/);
    assertEqual(res, 6, "finds byte offset index 6");
    assertEqual(findRegex("hello", /\d+/), null, "returns null when no match");


    console.log(`SUCCESS: All findRegex tests passed!`);
} catch (err) {
    console.error(`FAILURE: findRegex test failed!`, err);
    process.exit(1);
}
