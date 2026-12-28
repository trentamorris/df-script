import { test } from "../../testHelper";
import { joinArray } from "../../../src/utils/array";

console.log("Running utils/array/joinArray.test.ts...");

/** 1. Default and custom separators */
test("1. Default and custom separators", () => {
    if (joinArray([1, 2, 3]) !== "1,2,3") throw new Error("Expected '1,2,3'");
    if (joinArray(["a", "b", "c"], " - ") !== "a - b - c") throw new Error("Expected 'a - b - c'");
});

/** 2. Null and undefined handling */
test("2. Null and undefined handling", () => {
    if (joinArray([1, null, 2, undefined, 3], "-") !== "1--2--3") throw new Error("Expected '1--2--3'");
    if (joinArray([1, null, 2, undefined, 3], "-", { ignoreNulls: true }) !== "1-2-3") throw new Error("Expected '1-2-3'");
    if (joinArray([1, null, 2, undefined, 3], "-", { nullValue: "NULL" }) !== "1-NULL-2-NULL-3") throw new Error("Expected '1-NULL-2-NULL-3'");
});

/** 3. Prefix, suffix, and limit options */
test("3. Prefix, suffix, and limit options", () => {
    if (joinArray([1, 2, 3], ",", { prefix: "[", suffix: "]" }) !== "[1,2,3]") throw new Error("Expected '[1,2,3]'");
    if (joinArray([1, 2, 3, 4], ",", { limit: 2 }) !== "1,2...") throw new Error("Expected '1,2...'");
});
