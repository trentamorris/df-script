import { isSet } from "../../../src/utils/object";
import { assert, test } from "../../testHelper";

console.log("Running utils/object/isSet.test.ts...");

/** 1. new Set is Set */
test("1. new Set is Set", () => {
    assert(isSet(new Set()), "new Set is Set");
    assert(isSet(new Set([1, 2, 3])), "Set with items is Set");
    assert(!isSet({ [Symbol.toStringTag]: "Set" }), "spoofed Set is not Set");
    assert(!isSet(new Map()), "Map is not Set");
    assert(!isSet([]), "array is not Set");
});
