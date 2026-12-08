import { toWords } from "../../../src/utils/string";
import { assertEqual } from "../../testHelper";

console.log("Running utils/string/toWords.test.ts...");

/** 1. Word splitting for camelCase, snake_case, and kebab-case */
{
    assertEqual(toWords("helloWorld"), ["hello", "World"], "splits camelCase");
    assertEqual(toWords("hello_world"), ["hello", "world"], "splits snake_case");
    assertEqual(toWords("hello-world"), ["hello", "world"], "splits kebab-case");
}

/** 2. Empty string returns empty array */
{
    assertEqual(toWords(""), [], "empty string returns empty array");
}

/** 3. Filters dangerous prototype pollution property keys */
{
    assertEqual(toWords("__proto__ constructor prototype safe_word"), ["safe", "word"], "filters dangerous prototype pollution property keys");
}
