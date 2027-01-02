import { escapeRegExp } from "../../../src/utils/string";
import { assertEqual, test } from "../../testHelper";

test("escapes special regex characters", () => {
    assertEqual(escapeRegExp(".*+?^${}()|[]\\"), "\\.\\*\\+\\?\\^\\$\\{\\}\\(\\)\\|\\[\\]\\\\", "escapes special regex characters");
});

test("plain text is unchanged", () => {
    assertEqual(escapeRegExp("hello"), "hello", "plain text unchanged");
});

test("empty string is unchanged", () => {
    assertEqual(escapeRegExp("", { mode: "tc39" }), "", "empty string");
});

test("empty options object matches default", () => {
    assertEqual(escapeRegExp("a.b", {}), escapeRegExp("a.b"), "{} matches default");
});

test("undefined mode matches default", () => {
    assertEqual(escapeRegExp("a.b", { mode: undefined }), escapeRegExp("a.b"), "mode: undefined matches default");
});

test("TC39 mode keeps space and underscore", () => {
    assertEqual(escapeRegExp("a b_c", { mode: "tc39" }), "a b_c", "TC39 keeps space and underscore");
});

test("ASCII mode escapes space and underscore", () => {
    assertEqual(escapeRegExp("a b_c", { mode: "ascii" as any }), "a\\ b\\_c", "ASCII mode escapes space and underscore");
});

test("ASCII mode keeps alphanumerics", () => {
    assertEqual(escapeRegExp("abcXYZ012", { mode: "ascii" as any }), "abcXYZ012", "ASCII mode keeps alphanumerics");
});

test("ASCII mode escapes controls and surrogates", () => {
    assertEqual(escapeRegExp("\x00\uD800", { mode: "ascii" as any }), "\\x00\\ud800", "ASCII mode escapes controls and surrogates");
});

test("null returns empty string", () => {
    assertEqual(escapeRegExp(null), "", "null returns empty string");
});

test("undefined returns empty string", () => {
    assertEqual(escapeRegExp(undefined), "", "undefined returns empty string");
});

test("number coerces and escapes dot", () => {
    assertEqual(escapeRegExp(1.5), "1\\.5", "number coerces and escapes dot");
});

test("boolean coerces to string", () => {
    assertEqual(escapeRegExp(true), "true", "boolean coerces to string");
});

test("bigint coerces to string", () => {
    assertEqual(escapeRegExp(42n), "42", "bigint coerces to string");
});

test("boxed String unboxes and escapes", () => {
    assertEqual(escapeRegExp(new String("a+b")), "a\\+b", "boxed String unboxes");
});

test("boxed Number unboxes and escapes", () => {
    assertEqual(escapeRegExp(new Number(3.14)), "3\\.14", "boxed Number unboxes");
});

test("RegExp escapes .source only", () => {
    assertEqual(escapeRegExp(/a+b/gi), "a\\+b", "RegExp escapes .source only");
});

test("empty RegExp escapes (?:)", () => {
    assertEqual(escapeRegExp(new RegExp("")), "\\(\\?\\:\\)", "empty RegExp escapes (?:)");
});

test("escapes extended TC39 punctuators", () => {
    const ext = "/#,=<>&!%:;@~'\"`-";
    assertEqual(escapeRegExp(ext, { mode: "tc39" }), "\\/\\#\\,\\=\\<\\>\\&\\!\\%\\:\\;\\@\\~\\'\\\"\\`\\-", "escapes extended TC39 punctuators");
});

test("escaped hyphen does not create a range inside character class", () => {
    const re = new RegExp(`[${escapeRegExp("a-z^]", { mode: "tc39" })}]`, "u");
    assertEqual(re.test("m"), false, "escaped '-' does not create a range");
});

test("escaped hyphen matches literal hyphen inside character class", () => {
    const re = new RegExp(`[${escapeRegExp("a-z^]", { mode: "tc39" })}]`, "u");
    assertEqual(re.test("-"), true, "matches literal '-'");
});

test("escaped leading caret does not negate character class", () => {
    const re = new RegExp(`[${escapeRegExp("^a", { mode: "tc39" })}]`, "u");
    assertEqual(re.test("b"), false, "escaped leading '^' does not negate class");
});

test("escaped leading caret matches literal caret inside character class", () => {
    const re = new RegExp(`[${escapeRegExp("^a", { mode: "tc39" })}]`, "u");
    assertEqual(re.test("^"), true, "matches literal '^'");
});

test("lone high surrogate min (0xD800) is escaped", () => {
    assertEqual(escapeRegExp("\uD800", { mode: "tc39" }), "\\ud800", "lone high surrogate min (0xD800)");
});

test("lone high surrogate max (0xDBFF) is escaped", () => {
    assertEqual(escapeRegExp("\uDBFF", { mode: "tc39" }), "\\udbff", "lone high surrogate max (0xDBFF)");
});

test("lone low surrogate min (0xDC00) is escaped", () => {
    assertEqual(escapeRegExp("\uDC00", { mode: "tc39" }), "\\udc00", "lone low surrogate min (0xDC00)");
});

test("lone low surrogate max (0xDFFF) is escaped", () => {
    assertEqual(escapeRegExp("\uDFFF", { mode: "tc39" }), "\\udfff", "lone low surrogate max (0xDFFF)");
});

test("0xD7FF adjacent to surrogates is unchanged", () => {
    assertEqual(escapeRegExp("\uD7FF", { mode: "tc39" }), "\uD7FF", "0xD7FF unchanged");
});

