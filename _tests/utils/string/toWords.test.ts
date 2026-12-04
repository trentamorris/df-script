declare const process: any;
import { toWords } from "../../../src/utils/string";
import { assertEqual } from "../../testHelper";

console.log("=========================================");
console.log("STARTING TOWORDS TESTS...");
console.log("=========================================");




try {

    assertEqual(toWords("helloWorld"), ["hello", "World"], "splits camelCase");
    assertEqual(toWords("hello_world"), ["hello", "world"], "splits snake_case");
    assertEqual(toWords("hello-world"), ["hello", "world"], "splits kebab-case");
    assertEqual(toWords(""), [], "empty string returns empty array");
    assertEqual(toWords("__proto__ constructor prototype safe_word"), ["safe", "word"], "filters dangerous prototype pollution property keys");


    console.log(`SUCCESS: All toWords tests passed!`);
} catch (err) {
    console.error(`FAILURE: toWords test failed!`, err);
    process.exit(1);
}
