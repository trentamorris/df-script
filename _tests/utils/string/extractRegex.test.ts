import { extractRegex } from "../../../src/utils/string";
import { assertEqual, test } from "../../testHelper";

const _MULTI_PATTERN = /(\w+)\s+(\d+)\s+([a-z]+)/;
const _MULTI_STR = "abc 789 xyz";
const _NAMED_PATTERN = /(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})/;
const _DATE_STR = "Date: 2026-09-11";
const _OPT_PATTERN = /(\d+)(?:-(\w+))?/;
const _MULTI_LINE_STR = "first\nTARGET: 42\nlast";

test("null string returns null", () => {
    assertEqual(extractRegex(null, /\d+/), null, "null string returns null");
});

test("undefined string returns null", () => {
    assertEqual(extractRegex(undefined, /\d+/), null, "undefined string returns null");
});

test("null pattern returns null", () => {
    assertEqual(extractRegex("test", null as any), null, "null pattern returns null");
});

test("undefined pattern returns null", () => {
    assertEqual(extractRegex("test", undefined as any), null, "undefined pattern returns null");
});

test("both null returns null", () => {
    assertEqual(extractRegex(null, null as any), null, "both null returns null");
});

test("extracts group 1 by default", () => {
    assertEqual(extractRegex("order #12345 confirmed", /#(\d+)/), "12345", "extracts group 1 by default");
});

test("pattern with no capture group defaults to group 1 which is null", () => {
    assertEqual(extractRegex("no capture group", /test/), null, "pattern with no capture group defaults to group 1 which is null");
});

test("returns null on no match", () => {
    assertEqual(extractRegex("no match at all", /\d+/), null, "returns null on no match");
});

test("groupIndex 0 returns full match", () => {
    assertEqual(extractRegex("order #12345 confirmed", /#\d+/, { groupIndex: 0 }), "#12345", "groupIndex: 0 returns full match");
});

test("groupIndex 0 returns first word", () => {
    assertEqual(extractRegex("hello world", /\w+/, { groupIndex: 0 }), "hello", "groupIndex: 0 returns first word");
});

test("multi pattern groupIndex 0 returns full match", () => {
    assertEqual(extractRegex(_MULTI_STR, _MULTI_PATTERN, { groupIndex: 0 }), "abc 789 xyz", "groupIndex: 0 full match");
});

test("multi pattern groupIndex 1 returns first group", () => {
    assertEqual(extractRegex(_MULTI_STR, _MULTI_PATTERN, { groupIndex: 1 }), "abc", "groupIndex: 1 first group");
});

test("multi pattern groupIndex 2 returns second group", () => {
    assertEqual(extractRegex(_MULTI_STR, _MULTI_PATTERN, { groupIndex: 2 }), "789", "groupIndex: 2 second group");
});

test("multi pattern groupIndex 3 returns third group", () => {
    assertEqual(extractRegex(_MULTI_STR, _MULTI_PATTERN, { groupIndex: 3 }), "xyz", "groupIndex: 3 third group");
});

test("multi pattern groupIndex 4 out of bounds returns null", () => {
    assertEqual(extractRegex(_MULTI_STR, _MULTI_PATTERN, { groupIndex: 4 }), null, "groupIndex: 4 out of bounds returns null");
});

test("multi pattern groupIndex 99 out of bounds returns null", () => {
    assertEqual(extractRegex(_MULTI_STR, _MULTI_PATTERN, { groupIndex: 99 }), null, "groupIndex: 99 out of bounds returns null");
});

test("negative index -1 resolves to last capture group", () => {
    assertEqual(extractRegex(_MULTI_STR, _MULTI_PATTERN, { groupIndex: -1 }), "xyz", "negative index -1 resolves to last capture group");
});

test("negative index -2 resolves to second-to-last capture group", () => {
    assertEqual(extractRegex(_MULTI_STR, _MULTI_PATTERN, { groupIndex: -2 }), "789", "negative index -2 resolves to second-to-last capture group");
});

test("negative index -3 resolves to first capture group", () => {
    assertEqual(extractRegex(_MULTI_STR, _MULTI_PATTERN, { groupIndex: -3 }), "abc", "negative index -3 resolves to first capture group");
});

test("negative index -4 pointing to group 0 or below returns null", () => {
    assertEqual(extractRegex(_MULTI_STR, _MULTI_PATTERN, { groupIndex: -4 }), null, "negative index -4 pointing to group 0 or below returns null");
});

test("large negative index returns null", () => {
    assertEqual(extractRegex(_MULTI_STR, _MULTI_PATTERN, { groupIndex: -10 }), null, "large negative index returns null");
});

test("extracts named group year", () => {
    assertEqual(extractRegex(_DATE_STR, _NAMED_PATTERN, { groupIndex: "year" }), "2026", "extracts named group 'year'");
});

test("extracts named group month", () => {
    assertEqual(extractRegex(_DATE_STR, _NAMED_PATTERN, { groupIndex: "month" }), "09", "extracts named group 'month'");
});

test("extracts named group day", () => {
    assertEqual(extractRegex(_DATE_STR, _NAMED_PATTERN, { groupIndex: "day" }), "11", "extracts named group 'day'");
});

test("non-existent named group returns null", () => {
    assertEqual(extractRegex(_DATE_STR, _NAMED_PATTERN, { groupIndex: "hour" }), null, "non-existent named group returns null");
});

test("string numeric groupIndex 2 extracts group 2", () => {
    assertEqual(extractRegex(_MULTI_STR, _MULTI_PATTERN, { groupIndex: "2" }), "789", "string numeric '2' extracts group 2");
});

test("invalid group name returns null", () => {
    assertEqual(extractRegex(_MULTI_STR, _MULTI_PATTERN, { groupIndex: "not_a_number_and_not_named" }), null, "invalid group name returns null");
});

test("optional group 1 matched", () => {
    assertEqual(extractRegex("123", _OPT_PATTERN, { groupIndex: 1 }), "123", "group 1 matched");
});

test("optional group 2 that did not participate returns null", () => {
    assertEqual(extractRegex("123", _OPT_PATTERN, { groupIndex: 2 }), null, "group 2 did not participate returns null");
});

test("string regex pattern extracts group 1", () => {
    assertEqual(extractRegex("key=value123", "key=([a-z0-9]+)"), "value123", "string regex pattern extracts group 1");
});

test("string regex with escapes extracts group 1", () => {
    assertEqual(extractRegex("cost: $49.99", "\\$([0-9.]+)"), "49.99", "string regex with escapes extracts group 1");
});

test("asciiCaseInsensitive captures group with original case", () => {
    assertEqual(extractRegex("STATUS: ACTIVE", /status:\s+([a-z]+)/, { asciiCaseInsensitive: true }), "ACTIVE", "asciiCaseInsensitive captures group with original case");
});

test("without asciiCaseInsensitive returns null", () => {
    assertEqual(extractRegex("STATUS: ACTIVE", /status:\s+([a-z]+)/), null, "without case insensitive returns null");
});

test("empty string on ^$ has no group 1, returns null", () => {
    assertEqual(extractRegex("", /^$/), null, "empty string on ^$ has no group 1, returns null");
});

test("empty string on ^$ with groupIndex 0 returns empty string", () => {
    assertEqual(extractRegex("", /^$/, { groupIndex: 0 }), "", "empty string on ^$ with groupIndex 0 returns empty string");
});

test("empty string on (.*) returns empty string for group 1", () => {
    assertEqual(extractRegex("", /(.*)/), "", "empty string on (.*) returns empty string for group 1");
});

test("matches multiline pattern", () => {
    assertEqual(extractRegex(_MULTI_LINE_STR, /^TARGET:\s+(\d+)$/m), "42", "matches multiline pattern");
});

test("extracts emoji as single capture group with unicode flag", () => {
    assertEqual(extractRegex("Status: 🚀 launch", /Status:\s+(.)/u), "🚀", "extracts emoji as single capture group with unicode flag");
});

test("extracts currency symbol correctly", () => {
    assertEqual(extractRegex("Currency: €150", /Currency:\s+€(\d+)/), "150", "extracts currency symbol correctly");
});

test("unclosed character class pattern returns null without throwing", () => {
    assertEqual(extractRegex("abc", "[unclosed"), null, "unclosed character class");
});

test("unclosed group pattern returns null without throwing", () => {
    assertEqual(extractRegex("abc", "(unclosed"), null, "unclosed group");
});

test("global flag regex ignores prior lastIndex and does not mutate it", () => {
    const re = /(\d+)/g;
    re.lastIndex = 5;
    assertEqual(extractRegex("123 456", re), "123", "ignores prior lastIndex");
    assertEqual(re.lastIndex, 5, "original regex lastIndex untouched");
});

test("sticky flag regex is cleaned and does not mutate lastIndex", () => {
    const re = /(\d+)/y;
    re.lastIndex = 4;
    assertEqual(extractRegex("abc 123 def", re), "123", "sticky flag stripped");
    assertEqual(re.lastIndex, 4, "original sticky regex lastIndex untouched");
});

test("asciiCaseInsensitive false overrides existing /i flag", () => {
    assertEqual(extractRegex("STATUS: ACTIVE", /status:\s+([a-z]+)/i, { asciiCaseInsensitive: false }), null, "strips /i when false");
});

test("auto-enables unicode flag for \\p{Sc} in string pattern", () => {
    assertEqual(extractRegex("Price: €150", "(\\p{Sc}\\d+)"), "€150", "auto-unicode \\p{Sc}");
});

test("groupIndex -0 resolves to group 0", () => {
    assertEqual(extractRegex(_MULTI_STR, _MULTI_PATTERN, { groupIndex: -0 }), "abc 789 xyz", "-0 resolves to group 0");
});

test("groupIndex NaN returns null", () => {
    assertEqual(extractRegex(_MULTI_STR, _MULTI_PATTERN, { groupIndex: Number.NaN }), null, "NaN returns null");
});

test("groupIndex Infinity returns null", () => {
    assertEqual(extractRegex(_MULTI_STR, _MULTI_PATTERN, { groupIndex: Infinity }), null, "Infinity returns null");
});

test("fractional groupIndex 1.9 truncates toward zero", () => {
    assertEqual(extractRegex(_MULTI_STR, _MULTI_PATTERN, { groupIndex: 1.9 }), "abc", "1.9 -> 1");
});

test("fractional groupIndex -1.9 truncates toward zero", () => {
    assertEqual(extractRegex(_MULTI_STR, _MULTI_PATTERN, { groupIndex: -1.9 }), "xyz", "-1.9 -> -1");
});

test("string groupIndex '-1' is treated as key, not negative index", () => {
    assertEqual(extractRegex(_MULTI_STR, _MULTI_PATTERN, { groupIndex: "-1" }), null, "string '-1' returns null");
});

test("Object.prototype key 'toString' as groupIndex returns null", () => {
    assertEqual(extractRegex("abc", /(abc)/, { groupIndex: "toString" }), null, "toString returns null");
});

test("Object.prototype key '__proto__' as groupIndex returns null", () => {
    assertEqual(extractRegex("abc", /(abc)/, { groupIndex: "__proto__" }), null, "__proto__ returns null");
});

test("internal metadata key '_index' does not leak via groupIndex", () => {
    assertEqual(extractRegex("abc", /(abc)/, { groupIndex: "_index" }), null, "_index should not leak");
});

test("internal metadata key '_length' does not leak via groupIndex", () => {
    assertEqual(extractRegex("abc", /(abc)/, { groupIndex: "_length" }), null, "_length should not leak");
});

test("empty capture group returns empty string, not null", () => {
    assertEqual(extractRegex("abc", /a()b/, { groupIndex: 1 }), "", "empty capture group is ''");
});
