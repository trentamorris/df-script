import { unboxPrimitiveObj } from "../../../src/utils/object";
import { assert, assertEqual } from "../../testHelper";

console.log("Running utils/object/unboxPrimitiveObj.test.ts...");

/** 1. unboxes number */
{
    assertEqual(unboxPrimitiveObj(Object(123)), 123, "unboxes number");
    assertEqual(unboxPrimitiveObj(Object("abc")), "abc", "unboxes string");
    assertEqual(unboxPrimitiveObj(Object(true)), true, "unboxes boolean");
    assertEqual(unboxPrimitiveObj(Object(100n)), 100n, "unboxes bigint");
}

/** 2. unboxes symbol */
{
    const sym = Symbol("s");
    assert(unboxPrimitiveObj(Object(sym)) === sym, "unboxes symbol");
    assertEqual(unboxPrimitiveObj(123), 123, "primitive number returned as-is");
    assertEqual(unboxPrimitiveObj(null), null, "null returned as-is");
}

/** 3. plain object returned as-is */
{
    const plain = { a: 1 };
    assert(unboxPrimitiveObj(plain) === plain, "plain object returned as-is");
}
