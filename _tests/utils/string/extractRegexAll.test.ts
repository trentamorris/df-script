import { extractRegexAll } from "../../../src/utils/string";
import { assertEqual, test } from "../../testHelper";

console.log("Running utils/string/extractRegexAll.test.ts...");

const tagPattern = /<(\w+)>([^<]+)<\/\1>/;
const tagStr = "<b>bold</b><i>italic</i><u>underline</u>";
const kvPattern = /(?<k>[a-z]+)=(?<v>\d+)/;
const kvStr = "a=1 b=2 c=3";
const optPattern = /(\w+)(?::(\d+))?/;
const optStr = "host:80 server agent:8080";
const multiLine = "row 100\nrow 200\nrow 300";
const emojiStr = "⭐️ 5 star, ⭐️ 4 star, ⭐️ 3 star";

/** 1. Null / Undefined / Invalid Inputs */
test("1. Null / Undefined / Invalid Inputs", () => {
    assertEqual(extractRegexAll(null, /\d+/), null, "null string returns null");
    assertEqual(extractRegexAll(undefined, /\d+/), null, "undefined string returns null");
    assertEqual(extractRegexAll("test", null as any), null, "null pattern returns null");
    assertEqual(extractRegexAll("test", undefined as any), null, "undefined pattern returns null");
    assertEqual(extractRegexAll(null, null as any), null, "both null returns null");
});

/** 2. No Matches Found */
test("2. No Matches Found", () => {
    assertEqual(extractRegexAll("hello world", /\d+/), null, "no match returns null");
    assertEqual(extractRegexAll("", /\d+/), null, "empty string with no match returns null");
});

/** 3. Default Group Indexing (groupIndex defaults to 0 in extractRegexAll) */
test("3. Default Group Indexing (groupIndex defaults to 0 in extractRegexAll)", () => {
    // Note: extractRegexAll extracts group 0 by default (the full match of each occurrence)
    assertEqual(
        extractRegexAll("a10 b20 c30", /\d+/),
        ["10", "20", "30"],
        "default groupIndex 0 extracts full matches"
    );
    assertEqual(
        extractRegexAll("apple orange banana", /[a-z]+/),
        ["apple", "orange", "banana"],
        "extracts all words with default groupIndex 0"
    );
});

/** 4. Explicit Group Indexing (Positive Integers) */
test("4. Explicit Group Indexing (Positive Integers)", () => {
    assertEqual(
        extractRegexAll(tagStr, tagPattern, { groupIndex: 0 }),
        ["<b>bold</b>", "<i>italic</i>", "<u>underline</u>"],
        "groupIndex 0 extracts all full matches"
    );
    assertEqual(
        extractRegexAll(tagStr, tagPattern, { groupIndex: 1 }),
        ["b", "i", "u"],
        "groupIndex 1 extracts all tag names"
    );
    assertEqual(
        extractRegexAll(tagStr, tagPattern, { groupIndex: 2 }),
        ["bold", "italic", "underline"],
        "groupIndex 2 extracts all tag contents"
    );
    assertEqual(
        extractRegexAll(tagStr, tagPattern, { groupIndex: 3 }),
        [null, null, null],
        "groupIndex 3 out of bounds returns array of nulls"
    );
});

/** 5. Negative Group Indexing */
test("5. Negative Group Indexing", () => {
    // tagPattern has 3 elements: group 0 (full), group 1 (tag), group 2 (content) -> length = 3
    // -1 => targetIndex: 3 + (-1) = 2 (content)
    // -2 => targetIndex: 3 + (-2) = 1 (tag name)
    // -3 => targetIndex: 3 + (-3) = 0 (targetIndex < 1 returns null)
    assertEqual(
        extractRegexAll(tagStr, tagPattern, { groupIndex: -1 }),
        ["bold", "italic", "underline"],
        "groupIndex -1 extracts last capture group"
    );
    assertEqual(
        extractRegexAll(tagStr, tagPattern, { groupIndex: -2 }),
        ["b", "i", "u"],
        "groupIndex -2 extracts first capture group"
    );
    assertEqual(
        extractRegexAll(tagStr, tagPattern, { groupIndex: -3 }),
        [null, null, null],
        "groupIndex -3 points to group 0 or below, returns nulls"
    );
});

/** 6. Named Capture Groups Globally - group 'k' and group 'v' */
test("6. Named Capture Groups Globally - group 'k' and group 'v'", () => {
    assertEqual(
        extractRegexAll(kvStr, kvPattern, { groupIndex: "k" }),
        ["a", "b", "c"],
        "extracts named group 'k' across all occurrences"
    );
    assertEqual(
        extractRegexAll(kvStr, kvPattern, { groupIndex: "v" }),
        ["1", "2", "3"],
        "extracts named group 'v' across all occurrences"
    );
});

/** 7. Missing Named Capture Group Globally returns nulls */
test("7. Missing Named Capture Group Globally returns nulls", () => {
    assertEqual(
        extractRegexAll(kvStr, kvPattern, { groupIndex: "missing" }),
        [null, null, null],
        "missing named group returns array of nulls"
    );
});

/** 8. Optional Capture Groups Partially Present */
test("8. Optional Capture Groups Partially Present", () => {
    assertEqual(
        extractRegexAll(optStr, optPattern, { groupIndex: 1 }),
        ["host", "server", "agent"],
        "group 1 always matched"
    );
    assertEqual(
        extractRegexAll(optStr, optPattern, { groupIndex: 2 }),
        ["80", null, "8080"],
        "group 2 is null where optional group did not participate"
    );
});

/** 9. Case Insensitivity */
test("9. Case Insensitivity", () => {
    assertEqual(
        extractRegexAll("Foo foo FOO", /foo/, { asciiCaseInsensitive: true }),
        ["Foo", "foo", "FOO"],
        "asciiCaseInsensitive matches all casing variants"
    );
});

/** 10. String Pattern Input with Regexp Syntax */
test("10. String Pattern Input with Regexp Syntax", () => {
    assertEqual(
        extractRegexAll("item-1, item-2, item-3", "item-(\\d+)", { groupIndex: 1 }),
        ["1", "2", "3"],
        "string pattern with capture group works globally"
    );
});

/** 11. Single Occurrence with extractRegexAll */
test("11. Single Occurrence with extractRegexAll", () => {
    assertEqual(
        extractRegexAll("only-one-here", /one/),
        ["one"],
        "single occurrence returns 1-element array"
    );
});

/** 12. Multi-line Strings with Global Patterns */
test("12. Multi-line Strings with Global Patterns", () => {
    assertEqual(
        extractRegexAll(multiLine, /^row\s+(\d+)$/m, { groupIndex: 1 }),
        ["100", "200", "300"],
        "multiline regex matches all rows"
    );
});

/** 13. Emojis and Unicode */
test("13. Emojis and Unicode", () => {
    assertEqual(
        extractRegexAll(emojiStr, /⭐️\s+(\d+)/, { groupIndex: 1 }),
        ["5", "4", "3"],
        "extracts numbers following unicode emoji"
    );
});
