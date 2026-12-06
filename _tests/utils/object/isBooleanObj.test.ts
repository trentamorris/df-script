import { isBooleanObj } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("Running utils/object/isBooleanObj.test.ts...");

/** 1. Object(true) is BooleanObj */
{
    assert(isBooleanObj(Object(true)), "Object(true) is BooleanObj");
    assert(!isBooleanObj(true), "primitive boolean is not BooleanObj");
    assert(!isBooleanObj({ [Symbol.toStringTag]: "Boolean" }), "spoofed Boolean is not BooleanObj");
    assert(!isBooleanObj(null), "null is not BooleanObj");
}
