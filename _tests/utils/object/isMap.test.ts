import { isMap } from "../../../src/utils/object";
import { assert, nodeVm as _vm, test } from "../../testHelper";

test("new Map is Map", () => {
    assert(isMap(new Map()), "new Map is Map");
});

test("Map with entries is Map", () => {
    assert(isMap(new Map([["a", 1]])), "Map with entries is Map");
});

test("Map subclass is Map", () => {
    class MyMap extends Map {}
    assert(isMap(new MyMap()), "Map subclass is Map");
});

test("Map reparented to null prototype is Map", () => {
    assert(isMap(Object.setPrototypeOf(new Map(), null)), "reparented Map is Map");
});

test("Map with throwing own size getter is still a Map", () => {
    const m = Object.defineProperty(new Map(), "size", {
        get() { throw new Error("own size threw"); }
    });
    assert(isMap(m), "Map with throwing own size getter is Map");
});

test("Map with overridden Symbol.toStringTag is still a Map", () => {
    const m = Object.defineProperty(new Map(), Symbol.toStringTag, { value: "Custom" });
    assert(isMap(m), "Map with overridden Symbol.toStringTag is Map");
});

test("spoofed Map tag is not Map", () => {
    assert(!isMap({ [Symbol.toStringTag]: "Map" }), "spoofed Map is not Map");
});

test("inherited Map tag spoof is not Map", () => {
    assert(!isMap(Object.create({ [Symbol.toStringTag]: "Map" })), "inherited tag spoof is not Map");
});

test("Set is not Map", () => {
    assert(!isMap(new Set()), "Set is not Map");
});

test("WeakMap is not Map", () => {
    assert(!isMap(new WeakMap()), "WeakMap is not Map");
});

test("Map.prototype is not Map", () => {
    assert(!isMap(Map.prototype), "Map.prototype is not Map");
});

test("Object.create(Map.prototype) is not Map", () => {
    assert(!isMap(Object.create(Map.prototype)), "Object.create(Map.prototype) is not Map");
});

test("duck-typed Map is not Map", () => {
    assert(!isMap({ size: 0, get() {}, set() {}, has() {} }), "duck-typed Map is not Map");
});

test("plain object is not Map", () => {
    assert(!isMap({}), "object is not Map");
});

test("null is not Map", () => {
    assert(!isMap(null), "null is not Map");
});

test("live Proxy wrapping Map is not Map", () => {
    assert(!isMap(new Proxy(new Map(), {})), "live Proxy wrapping Map is not Map");
});

test("revoked Proxy returns false without throwing in isMap", () => {
    const { proxy, revoke } = Proxy.revocable(new Map(), {});
    revoke();
    assert(!isMap(proxy), "revoked Proxy is not Map");
});

test("cross-realm Map is Map", () => {
    if (_vm) assert(isMap(_vm.runInNewContext("new Map([['a', 1]])")), "cross-realm Map is Map");
});

test("cross-realm Map subclass is Map", () => {
    if (_vm) assert(isMap(_vm.runInNewContext("new (class Sub extends Map {})()")), "cross-realm Map subclass is Map");
});

test("cross-realm Map.prototype is not Map", () => {
    if (_vm) assert(!isMap(_vm.runInNewContext("Map.prototype")), "cross-realm Map.prototype is not Map");
});
