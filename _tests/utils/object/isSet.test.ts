import { isSet } from "../../../src/utils/object";
import { assert, test } from "../../testHelper";


test("new Set is Set", () => {
    assert(isSet(new Set()), "new Set is Set");
    assert(isSet(new Set([1, 2, 3])), "Set with items is Set");
    assert(!isSet({ [Symbol.toStringTag]: "Set" }), "spoofed Set is not Set");
    assert(!isSet(new Map()), "Map is not Set");
    assert(!isSet([]), "array is not Set");
});

test("revoked Proxy returns false without throwing in isSet", () => {
    const { proxy, revoke } = Proxy.revocable(new Set(), {});
    revoke();
    assert(!isSet(proxy), "revoked Proxy is not Set");
});
