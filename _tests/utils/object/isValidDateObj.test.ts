import { isValidDateObj } from "../../../src/utils/object";
import { assert, test } from "../../testHelper";


test("valid Date is valid date obj", () => {
    assert(isValidDateObj(new Date()), "valid Date is valid date obj");
    assert(!isValidDateObj(new Date(NaN)), "invalid Date (NaN) is not valid date obj");
    assert(!isValidDateObj({ [Symbol.toStringTag]: "Date" }), "spoofed Date is not valid date obj");
    assert(!isValidDateObj(Object.create(Date.prototype)), "Date.prototype clone without slot is not valid date obj");
    assert(!isValidDateObj(null), "null is not valid date obj");
    assert(!isValidDateObj("2026-01-01"), "string date is not valid date obj");
});

test("revoked Proxy returns false without throwing in isValidDateObj", () => {
    const { proxy, revoke } = Proxy.revocable(new Date(), {});
    revoke();
    assert(!isValidDateObj(proxy), "revoked Proxy is not valid date obj");
});
