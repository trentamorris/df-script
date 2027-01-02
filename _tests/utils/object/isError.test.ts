import { isError } from "../../../src/utils/object";
import { assert, nodeVm as _vm, test } from "../../testHelper";

test("Error is Error", () => {
    assert(isError(new Error("boom")), "Error is Error");
});

test("TypeError is Error", () => {
    assert(isError(new TypeError("type")), "TypeError is Error");
});

test("RangeError is Error", () => {
    assert(isError(new RangeError("range")), "RangeError is Error");
});

test("Custom Error subclass is Error", () => {
    class CustomError extends Error {}
    assert(isError(new CustomError("custom")), "custom Error subclass is Error");
});

test("Error reparented to null prototype is still an Error", () => {
    assert(isError(Object.setPrototypeOf(new Error("reparented"), null)), "reparented Error is Error");
});

test("Duck-typed object is not Error", () => {
    assert(!isError({ message: "boom" }), "duck-typed object is not Error");
});

test("null is not Error", () => {
    assert(!isError(null), "null is not Error");
});

test("Error.prototype is not Error", () => {
    assert(!isError(Error.prototype), "Error.prototype is not Error");
});

test("Own Symbol.toStringTag Error spoof is not Error", () => {
    assert(!isError({ [Symbol.toStringTag]: "Error" }), "own Symbol.toStringTag spoof is not Error");
});

test("Object inheriting Symbol.toStringTag Error is not an Error", () => {
    const spoofed = Object.create({ [Symbol.toStringTag]: "Error" });
    assert(!isError(spoofed), "inherited Symbol.toStringTag Error is not Error");
});

test("Class with Symbol.toStringTag getter returning Error is not an Error", () => {
    class FakeError {
        get [Symbol.toStringTag]() { return "Error"; }
    }
    assert(!isError(new FakeError()), "class with Symbol.toStringTag getter Error is not Error");
});

test("Object.create(Error.prototype) is not an Error", () => {
    assert(!isError(Object.create(Error.prototype)), "Object.create(Error.prototype) is not Error");
});

test("Object.create(new Error()) is not an Error", () => {
    assert(!isError(Object.create(new Error("x"))), "Object.create(new Error()) is not Error");
});

test("Live Proxy wrapping an Error is not an Error", () => {
    assert(!isError(new Proxy(new Error("x"), {})), "live Proxy wrapping Error is not Error");
});

test("Throwing Symbol.toStringTag getter returns false without throwing", () => {
    const throwingTag = Object.defineProperty({}, Symbol.toStringTag, {
        get() { throw new Error("boom"); }
    });
    assert(!isError(throwingTag), "throwing tag getter is not Error");
});

test("revoked Proxy returns false without throwing in isError", () => {
    const { proxy, revoke } = Proxy.revocable(new Error("boom"), {});
    revoke();
    assert(!isError(proxy), "revoked Proxy is not Error");
});

test("Cross-realm Error is Error", () => {
    if (_vm) assert(isError(_vm.runInNewContext("new Error('x')")), "cross-realm Error is Error");
});

test("Cross-realm Error subclass is Error", () => {
    if (_vm) assert(isError(_vm.runInNewContext("new (class Sub extends Error {})('x')")), "cross-realm Error subclass is Error");
});
