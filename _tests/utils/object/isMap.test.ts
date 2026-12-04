declare const process: any;
import { isMap } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ISMAP TESTS...");
console.log("=========================================");




try {

    assert(isMap(new Map()), "new Map is Map");
    assert(isMap(new Map([["a", 1]])), "Map with entries is Map");
    assert(!isMap({ [Symbol.toStringTag]: "Map" }), "spoofed Map is not Map");
    assert(!isMap(new Set()), "Set is not Map");
    assert(!isMap({}), "object is not Map");


    console.log(`SUCCESS: All isMap tests passed!`);
} catch (err) {
    console.error(`FAILURE: isMap test failed!`, err);
    process.exit(1);
}
