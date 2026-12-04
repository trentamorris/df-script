declare const process: any;
import { isPlainObj } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("=========================================");
console.log("STARTING ISPLAINOBJ TESTS...");
console.log("=========================================");




try {

    assert(isPlainObj({}), "literal {} is plain obj");
    assert(isPlainObj(Object.create(null)), "Object.create(null) is plain obj");
    assert(isPlainObj(new Object()), "new Object is plain obj");
    assert(!isPlainObj(null), "null is not plain obj");
    assert(!isPlainObj([]), "array is not plain obj");
    assert(!isPlainObj(new Date()), "Date is not plain obj");
    assert(!isPlainObj(new Map()), "Map is not plain obj");
    class MyClass {}
    assert(!isPlainObj(new MyClass()), "class instance is not plain obj");
    const HostProto = Object.create(Object.prototype, {
        [Symbol.toStringTag]: { value: "HTMLDivElement" }
    });
    const hostLikeObj = Object.create(HostProto);
    assert(!isPlainObj(hostLikeObj), "Host-like object with custom prototype is not plain");


    console.log(`SUCCESS: All isPlainObj tests passed!`);
} catch (err) {
    console.error(`FAILURE: isPlainObj test failed!`, err);
    process.exit(1);
}
