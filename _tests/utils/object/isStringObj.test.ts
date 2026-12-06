import { isStringObj } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("Running utils/object/isStringObj.test.ts...");

/** 1. Object('hello') is StringObj */
{
    assert(isStringObj(Object("hello")), "Object('hello') is StringObj");
    assert(!isStringObj("hello"), "primitive string is not StringObj");
    assert(!isStringObj({ [Symbol.toStringTag]: "String" }), "spoofed String is not StringObj");
    assert(!isStringObj(null), "null is not StringObj");
}
