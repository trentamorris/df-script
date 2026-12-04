declare const process: any;
import { changeCase } from "../../../src/utils/string";
import { assertEqual } from "../../testHelper";

console.log("=========================================");
console.log("STARTING CHANGECASE TESTS...");
console.log("=========================================");




try {

    assertEqual(changeCase("hello world", { format: "camel" }), "helloWorld", "camel");
    assertEqual(changeCase("hello world", { format: "pascal" }), "HelloWorld", "pascal");
    assertEqual(changeCase("hello world", { format: "snake" }), "hello_world", "snake");
    assertEqual(changeCase("hello world", { format: "kebab" }), "hello-world", "kebab");
    assertEqual(changeCase("hello world", { format: "title" }), "Hello World", "title");


    console.log(`SUCCESS: All changeCase tests passed!`);
} catch (err) {
    console.error(`FAILURE: changeCase test failed!`, err);
    process.exit(1);
}
