import { isPlainObj } from "../../../src/utils/object";
import { assert, test } from "../../testHelper";

console.log("Running utils/object/isPlainObj.test.ts...");

/** 1. Literal {}, null-prototype, and new Object() are plain objects */
test("1. Literal {}, null-prototype, and new Object() are plain objects", () => {
    assert(isPlainObj({}), "literal {} is plain obj");
    assert(isPlainObj(Object.create(null)), "Object.create(null) is plain obj");
    assert(isPlainObj(new Object()), "new Object is plain obj");
});

/** 2. null, array, Date, and Map are not plain objects */
test("2. null, array, Date, and Map are not plain objects", () => {
    assert(!isPlainObj(null), "null is not plain obj");
    assert(!isPlainObj([]), "array is not plain obj");
    assert(!isPlainObj(new Date()), "Date is not plain obj");
    assert(!isPlainObj(new Map()), "Map is not plain obj");
});

/** 3. class instance is not plain obj */
test("3. class instance is not plain obj", () => {
    class MyClass {}
    assert(!isPlainObj(new MyClass()), "class instance is not plain obj");
});

/** 4. Host-like object with custom prototype is not plain */
test("4. Host-like object with custom prototype is not plain", () => {
    const HostProto = Object.create(Object.prototype, {
        [Symbol.toStringTag]: { value: "HTMLDivElement" }
    });
    const hostLikeObj = Object.create(HostProto);
    assert(!isPlainObj(hostLikeObj), "Host-like object with custom prototype is not plain");
});
