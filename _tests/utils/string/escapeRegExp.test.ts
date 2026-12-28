import { escapeRegExp } from "../../../src/utils/string";
import { assertEqual, test } from "../../testHelper";

console.log("Running utils/string/escapeRegExp.test.ts...");

/** 1. escapeRegExp special characters */
test("1. escapeRegExp special characters", () => {
    assertEqual(escapeRegExp(".*+?^${}()|[]\\"), "\\.\\*\\+\\?\\^\\$\\\{\\}%(%)\\|\\[\\]\\\\".replace("%(%)", "\\(\\)"), "escapes special regex characters");
    assertEqual(escapeRegExp("hello"), "hello", "plain text unchanged");
});

/** 2. Lone high and low surrogate boundaries */
test("2. Lone high and low surrogate boundaries", () => {
    assertEqual(escapeRegExp("\uD800", { mode: "tc39" }), "\\ud800", "lone high surrogate min (0xD800)");
    assertEqual(escapeRegExp("\uDBFF", { mode: "tc39" }), "\\udbff", "lone high surrogate max (0xDBFF)");
    assertEqual(escapeRegExp("\uDC00", { mode: "tc39" }), "\\udc00", "lone low surrogate min (0xDC00)");
    assertEqual(escapeRegExp("\uDFFF", { mode: "tc39" }), "\\udfff", "lone low surrogate max (0xDFFF)");
});

/** 3. Adjacent non-surrogate boundaries (0xD7FF and 0xE000) are not escaped as surrogates */
test("3. Adjacent non-surrogate boundaries (0xD7FF and 0xE000) are not escaped as surrogates", () => {
    assertEqual(escapeRegExp("\uD7FF", { mode: "tc39" }), "\uD7FF", "0xD7FF unchanged");
    assertEqual(escapeRegExp("\uE000", { mode: "tc39" }), "\uE000", "0xE000 unchanged");
});

/** 4. Valid surrogate pairs (emoji) are preserved as code points, not split */
test("4. Valid surrogate pairs (emoji) are preserved as code points, not split", () => {
    assertEqual(escapeRegExp("a🚀b", { mode: "tc39" }), "a🚀b", "valid surrogate pair preserved");
    assertEqual(escapeRegExp("🌍+🚀", { mode: "tc39" }), "🌍\\+🚀", "valid surrogate pairs with regex metachar");
});

/** 5. Mixed lone surrogates, valid pairs, and metacharacters */
test("5. Mixed lone surrogates, valid pairs, and metacharacters", () => {
    const input = "\uD800[🚀]\uDFFF.\uDBFF\uDC00";
    const escaped = escapeRegExp(input, { mode: "tc39" });
    const re = new RegExp(escaped, "u");
    assertEqual(re.test(input), true, "escaped mixed surrogate string round-trips");
});

/** 6. C0 control characters and DEL (0x7F) */
test("6. C0 control characters and DEL (0x7F)", () => {
    assertEqual(escapeRegExp("\x00\x09\x0a\x0d\x1f\x7f", { mode: "tc39" }), "\\x00\\t\\n\\r\\x1f\\x7f", "escapes C0 controls and DEL");
});

/** 7. Tricky surrogate sequences (cursor & pairing) */
test("7. Tricky surrogate sequences (cursor & pairing)", () => {
    assertEqual(escapeRegExp("\uDC00\uD800", { mode: "tc39" }), "\\udc00\\ud800", "reversed pair: both lone");
    assertEqual(escapeRegExp("\uD800\uD800\uDC00", { mode: "tc39" }), "\\ud800\uD800\uDC00", "lone high before valid pair");
    assertEqual(escapeRegExp("\uD800\uDC00\uDC00", { mode: "tc39" }), "\uD800\uDC00\\udc00", "valid pair before lone low");
    assertEqual(escapeRegExp("\uD800\uD800", { mode: "tc39" }), "\\ud800\\ud800", "adjacent lone highs");
    assertEqual(escapeRegExp("\uDC00\uDC00", { mode: "tc39" }), "\\udc00\\udc00", "adjacent lone lows");
    assertEqual(escapeRegExp("\uD800a\uDC00", { mode: "tc39" }), "\\ud800a\\udc00", "split pair");
    assertEqual(escapeRegExp("\uD800\uDC00", { mode: "tc39" }), "\uD800\uDC00", "U+10000 valid pair preserved");
    assertEqual(escapeRegExp("\uDBFF\uDFFF", { mode: "tc39" }), "\uDBFF\uDFFF", "U+10FFFF valid pair preserved");
    assertEqual(new RegExp(escapeRegExp("\uD800", { mode: "tc39" }), "u").test("\uD800\uDC00"), false, "escaped lone high must not match valid pair");
});

/** 8. Control-escape traps & hex padding */
test("8. Control-escape traps & hex padding", () => {
    assertEqual(escapeRegExp("\x08", { mode: "tc39" }), "\\x08", "backspace must be \\x08 not \\b");
    assertEqual(escapeRegExp("\x000", { mode: "tc39" }), "\\x000", "NUL followed by 0 must not become octal");
    assertEqual(escapeRegExp("\x0b\x0c", { mode: "tc39" }), "\\v\\f", "vertical tab and form feed");
    assertEqual(escapeRegExp("\x01\x0e\x0f\x10", { mode: "tc39" }), "\\x01\\x0e\\x0f\\x10", "hex zero-padding and lowercase");
    assertEqual(escapeRegExp("\x80", { mode: "tc39" }), "\x80", "C1 control boundary (0x80) untouched");
});

/** 9. Boundary inputs, already-escaped literals, negative exact matches & mode isolation */
test("9. Boundary inputs, already-escaped literals, negative exact matches & mode isolation", () => {
    assertEqual(escapeRegExp("", { mode: "tc39" }), "", "empty string");
    for (const lit of ["\\ud800", "\\x00", "\\d", "\\\\"]) {
        const escaped = escapeRegExp(lit, { mode: "tc39" });
        assertEqual(new RegExp(`^${escaped}$`, "u").test(lit), true, `double-escapes ${lit}`);
    }
    assertEqual(new RegExp(`^${escapeRegExp(".")}$`).test("a"), false, "escaped dot rejects 'a'");
    assertEqual(new RegExp(`^${escapeRegExp("a+b")}$`).test("aab"), false, "escaped plus rejects 'aab'");
    assertEqual(escapeRegExp("a.b", {}), escapeRegExp("a.b"), "{} matches default");
    assertEqual(escapeRegExp("a.b", { mode: undefined }), escapeRegExp("a.b"), "mode: undefined matches default");
});
