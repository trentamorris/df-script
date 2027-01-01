import { isRegExp } from "../../../src/utils/object";
import { assert, test } from "../../testHelper";


test("literal RegExp is RegExp", () => {
    assert(isRegExp(/abc/), "literal RegExp is RegExp");
    assert(isRegExp(new RegExp("abc")), "new RegExp is RegExp");
    assert(!isRegExp({ [Symbol.toStringTag]: "RegExp" }), "spoofed RegExp is not RegExp");
    assert(!isRegExp("/abc/"), "string regex is not RegExp");
    assert(!isRegExp(null), "null is not RegExp");
});
