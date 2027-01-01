import { isClass } from "../../../src/utils/object";
import { assert, test } from "../../testHelper";


test("ES6 classes and subclasses are recognized as classes", () => {
    class BaseClass {}
    class SubClass extends BaseClass {}
    assert(isClass(BaseClass), "ES6 class is class");
    assert(isClass(SubClass), "extended ES6 class is class");
});

test("Standard and arrow functions are not classes", () => {
    assert(!isClass(function() {}), "standard function is not class");
    assert(!isClass(() => {}), "arrow function is not class");
});

test("Built-in constructors are recognized as classes", () => {
    assert(isClass(Date), "Date constructor is class");
    assert(isClass(Map), "Map constructor is class");
    assert(isClass(Set), "Set constructor is class");
});

test("Non-callable namespace objects (Math, JSON) are not classes", () => {
    assert(!isClass(Math), "Math is not class");
    assert(!isClass(JSON), "JSON is not class");
});

test("Null, undefined, and primitives are not classes", () => {
    assert(!isClass(null), "null is not class");
    assert(!isClass(undefined), "undefined is not class");
    assert(!isClass(123), "number is not class");
});
