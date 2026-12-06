import { isNumberObj } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("Running utils/object/isNumberObj.test.ts...");

/** 1. Object(123) is NumberObj */
{
    assert(isNumberObj(Object(123)), "Object(123) is NumberObj");
    assert(!isNumberObj(123), "primitive number is not NumberObj");
    assert(!isNumberObj({ [Symbol.toStringTag]: "Number" }), "spoofed Number is not NumberObj");
    assert(!isNumberObj(null), "null is not NumberObj");
}
