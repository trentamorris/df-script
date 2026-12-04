declare const process: any;
import { isSet } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ISSET TESTS...");
console.log("=========================================");




try {

    assert(isSet(new Set()), "new Set is Set");
    assert(isSet(new Set([1, 2, 3])), "Set with items is Set");
    assert(!isSet({ [Symbol.toStringTag]: "Set" }), "spoofed Set is not Set");
    assert(!isSet(new Map()), "Map is not Set");
    assert(!isSet([]), "array is not Set");


    console.log(`SUCCESS: All isSet tests passed!`);
} catch (err) {
    console.error(`FAILURE: isSet test failed!`, err);
    process.exit(1);
}
