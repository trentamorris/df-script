import { isRegExp } from "../../../src/utils/object";
import { assert, nodeVm as _vm, test } from "../../testHelper";

test("literal RegExp is RegExp", () => {
    assert(isRegExp(/abc/), "literal RegExp is RegExp");
});

test("new RegExp is RegExp", () => {
    assert(isRegExp(new RegExp("abc")), "new RegExp is RegExp");
});

test("RegExp with flags is RegExp", () => {
    assert(isRegExp(/abc/gimsu), "RegExp with flags is RegExp");
});

test("RegExp subclass is RegExp", () => {
    class MyRegExp extends RegExp {}
    assert(isRegExp(new MyRegExp("abc", "i")), "RegExp subclass is RegExp");
});

test("RegExp reparented to null prototype is RegExp", () => {
    assert(isRegExp(Object.setPrototypeOf(/abc/, null)), "reparented RegExp is RegExp");
});

test("RegExp with throwing own source getter is still a RegExp", () => {
    const r = Object.defineProperty(/abc/, "source", {
        get() { throw new Error("own source threw"); }
    });
    assert(isRegExp(r), "RegExp with throwing own source getter is RegExp");
});

test("RegExp with overridden Symbol.toStringTag is still a RegExp", () => {
    const r = Object.defineProperty(/abc/, Symbol.toStringTag, { value: "Custom" });
    assert(isRegExp(r), "RegExp with overridden Symbol.toStringTag is RegExp");
});

test("spoofed RegExp tag is not RegExp", () => {
    assert(!isRegExp({ [Symbol.toStringTag]: "RegExp" }), "spoofed RegExp is not RegExp");
});

test("inherited RegExp tag spoof is not RegExp", () => {
    assert(!isRegExp(Object.create({ [Symbol.toStringTag]: "RegExp" })), "inherited tag spoof is not RegExp");
});

test("RegExp.prototype is not a RegExp", () => {
    assert(!isRegExp(RegExp.prototype), "RegExp.prototype is not RegExp");
});

test("Object.create(RegExp.prototype) is not a RegExp", () => {
    assert(!isRegExp(Object.create(RegExp.prototype)), "Object.create(RegExp.prototype) is not RegExp");
});

test("duck-typed RegExp is not a RegExp", () => {
    assert(!isRegExp({ source: "abc", flags: "g", test: () => true }), "duck-typed RegExp is not RegExp");
});

test("string regex is not RegExp", () => {
    assert(!isRegExp("/abc/"), "string regex is not RegExp");
});

test("null is not RegExp", () => {
    assert(!isRegExp(null), "null is not RegExp");
});

test("live Proxy wrapping RegExp is not RegExp", () => {
    assert(!isRegExp(new Proxy(/abc/, {})), "live Proxy wrapping RegExp is not RegExp");
});

test("revoked Proxy returns false without throwing in isRegExp", () => {
    const { proxy, revoke } = Proxy.revocable(/abc/, {});
    revoke();
    assert(!isRegExp(proxy), "revoked Proxy is not RegExp");
});

test("cross-realm RegExp is RegExp", () => {
    if (_vm) assert(isRegExp(_vm.runInNewContext("/abc/g")), "cross-realm RegExp is RegExp");
});

test("cross-realm RegExp subclass is RegExp", () => {
    if (_vm) assert(isRegExp(_vm.runInNewContext("new (class Sub extends RegExp {})('a')")), "cross-realm RegExp subclass is RegExp");
});

test("cross-realm RegExp.prototype is not RegExp", () => {
    if (_vm) assert(!isRegExp(_vm.runInNewContext("RegExp.prototype")), "cross-realm RegExp.prototype is not RegExp");
});
