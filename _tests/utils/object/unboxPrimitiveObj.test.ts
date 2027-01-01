import { unboxPrimitiveObj } from "../../../src/utils/object";
import { assert, assertEqual, test } from "../../testHelper";


test("unboxes boxed number", () => {
    assertEqual(unboxPrimitiveObj(Object(123)), 123, "unboxes number");
});

test("unboxes boxed string", () => {
    assertEqual(unboxPrimitiveObj(Object("abc")), "abc", "unboxes string");
});

test("unboxes boxed boolean", () => {
    assertEqual(unboxPrimitiveObj(Object(true)), true, "unboxes boolean");
});

test("unboxes boxed bigint", () => {
    assertEqual(unboxPrimitiveObj(Object(100n)), 100n, "unboxes bigint");
});

test("unboxes boxed symbol", () => {
    const sym = Symbol("s");
    assert(unboxPrimitiveObj(Object(sym)) === sym, "unboxes symbol");
});

test("primitive number and null returned as-is", () => {
    assertEqual(unboxPrimitiveObj(123), 123, "primitive number returned as-is");
    assertEqual(unboxPrimitiveObj(null), null, "null returned as-is");
});

test("plain object returned as-is", () => {
    const plain = { a: 1 };
    assert(unboxPrimitiveObj(plain) === plain, "plain object returned as-is");
});
