declare const process: any;
import { escapeRegExp } from "../../../src/utils/string";
import { assertEqual } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ESCAPEREGEXP TESTS...");
console.log("=========================================");




try {

    assertEqual(escapeRegExp(".*+?^${}()|[]\\"), "\\.\\*\\+\\?\\^\\$\\\{\\}%(%)\\|\\[\\]\\\\".replace("%(%)", "\\(\\)"), "escapes special regex characters");
    assertEqual(escapeRegExp("hello"), "hello", "plain text unchanged");


    console.log(`SUCCESS: All escapeRegExp tests passed!`);
} catch (err) {
    console.error(`FAILURE: escapeRegExp test failed!`, err);
    process.exit(1);
}
