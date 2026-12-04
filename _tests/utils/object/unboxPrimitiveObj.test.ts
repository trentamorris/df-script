declare const process: any;
import { unboxPrimitiveObj } from "../../../src/utils/object";
import { assert, assertEqual } from "../../testHelper";

console.log("=========================================");
console.log("STARTING UNBOXPRIMITIVEOBJ TESTS...");
console.log("=========================================");




try {

    assertEqual(unboxPrimitiveObj(Object(123)), 123, "unboxes number");
    assertEqual(unboxPrimitiveObj(Object("abc")), "abc", "unboxes string");
    assertEqual(unboxPrimitiveObj(Object(true)), true, "unboxes boolean");
    assertEqual(unboxPrimitiveObj(Object(100n)), 100n, "unboxes bigint");
    const sym = Symbol("s");
    assert(unboxPrimitiveObj(Object(sym)) === sym, "unboxes symbol");
    assertEqual(unboxPrimitiveObj(123), 123, "primitive number returned as-is");
    assertEqual(unboxPrimitiveObj(null), null, "null returned as-is");
    const plain = { a: 1 };
    assert(unboxPrimitiveObj(plain) === plain, "plain object returned as-is");


    console.log(`SUCCESS: All unboxPrimitiveObj tests passed!`);
} catch (err) {
    console.error(`FAILURE: unboxPrimitiveObj test failed!`, err);
    process.exit(1);
}
