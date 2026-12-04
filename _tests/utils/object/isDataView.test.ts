declare const process: any;
import { isDataView } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ISDATAVIEW TESTS...");
console.log("=========================================");




try {

    const dv = new DataView(new ArrayBuffer(8));
    assert(isDataView(dv), "DataView is true");
    assert(!isDataView(new ArrayBuffer(8)), "ArrayBuffer is not DataView");
    assert(!isDataView({ [Symbol.toStringTag]: "DataView" }), "spoofed DataView is false");
    assert(!isDataView(null), "null is false");


    console.log(`SUCCESS: All isDataView tests passed!`);
} catch (err) {
    console.error(`FAILURE: isDataView test failed!`, err);
    process.exit(1);
}
