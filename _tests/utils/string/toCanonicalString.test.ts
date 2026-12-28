import { toCanonicalString } from "../../../src/utils/string";
import { assert, assertEqual, test } from "../../testHelper";

console.log("Running utils/string/toCanonicalString.test.ts...");

/** 1. Canonical encoding of primitives, built-ins, arrays, and objects */
test("1. Canonical encoding of primitives, built-ins, arrays, and objects", () => {
    assertEqual(toCanonicalString(null), "v:null", "toCanonicalString null");
    assertEqual(toCanonicalString(undefined), "v:undefined", "toCanonicalString undefined");
    assertEqual(toCanonicalString("hello"), "s:5:hello", "toCanonicalString string");
    assertEqual(toCanonicalString(42), "number:42", "toCanonicalString number");
    assertEqual(toCanonicalString(true), "boolean:true", "toCanonicalString boolean");
    assertEqual(toCanonicalString(/abc/i), "r:6:/abc/i", "toCanonicalString regex");
    assertEqual(toCanonicalString(new Date(1777000)), "d:1777000", "toCanonicalString date");
    assertEqual(toCanonicalString(new Uint8Array([1, 2, 3])), "u:Uint8Array:5:1,2,3", "toCanonicalString Uint8Array");
    assertEqual(toCanonicalString([1, 2]), "a:[number:1\x01number:2]", "toCanonicalString array");
    assertEqual(toCanonicalString({ b: 2, a: 1 }), "o:{s:1:a\x00number:1\x01s:1:b\x00number:2}", "toCanonicalString object keys sorted");
});

/** 2. Canonical encoding keeps distinct Symbols unique and same Symbol consistent */
test("2. Canonical encoding keeps distinct Symbols unique and same Symbol consistent", () => {
    const sym1 = Symbol("id");
    const sym2 = Symbol("id");
    assert(toCanonicalString(sym1) !== toCanonicalString(sym2), "distinct Symbols with same description do not collide");
    assertEqual(toCanonicalString(sym1), toCanonicalString(sym1), "same Symbol produces consistent canonical string");
});
