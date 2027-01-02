import { isURLSearchParams } from "../../../src/utils/object";
import { assert, test } from "../../testHelper";


test("URLSearchParams is true", () => {
    assert(isURLSearchParams(new URLSearchParams("a=1")), "URLSearchParams is true");
    assert(!isURLSearchParams({ [Symbol.toStringTag]: "URLSearchParams" }), "spoofed URLSearchParams is false");
    assert(!isURLSearchParams("a=1"), "string is not URLSearchParams");
    assert(!isURLSearchParams(null), "null is not URLSearchParams");
});

test("revoked Proxy returns false without throwing in isURLSearchParams", () => {
    const { proxy, revoke } = Proxy.revocable(new URLSearchParams("a=1"), {});
    revoke();
    assert(!isURLSearchParams(proxy), "revoked Proxy is not URLSearchParams");
});
