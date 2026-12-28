import { replaceString } from "../../../src/utils/string";
import { assertEqual, test } from "../../testHelper";

console.log("Running utils/string/replaceString.test.ts...");

/** 1. Null and undefined guards */
test("1. Null and undefined guards", () => {
    assertEqual(replaceString(null, "foo", "bar"), null, "null string returns null");
    assertEqual(replaceString(undefined, "foo", "bar"), null, "undefined string returns null");
    assertEqual(replaceString("hello", null as any, "bar"), null, "null pattern returns null");
    assertEqual(replaceString("hello", "foo", null as any), null, "null replacement returns null");
});

/** 2. Empty string input and empty string pattern */
test("2. Empty string input and empty string pattern", () => {
    assertEqual(replaceString("", "foo", "bar"), "", "empty string returns empty string");
    assertEqual(replaceString("hello", "", "X"), "Xhello", "empty string pattern matches at index 0");
});

/** 3. n options (counts, 0, negative, Infinity, floats) */
test("3. n options (counts, 0, negative, Infinity, floats)", () => {
    assertEqual(replaceString("aaaa", "a", "b", { n: 0 }), "aaaa", "n=0 performs no replacements");
    assertEqual(replaceString("aaaa", "a", "b", { n: 1 }), "baaa", "default n=1 replaces first occurrence");
    assertEqual(replaceString("aaaa", "a", "b", { n: 2 }), "bbaa", "n=2 replaces first 2 occurrences");
    assertEqual(replaceString("aaaa", "a", "b", { n: 2.9 }), "bbaa", "n=2.9 truncates to 2");
    assertEqual(replaceString("aaaa", "a", "b", { n: -1 }), "bbbb", "n=-1 replaces all occurrences");
    assertEqual(replaceString("aaaa", "a", "b", { n: Infinity }), "bbbb", "n=Infinity replaces all");
    assertEqual(replaceString("aaaa", "a", "b", { n: NaN }), "baaa", "n=NaN defaults to 1");
});

/** 4. Literal mode ignores special regex metacharacters */
test("4. Literal mode ignores special regex metacharacters", () => {
    const metaStr = "foo.[bar]*+?^${}()|baz";
    assertEqual(replaceString(metaStr, ".[bar]*+?^${}()|", "___", { literal: true }), "foo___baz", "literal: true ignores regex metachars");
});

/** 5. Regex pattern matching brackets */
test("5. Regex pattern matching brackets", () => {
    const metaStr = "foo.[bar]*+?^${}()|baz";
    assertEqual(replaceString(metaStr, /\[bar\]/, "[qux]"), "foo.[qux]*+?^${}()|baz", "regex pattern matching brackets");
});

/** 6. Case sensitivity & asciiCaseInsensitive */
test("6. Case sensitivity & asciiCaseInsensitive", () => {
    assertEqual(replaceString("Hello WORLD", "world", "earth", { asciiCaseInsensitive: true }), "Hello earth", "asciiCaseInsensitive single");
    assertEqual(replaceString("foo FOO Foo", "foo", "bar", { asciiCaseInsensitive: true, n: -1 }), "bar bar bar", "asciiCaseInsensitive global");
    assertEqual(replaceString("Hello World", /world/i, "Universe"), "Hello Universe", "RegExp /i flag");
});

/** 7. Replacement template tokens $$ and positional capture groups $1, $2 */
test("7. Replacement template tokens $$ and positional capture groups $1, $2", () => {
    const target = "item: apple price: 100";
    assertEqual(
        replaceString(target, /(apple)\s+price:\s+(\d+)/, "cost: $$ $2 for $1"),
        "item: cost: $ 100 for apple",
        "tokens $$ and positional capture groups $1, $2"
    );
});

/** 8. Replacement template token $& (full match) */
test("8. Replacement template token $& (full match)", () => {
    assertEqual(
        replaceString("foo-BAR-baz", "BAR", "[$&]", { literal: false }),
        "foo-[BAR]-baz",
        "token $& expands to full match"
    );
});

/** 9. Replacement template token $` (preceding substring) */
test("9. Replacement template token $` (preceding substring)", () => {
    assertEqual(
        replaceString("abcDEFghi", "DEF", "<$`>", { literal: false }),
        "abc<abc>ghi",
        "token $` expands to preceding substring"
    );
});

/** 10. Replacement template token $' (succeeding substring) */
test("10. Replacement template token $' (succeeding substring)", () => {
    assertEqual(
        replaceString("abcDEFghi", "DEF", "<$'>", { literal: false }),
        "abc<ghi>ghi",
        "token $' expands to succeeding substring"
    );
});

/** 11. Replacement template token $<name> (named capture groups) */
test("11. Replacement template token $<name> (named capture groups)", () => {
    assertEqual(
        replaceString("2026-09-12", /(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})/, "$<month>/$<day>/$<year>"),
        "09/12/2026",
        "named capture groups $<name>"
    );
});

/** 12. Literal mode with replacement containing $ signs (must NOT expand) */
test("12. Literal mode with replacement containing $ signs (must NOT expand)", () => {
    assertEqual(
        replaceString("Price is 100", "100", "$50 $& $1", { literal: true }),
        "Price is $50 $& $1",
        "literal: true does not expand $ tokens in replacement string"
    );
});

/** 13. Function replacement callbacks */
test("13. Function replacement callbacks", () => {
    let callCount = 0;
    const fnResult = replaceString("apple 1, apple 2, apple 3", /apple\s+(\d+)/, (match, p1) => {
        callCount++;
        return `fruit #${p1}`;
    }, { n: 2 });
    assertEqual(fnResult, "fruit #1, fruit #2, apple 3", "callback replacement respecting n limit");
    assertEqual(callCount, 2, "callback called exact number of times requested by n");
});

/** 14. Empty & zero-length regex matches */
test("14. Empty & zero-length regex matches", () => {
    assertEqual(replaceString("abc", /(?=b)/, "-"), "a-bc", "zero-width lookahead assertion replacement");
    assertEqual(replaceString("abc", /^/, "[START]-"), "[START]-abc", "zero-width start of string anchor");
    assertEqual(replaceString("abc", /$/, "-[END]"), "abc-[END]", "zero-width end of string anchor");
});

/** 15. Unicode and multi-byte surrogate pairs (literal replacement) */
test("15. Unicode and multi-byte surrogate pairs (literal replacement)", () => {
    const emoStr = "Hello 🌍 World 🚀";
    assertEqual(replaceString(emoStr, "🌍", "🪐", { literal: true }), "Hello 🪐 World 🚀", "surrogate pair literal replacement");
});

/** 16. Unicode and multi-byte surrogate pairs (regex replacement) */
test("16. Unicode and multi-byte surrogate pairs (regex replacement)", () => {
    const emoStr = "Hello 🌍 World 🚀";
    assertEqual(replaceString(emoStr, /🚀/, "🛸"), "Hello 🌍 World 🛸", "surrogate pair regex replacement");
});

/** 17. Boundary: Pattern not found */
test("17. Boundary: Pattern not found", () => {
    assertEqual(replaceString("The brown fox", "elephant", "cat"), "The brown fox", "unmatched pattern leaves input unchanged");
    assertEqual(replaceString("The brown fox", /zebra/g, "cat"), "The brown fox", "unmatched regex leaves input unchanged");
});
