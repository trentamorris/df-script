import { isClass } from "../../../src/utils/object";
import { assert } from "../../testHelper";

console.log("Running utils/object/isClass.test.ts...");

/** 1. ES6 class is class */
{
    class BaseClass {}
    class SubClass extends BaseClass {}
    assert(isClass(BaseClass), "ES6 class is class");
    assert(isClass(SubClass), "extended ES6 class is class");
    assert(!isClass(function() {}), "standard function is not class");
    assert(!isClass(() => {}), "arrow function is not class");
    assert(isClass(Date), "Date constructor is class");
    assert(isClass(Map), "Map constructor is class");
    assert(isClass(Set), "Set constructor is class");
    assert(!isClass(Math), "Math is not class");
    assert(!isClass(JSON), "JSON is not class");
    assert(!isClass(null), "null is not class");
    assert(!isClass(undefined), "undefined is not class");
    assert(!isClass(123), "number is not class");
}