test("0xE000 adjacent to surrogates is unchanged", () => {
    assertEqual(escapeRegExp("\uE000", { mode: "tc39" }), "\uE000", "0xE000 unchanged");
});

test("valid surrogate pair emoji is preserved", () => {
    assertEqual(escapeRegExp("a🚀b", { mode: "tc39" }), "a🚀b", "valid surrogate pair preserved");
});

test("valid surrogate pairs with metacharacter preserve pairs", () => {
    assertEqual(escapeRegExp("🌍+🚀", { mode: "tc39" }), "🌍\\+🚀", "valid surrogate pairs with regex metachar");
});

test("mixed lone surrogates, valid pairs, and metacharacters round-trip", () => {
    const input = "\uD800[🚀]\uDFFF.\uDBFF\uDC00";
    const escaped = escapeRegExp(input, { mode: "tc39" });
    assertEqual(new RegExp(escaped, "u").test(input), true, "escaped mixed surrogate string round-trips");
});

test("C0 controls and DEL (0x7F) are escaped", () => {
    assertEqual(escapeRegExp("\x00\x09\x0a\x0d\x1f\x7f", { mode: "tc39" }), "\\x00\\t\\n\\r\\x1f\\x7f", "escapes C0 controls and DEL");
});

test("reversed surrogate pair escapes both as lone", () => {
    assertEqual(escapeRegExp("\uDC00\uD800", { mode: "tc39" }), "\\udc00\\ud800", "reversed pair: both lone");
});

test("lone high surrogate before valid pair", () => {
    assertEqual(escapeRegExp("\uD800\uD800\uDC00", { mode: "tc39" }), "\\ud800\uD800\uDC00", "lone high before valid pair");
});

test("valid pair before lone low surrogate", () => {
    assertEqual(escapeRegExp("\uD800\uDC00\uDC00", { mode: "tc39" }), "\uD800\uDC00\\udc00", "valid pair before lone low");
});

test("adjacent lone high surrogates are both escaped", () => {
    assertEqual(escapeRegExp("\uD800\uD800", { mode: "tc39" }), "\\ud800\\ud800", "adjacent lone highs");
});

test("adjacent lone low surrogates are both escaped", () => {
    assertEqual(escapeRegExp("\uDC00\uDC00", { mode: "tc39" }), "\\udc00\\udc00", "adjacent lone lows");
});

test("split surrogate pair escapes both", () => {
    assertEqual(escapeRegExp("\uD800a\uDC00", { mode: "tc39" }), "\\ud800a\\udc00", "split pair");
});

test("U+10000 valid pair is preserved", () => {
    assertEqual(escapeRegExp("\uD800\uDC00", { mode: "tc39" }), "\uD800\uDC00", "U+10000 valid pair preserved");
});

test("U+10FFFF valid pair is preserved", () => {
    assertEqual(escapeRegExp("\uDBFF\uDFFF", { mode: "tc39" }), "\uDBFF\uDFFF", "U+10FFFF valid pair preserved");
});

test("escaped lone high surrogate does not match valid pair", () => {
    assertEqual(new RegExp(escapeRegExp("\uD800", { mode: "tc39" }), "u").test("\uD800\uDC00"), false, "escaped lone high must not match valid pair");
});

test("backspace escapes as \\x08 not \\b", () => {
    assertEqual(escapeRegExp("\x08", { mode: "tc39" }), "\\x08", "backspace must be \\x08 not \\b");
});

test("NUL followed by 0 does not become octal", () => {
    assertEqual(escapeRegExp("\x000", { mode: "tc39" }), "\\x000", "NUL followed by 0 must not become octal");
});

test("vertical tab and form feed escape as \\v and \\f", () => {
    assertEqual(escapeRegExp("\x0b\x0c", { mode: "tc39" }), "\\v\\f", "vertical tab and form feed");
});

test("hex control escapes are zero-padded and lowercase", () => {
    assertEqual(escapeRegExp("\x01\x0e\x0f\x10", { mode: "tc39" }), "\\x01\\x0e\\x0f\\x10", "hex zero-padding and lowercase");
});

test("C1 control boundary (0x80) is untouched", () => {
    assertEqual(escapeRegExp("\x80", { mode: "tc39" }), "\x80", "C1 control boundary (0x80) untouched");
});

test("double-escapes already-escaped \\ud800", () => {
    const escaped = escapeRegExp("\\ud800", { mode: "tc39" });
    assertEqual(new RegExp(`^${escaped}$`, "u").test("\\ud800"), true, "double-escapes \\ud800");
});

test("double-escapes already-escaped \\x00", () => {
    const escaped = escapeRegExp("\\x00", { mode: "tc39" });
    assertEqual(new RegExp(`^${escaped}$`, "u").test("\\x00"), true, "double-escapes \\x00");
});

test("double-escapes already-escaped \\d", () => {
    const escaped = escapeRegExp("\\d", { mode: "tc39" });
    assertEqual(new RegExp(`^${escaped}$`, "u").test("\\d"), true, "double-escapes \\d");
});

test("double-escapes already-escaped \\\\", () => {
    const escaped = escapeRegExp("\\\\", { mode: "tc39" });
    assertEqual(new RegExp(`^${escaped}$`, "u").test("\\\\"), true, "double-escapes \\\\");
});

test("escaped dot rejects 'a'", () => {
    assertEqual(new RegExp(`^${escapeRegExp(".")}$`).test("a"), false, "escaped dot rejects 'a'");
});

test("escaped plus rejects 'aab'", () => {
    assertEqual(new RegExp(`^${escapeRegExp("a+b")}$`).test("aab"), false, "escaped plus rejects 'aab'");
});
