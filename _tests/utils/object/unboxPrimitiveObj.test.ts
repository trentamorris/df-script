import { unboxPrimitiveObj } from "../../../src/utils/object";
import { assert, assertEqual, test } from "../../testHelper";

console.log("Running utils/object/unboxPrimitiveObj.test.ts...");

/** 1. unboxes boxed number */
test("1. unboxes boxed number", () => {
    assertEqual(unboxPrimitiveObj(Object(123)), 123, "unboxes number");
});

/** 2. unboxes boxed string */
test("2. unboxes boxed string", () => {
    assertEqual(unboxPrimitiveObj(Object("abc")), "abc", "unboxes string");
});

/** 3. unboxes boxed boolean */
test("3. unboxes boxed boolean", () => {
    assertEqual(unboxPrimitiveObj(Object(true)), true, "unboxes boolean");
});

/** 4. unboxes boxed bigint */
test("4. unboxes boxed bigint", () => {
    assertEqual(unboxPrimitiveObj(Object(100n)), 100n, "unboxes bigint");
});

/** 5. unboxes boxed symbol */
test("5. unboxes boxed symbol", () => {
    const sym = Symbol("s");
    assert(unboxPrimitiveObj(Object(sym)) === sym, "unboxes symbol");
});

/** 6. primitive number and null returned as-is */
test("6. primitive number and null returned as-is", () => {
    assertEqual(unboxPrimitiveObj(123), 123, "primitive number returned as-is");
    assertEqual(unboxPrimitiveObj(null), null, "null returned as-is");
});

/** 7. plain object returned as-is */
test("7. plain object returned as-is", () => {
    const plain = { a: 1 };
    assert(unboxPrimitiveObj(plain) === plain, "plain object returned as-is");
});
