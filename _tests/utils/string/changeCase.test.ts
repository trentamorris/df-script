import { changeCase } from "../../../src/utils/string";
import { assertEqual, test } from "../../testHelper";

console.log("Running utils/string/changeCase.test.ts...");

/** 1. changeCase formats */
test("1. changeCase formats", () => {
    assertEqual(changeCase("hello world", { format: "camel" }), "helloWorld", "camel");
    assertEqual(changeCase("hello world", { format: "pascal" }), "HelloWorld", "pascal");
    assertEqual(changeCase("hello world", { format: "snake" }), "hello_world", "snake");
    assertEqual(changeCase("hello world", { format: "kebab" }), "hello-world", "kebab");
    assertEqual(changeCase("hello world", { format: "title" }), "Hello World", "title");
});
