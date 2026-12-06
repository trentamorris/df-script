import { escapeRegExp } from "../../../src/utils/string";
import { assertEqual } from "../../testHelper";

console.log("Running utils/string/escapeRegExp.test.ts...");

/** 1. escapeRegExp special characters */
{
    assertEqual(escapeRegExp(".*+?^${}()|[]\\"), "\\.\\*\\+\\?\\^\\$\\\{\\}%(%)\\|\\[\\]\\\\".replace("%(%)", "\\(\\)"), "escapes special regex characters");
    assertEqual(escapeRegExp("hello"), "hello", "plain text unchanged");
}
