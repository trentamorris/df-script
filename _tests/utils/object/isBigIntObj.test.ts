import { isBigIntObj } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("Running utils/object/isBigIntObj.test.ts...");

/** 1. Object(100n) is BigIntObj */
{
    assert(isBigIntObj(Object(100n)), "Object(100n) is BigIntObj");
    assert(!isBigIntObj(100n), "primitive bigint is not BigIntObj");
    assert(!isBigIntObj({ [Symbol.toStringTag]: "BigInt" }), "spoofed BigInt is not BigIntObj");
    assert(!isBigIntObj(null), "null is not BigIntObj");
}
