import { isMap } from "../../../src/utils/object";
import { assert, test } from "../../testHelper";

console.log("Running utils/object/isMap.test.ts...");

/** 1. new Map is Map */
test("1. new Map is Map", () => {
    assert(isMap(new Map()), "new Map is Map");
    assert(isMap(new Map([["a", 1]])), "Map with entries is Map");
    assert(!isMap({ [Symbol.toStringTag]: "Map" }), "spoofed Map is not Map");
    assert(!isMap(new Set()), "Set is not Map");
    assert(!isMap({}), "object is not Map");
});
