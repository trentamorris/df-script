import { isSafeObjPropertyKey } from "../../../src/utils/object";
import { assertEqual, test } from "../../testHelper";

test("__proto__ is not a safe property key", () => {
    assertEqual(isSafeObjPropertyKey("__proto__"), false, "__proto__ is not a safe property key");
});

test("proto is not a safe property key", () => {
    assertEqual(isSafeObjPropertyKey("proto"), false, "proto is not a safe property key");
});

test("constructor is not a safe property key", () => {
    assertEqual(isSafeObjPropertyKey("constructor"), false, "constructor is not a safe property key");
});

test("prototype is not a safe property key", () => {
    assertEqual(isSafeObjPropertyKey("prototype"), false, "prototype is not a safe property key");
});

test("allowConstructor true allows constructor", () => {
    assertEqual(isSafeObjPropertyKey("constructor", { allowConstructor: true }), true, "allowConstructor: true allows constructor");
});

test("allowConstructor false rejects constructor", () => {
    assertEqual(isSafeObjPropertyKey("constructor", { allowConstructor: false }), false, "allowConstructor: false rejects constructor");
});

test("allowConstructor true still blocks __proto__", () => {
    assertEqual(isSafeObjPropertyKey("__proto__", { allowConstructor: true }), false, "__proto__ still blocked");
});

test("allowConstructor true still blocks proto", () => {
    assertEqual(isSafeObjPropertyKey("proto", { allowConstructor: true }), false, "proto still blocked");
});

test("allowConstructor true still blocks prototype", () => {
    assertEqual(isSafeObjPropertyKey("prototype", { allowConstructor: true }), false, "prototype still blocked");
});

test("standard string 'name' is a safe property key", () => {
    assertEqual(isSafeObjPropertyKey("name"), true, "standard string 'name' is a safe property key");
});

test("empty string is a safe property key", () => {
    assertEqual(isSafeObjPropertyKey(""), true, "empty string '' is a safe property key");
});

test("dotted string is a safe property key", () => {
    assertEqual(isSafeObjPropertyKey("foo.bar"), true, "dotted string is a safe property key");
});

test("numeric string '0' is a safe property key", () => {
    assertEqual(isSafeObjPropertyKey("0"), true, "numeric string '0' is a safe property key");
});

test("near-match '_proto' is a safe property key", () => {
    assertEqual(isSafeObjPropertyKey("_proto"), true, "near-match '_proto' is a safe property key");
});

test("case-differing 'CONSTRUCTOR' is a safe property key", () => {
    assertEqual(isSafeObjPropertyKey("CONSTRUCTOR"), true, "case-differing 'CONSTRUCTOR' is a safe property key");
});

test("toString is allowed as a safe property key", () => {
    assertEqual(isSafeObjPropertyKey("toString"), true, "toString allowed");
});

test("null returns false", () => {
    assertEqual(isSafeObjPropertyKey(null), false, "null returns false");
});

test("undefined returns false", () => {
    assertEqual(isSafeObjPropertyKey(undefined), false, "undefined returns false");
});

test("number returns false", () => {
    assertEqual(isSafeObjPropertyKey(123), false, "number 123 returns false");
});

test("boolean returns false", () => {
    assertEqual(isSafeObjPropertyKey(true), false, "boolean true returns false");
});

test("symbol returns false", () => {
    assertEqual(isSafeObjPropertyKey(Symbol("test")), false, "symbol returns false");
});

test("object returns false", () => {
    assertEqual(isSafeObjPropertyKey({}), false, "object returns false");
});

test("array returns false", () => {
    assertEqual(isSafeObjPropertyKey([]), false, "array returns false");
});

test("boxed String returns false", () => {
    assertEqual(isSafeObjPropertyKey(new String("name")), false, "boxed safe string returns false");
});

test("coercible object returns false", () => {
    assertEqual(isSafeObjPropertyKey({ toString: () => "name" }), false, "coercible object returns false");
});
