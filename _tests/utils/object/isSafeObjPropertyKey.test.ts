import { isSafeObjPropertyKey } from "../../../src/utils/object";
import { assertEqual, test } from "../../testHelper";

console.log("Running utils/object/isSafeObjPropertyKey.test.ts...");

/** 1. Prototype pollution keys must return false */
test("1. Prototype pollution keys must return false", () => {
    assertEqual(isSafeObjPropertyKey("__proto__"), false, "__proto__ is not a safe property key");
    assertEqual(isSafeObjPropertyKey("proto"), false, "proto is not a safe property key");
    assertEqual(isSafeObjPropertyKey("constructor"), false, "constructor is not a safe property key");
    assertEqual(isSafeObjPropertyKey("prototype"), false, "prototype is not a safe property key");
});

/** 2. Standard safe string keys must return true */
test("2. Standard safe string keys must return true", () => {
    assertEqual(isSafeObjPropertyKey("name"), true, "standard string 'name' is a safe property key");
    assertEqual(isSafeObjPropertyKey("id"), true, "standard string 'id' is a safe property key");
    assertEqual(isSafeObjPropertyKey(""), true, "empty string '' is a safe property key");
    assertEqual(isSafeObjPropertyKey("foo.bar"), true, "dotted string is a safe property key");
    assertEqual(isSafeObjPropertyKey("0"), true, "numeric string '0' is a safe property key");
    assertEqual(isSafeObjPropertyKey("_proto"), true, "near-match '_proto' is a safe property key");
    assertEqual(isSafeObjPropertyKey("prototype_"), true, "near-match 'prototype_' is a safe property key");
    assertEqual(isSafeObjPropertyKey("CONSTRUCTOR"), true, "case-differing 'CONSTRUCTOR' is a safe property key");
});

/** 3. Non-string inputs must return false */
test("3. Non-string inputs must return false", () => {
    assertEqual(isSafeObjPropertyKey(null), false, "null returns false");
    assertEqual(isSafeObjPropertyKey(undefined), false, "undefined returns false");
    assertEqual(isSafeObjPropertyKey(123), false, "number 123 returns false");
    assertEqual(isSafeObjPropertyKey(0), false, "number 0 returns false");
    assertEqual(isSafeObjPropertyKey(true), false, "boolean true returns false");
    assertEqual(isSafeObjPropertyKey(false), false, "boolean false returns false");
    assertEqual(isSafeObjPropertyKey(Symbol("test")), false, "symbol returns false");
    assertEqual(isSafeObjPropertyKey({}), false, "object returns false");
    assertEqual(isSafeObjPropertyKey([]), false, "array returns false");
});
