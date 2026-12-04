declare const process: any;
import { isBigIntObj } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ISBIGINTOBJ TESTS...");
console.log("=========================================");




try {

    assert(isBigIntObj(Object(100n)), "Object(100n) is BigIntObj");
    assert(!isBigIntObj(100n), "primitive bigint is not BigIntObj");
    assert(!isBigIntObj({ [Symbol.toStringTag]: "BigInt" }), "spoofed BigInt is not BigIntObj");
    assert(!isBigIntObj(null), "null is not BigIntObj");


    console.log(`SUCCESS: All isBigIntObj tests passed!`);
} catch (err) {
    console.error(`FAILURE: isBigIntObj test failed!`, err);
    process.exit(1);
}
