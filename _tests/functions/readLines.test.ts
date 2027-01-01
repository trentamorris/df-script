import { test, assertEqual, assertDeepEqual } from "../testHelper";
import { $df } from "df-script";

const enc = new TextEncoder();


test("Basic LF line splitting with default column name 'line'", () => {
    test("Basic LF line splitting with default column name 'line'", () => {
        const df = $df.readLines("alpha\nbeta\ngamma");
        assertEqual(df.height, 3, "height");
        assertEqual(df.width, 1, "width");
        assertDeepEqual(df.columns, ["line"], "default column name");
        assertDeepEqual(df.toArray("line"), ["alpha", "beta", "gamma"], "lines");
    });
});

test("CRLF line endings stripped cleanly", () => {
    test("CRLF line endings stripped cleanly", () => {
        const df = $df.readLines("a\r\nb\r\nc");
        assertDeepEqual(df.toArray("line"), ["a", "b", "c"], "CRLF stripped");
    });
});

test("Empty string returns 0-row DataFrame", () => {
    test("Empty string returns 0-row DataFrame", () => {
        const df = $df.readLines("");
        assertEqual(df.height, 0, "height");
        assertDeepEqual(df.columns, ["line"], "columns");
    });
});

test("Empty string with skipEmpty: true", () => {
    test("Empty string with skipEmpty: true", () => {
        assertEqual($df.readLines("", { skipEmpty: true }).height, 0, "skipEmpty");
    });
});

test("Empty string with nRows: 5", () => {
    test("Empty string with nRows: 5", () => {
        assertEqual($df.readLines("", { nRows: 5 }).height, 0, "nRows");
    });
});

test("Empty Uint8Array", () => {
    test("Empty Uint8Array", () => {
        const df = $df.readLines(new Uint8Array(0));
        assertEqual(df.height, 0, "Uint8Array height");
        assertDeepEqual(df.columns, ["line"], "Uint8Array columns");
    });
});

test("Empty ArrayBuffer", () => {
    test("Empty ArrayBuffer", () => {
        const df = $df.readLines(new ArrayBuffer(0));
        assertEqual(df.height, 0, "ArrayBuffer height");
        assertDeepEqual(df.columns, ["line"], "ArrayBuffer columns");
    });
});

test("Uint8Array ASCII", () => {
    test("Uint8Array ASCII", () => {
        assertDeepEqual($df.readLines(enc.encode("hello")).toArray("line"), ["hello"], "ASCII");
    });
});

test("ArrayBuffer CRLF and LF", () => {
    test("ArrayBuffer CRLF and LF", () => {
        assertDeepEqual($df.readLines(enc.encode("a\r\nb\nc").buffer).toArray("line"), ["a", "b", "c"], "ArrayBuffer");
    });
});

test("Uint8Array subarray with non-zero byteOffset", () => {
    test("Uint8Array subarray with non-zero byteOffset", () => {
        const sub = enc.encode("prefix\nfoo\nbar\nsuffix").subarray(7, 14);
        assertDeepEqual($df.readLines(sub).toArray("line"), ["foo", "bar"], "subarray");
    });
});

test("Zero-length Uint8Array view with non-zero byteOffset", () => {
    test("Zero-length Uint8Array view with non-zero byteOffset", () => {
        const view = new Uint8Array(new ArrayBuffer(16), 8, 0);
        assertEqual($df.readLines(view).height, 0, "height");
    });
});

test("Subarray cutting mid-line at CR of CRLF", () => {
    test("Subarray cutting mid-line at CR of CRLF", () => {
        const sub = enc.encode("a\r\nb").subarray(0, 2);
        assertDeepEqual($df.readLines(sub).toArray("line"), ["a\r"], "trailing CR preserved");
    });
});

test("Multi-byte UTF-8 string (emoji, ZWJ, CJK, RTL)", () => {
    test("Multi-byte UTF-8 string (emoji, ZWJ, CJK, RTL)", () => {
        const s = "🚀\n👨‍👩‍👧‍👦\n你好\nこんにちは\nمرحبا";
        assertDeepEqual($df.readLines(s).toArray("line"), ["🚀", "👨‍👩‍👧‍👦", "你好", "こんにちは", "مرحبا"], "string");
    });
});

test("Multi-byte UTF-8 bytes (emoji, ZWJ, CJK, RTL)", () => {
    test("Multi-byte UTF-8 bytes (emoji, ZWJ, CJK, RTL)", () => {
        const s = "🚀\n👨‍👩‍👧‍👦\n你好\nこんにちは\nمرحبا";
        assertDeepEqual($df.readLines(enc.encode(s)).toArray("line"), ["🚀", "👨‍👩‍👧‍👦", "你好", "こんにちは", "مرحبا"], "bytes");
    });
});

test("Combining marks (NFD) preserved without normalization", () => {
    test("Combining marks (NFD) preserved without normalization", () => {
        assertDeepEqual($df.readLines("e\u0301\na\u0308").toArray("line"), ["e\u0301", "a\u0308"], "NFD");
    });
});

test("UTF-8 BOM stripped in Uint8Array", () => {
    test("UTF-8 BOM stripped in Uint8Array", () => {
        const bomBytes = new Uint8Array([0xEF, 0xBB, 0xBF, 0x61, 0x0A, 0x62]);
        assertDeepEqual($df.readLines(bomBytes).toArray("line"), ["a", "b"], "bytes BOM stripped");
    });
});

test("UTF-8 BOM kept in string", () => {
    test("UTF-8 BOM kept in string", () => {
        assertDeepEqual($df.readLines("\uFEFFa\nb").toArray("line"), ["\uFEFFa", "b"], "string BOM kept");
    });
});

test("Mid-file BOM preserved", () => {
    test("Mid-file BOM preserved", () => {
        assertDeepEqual($df.readLines("a\n\uFEFFb").toArray("line"), ["a", "\uFEFFb"], "mid-file BOM kept");
    });
});

test("BOM-only Uint8Array returns 0 rows", () => {
    test("BOM-only Uint8Array returns 0 rows", () => {
        assertEqual($df.readLines(new Uint8Array([0xEF, 0xBB, 0xBF])).height, 0, "BOM-only bytes");
    });
});

test("Embedded null bytes preserved", () => {
    test("Embedded null bytes preserved", () => {
        assertDeepEqual($df.readLines("a\0b\nc\0").toArray("line"), ["a\0b", "c\0"], "null bytes");
    });
});

test("Invalid UTF-8 lone continuation byte", () => {
    test("Invalid UTF-8 lone continuation byte", () => {
        assertDeepEqual($df.readLines(new Uint8Array([0x61, 0x80, 0x0A, 0x62])).toArray("line"), ["a\uFFFD", "b"], "lone continuation");
    });
});

test("Invalid UTF-8 truncated 3-byte sequence", () => {
    test("Invalid UTF-8 truncated 3-byte sequence", () => {
        assertDeepEqual($df.readLines(new Uint8Array([0xE2, 0x82])).toArray("line"), ["\uFFFD"], "truncated 3-byte");
    });
});

test("Invalid UTF-8 truncated sequence before LF", () => {
    test("Invalid UTF-8 truncated sequence before LF", () => {
        assertDeepEqual($df.readLines(new Uint8Array([0xF0, 0x9F, 0x0A, 0x61])).toArray("line"), ["\uFFFD", "a"], "truncated before LF");
    });
});

test("Invalid UTF-8 overlong sequence", () => {
    test("Invalid UTF-8 overlong sequence", () => {
        assertDeepEqual($df.readLines(new Uint8Array([0xC0, 0xAF, 0x0A, 0x61])).toArray("line"), ["\uFFFD\uFFFD", "a"], "overlong");
    });
});

test("Invalid UTF-8 start bytes", () => {
    test("Invalid UTF-8 start bytes", () => {
        assertDeepEqual($df.readLines(new Uint8Array([0xFF, 0xFE, 0x61, 0x00])).toArray("line"), ["\uFFFD\uFFFDa\0"], "invalid start");
    });
});

test("Single line without trailing LF", () => {
    test("Single line without trailing LF", () => {
        assertDeepEqual($df.readLines("hello").toArray("line"), ["hello"], "no trailing LF");
    });
});

test("Single line with trailing LF", () => {
    test("Single line with trailing LF", () => {
        assertDeepEqual($df.readLines("hello\n").toArray("line"), ["hello", ""], "trailing LF");
    });
});

test("Single line with trailing LF and skipEmpty: true", () => {
    test("Single line with trailing LF and skipEmpty: true", () => {
        assertDeepEqual($df.readLines("hello\n", { skipEmpty: true }).toArray("line"), ["hello"], "trailing LF skipEmpty");
    });
});

test("Lone CR does not split", () => {
    test("Lone CR does not split", () => {
        assertDeepEqual($df.readLines("a\rb\rc").toArray("line"), ["a\rb\rc"], "lone CR");
    });
});

test("CR-LF-CR sequence", () => {
    test("CR-LF-CR sequence", () => {
        assertDeepEqual($df.readLines("a\r\r\nb").toArray("line"), ["a\r", "b"], "CR-LF-CR");
    });
});

test("Mixed LF, CRLF, and lone CR", () => {
    test("Mixed LF, CRLF, and lone CR", () => {
        assertDeepEqual($df.readLines("a\nb\r\nc\rd\ne").toArray("line"), ["a", "b", "c\rd", "e"], "mixed");
    });
});

test("Non-LF unicode/control separators not split", () => {
    test("Non-LF unicode/control separators not split", () => {
        const s = "a\rb\u2028c\u2029d\fe\vf";
        assertDeepEqual($df.readLines(s).toArray("line"), [s], "not split");
    });
});

test("Leading LF", () => {
    test("Leading LF", () => {
        assertDeepEqual($df.readLines("\na\nb").toArray("line"), ["", "a", "b"], "leading LF");
    });
});

test("Leading CRLF", () => {
    test("Leading CRLF", () => {
        assertDeepEqual($df.readLines("\r\na\r\nb").toArray("line"), ["", "a", "b"], "leading CRLF");
    });
});

test("Multiple leading newlines", () => {
    test("Multiple leading newlines", () => {
        assertDeepEqual($df.readLines("\n\n\na").toArray("line"), ["", "", "", "a"], "multi leading");
    });
});

test("Multiple leading newlines with skipEmpty: true", () => {
    test("Multiple leading newlines with skipEmpty: true", () => {
        assertDeepEqual($df.readLines("\n\n\na", { skipEmpty: true }).toArray("line"), ["a"], "multi leading skipEmpty");
    });
});

test("Multiple trailing newlines", () => {
    test("Multiple trailing newlines", () => {
        assertDeepEqual($df.readLines("a\n\n\n").toArray("line"), ["a", "", "", ""], "multi trailing");
    });
});

test("Only a single LF", () => {
    test("Only a single LF", () => {
        assertDeepEqual($df.readLines("\n").toArray("line"), ["", ""], "only LF");
    });
});

test("Only newlines with skipEmpty: true", () => {
    test("Only newlines with skipEmpty: true", () => {
        assertEqual($df.readLines("\n\r\n\n", { skipEmpty: true }).height, 0, "only newlines skipEmpty");
    });
});

test("Lone CR kept with skipEmpty: true", () => {
    test("Lone CR kept with skipEmpty: true", () => {
        assertDeepEqual($df.readLines("\r", { skipEmpty: true }).toArray("line"), ["\r"], "lone CR kept");
    });
});

test("Whitespace-only lines kept even with skipEmpty: true", () => {
    test("Whitespace-only lines kept even with skipEmpty: true", () => {
        assertDeepEqual(
            $df.readLines("a\n \n\t\n\u00A0\n\nb", { skipEmpty: true }).toArray("line"),
            ["a", " ", "\t", "\u00A0", "b"],
            "whitespace kept"
        );
    });
});

test("nRows: 0 returns 0 rows", () => {
    test("nRows: 0 returns 0 rows", () => {
        assertEqual($df.readLines("a\nb\nc", { nRows: 0 }).height, 0, "0");
    });
});

test("nRows: 1 returns first line", () => {
    test("nRows: 1 returns first line", () => {
        assertDeepEqual($df.readLines("a\nb\nc", { nRows: 1 }).toArray("line"), ["a"], "1");
    });
});

test("nRows negative falls back to all lines", () => {
    test("nRows negative falls back to all lines", () => {
        assertDeepEqual($df.readLines("a\nb\nc", { nRows: -1 }).toArray("line"), ["a", "b", "c"], "negative");
    });
});

test("nRows: Infinity returns all lines", () => {
    test("nRows: Infinity returns all lines", () => {
        assertDeepEqual($df.readLines("a\nb\nc", { nRows: Infinity }).toArray("line"), ["a", "b", "c"], "Infinity");
    });
});

test("nRows: NaN falls back to all lines", () => {
    test("nRows: NaN falls back to all lines", () => {
        assertDeepEqual($df.readLines("a\nb\nc", { nRows: NaN }).toArray("line"), ["a", "b", "c"], "NaN");
    });
});

test("nRows float 1.5", () => {
    test("nRows float 1.5", () => {
        assertDeepEqual($df.readLines("a\nb\nc", { nRows: 1.5 }).toArray("line"), ["a", "b"], "float 1.5");
    });
});

test("nRows float 0.5", () => {
    test("nRows float 0.5", () => {
        assertDeepEqual($df.readLines("a\nb\nc", { nRows: 0.5 }).toArray("line"), ["a"], "float 0.5");
    });
});

test("nRows exceeding line count", () => {
    test("nRows exceeding line count", () => {
        assertDeepEqual($df.readLines("a\nb", { nRows: 100 }).toArray("line"), ["a", "b"], "exceeds count");
    });
});

test("nRows combined with skipEmpty counts returned lines", () => {
    test("nRows combined with skipEmpty counts returned lines", () => {
        const df = $df.readLines("\n\nfirst\n\nsecond\nthird", { skipEmpty: true, nRows: 2 });
        assertDeepEqual(df.toArray("line"), ["first", "second"], "skipEmpty + nRows");
    });
});

test("Custom column name", () => {
    test("Custom column name", () => {
        assertDeepEqual($df.readLines("x\ny", { name: "txt" }).columns, ["txt"], "custom");
    });
});

test("Explicit name: undefined falls back to 'line'", () => {
    test("Explicit name: undefined falls back to 'line'", () => {
        assertDeepEqual($df.readLines("x\ny", { name: undefined }).columns, ["line"], "undefined fallback");
    });
});

test("Empty string column name", () => {
    test("Empty string column name", () => {
        assertDeepEqual($df.readLines("x\ny", { name: "" }).columns, [""], "empty name");
    });
});

test("Unicode/emoji column name", () => {
    test("Unicode/emoji column name", () => {
        assertDeepEqual($df.readLines("x\ny", { name: "行_🚀_café" }).columns, ["行_🚀_café"], "unicode name");
    });
});

test("Column name with spaces and punctuation", () => {
    test("Column name with spaces and punctuation", () => {
        assertDeepEqual($df.readLines("x\ny", { name: "  raw (text)  " }).columns, ["  raw (text)  "], "spaces name");
    });
});

test("Prototype key 'constructor' as column name", () => {
    test("Prototype key 'constructor' as column name", () => {
        assertDeepEqual($df.readLines("x\ny", { name: "constructor" }).toArray("constructor"), ["x", "y"], "constructor");
    });
});

test("Chaining withRowIndex on non-empty input", () => {
    test("Chaining withRowIndex on non-empty input", () => {
        const df = $df.readLines("a\nb\nc", { name: "text" }).withRowIndex("idx", 10);
        assertDeepEqual(df.columns, ["idx", "text"], "column order");
        assertDeepEqual(df.toDicts(), [
            { idx: 10, text: "a" },
            { idx: 11, text: "b" },
            { idx: 12, text: "c" }
        ], "dicts");
    });
});

test("Chaining withRowIndex on empty input", () => {
    test("Chaining withRowIndex on empty input", () => {
        const empty = $df.readLines("", { name: "txt" }).withRowIndex("idx", 5);
        assertEqual(empty.height, 0, "empty height");
        assertDeepEqual(empty.columns, ["idx", "txt"], "empty columns");
    });
});

test("Chaining withRowIndex combined with skipEmpty and nRows", () => {
    test("Chaining withRowIndex combined with skipEmpty and nRows", () => {
        const df = $df.readLines("a\n\nb\n\nc", { skipEmpty: true, nRows: 2 }).withRowIndex("i", 1);
        assertDeepEqual(df.toDicts(), [
            { i: 1, line: "a" },
            { i: 2, line: "b" }
        ], "contiguous post-filter index");
    });
});

test("Chaining withRowIndex with nRows: 0 preserves schema", () => {
    test("Chaining withRowIndex with nRows: 0 preserves schema", () => {
        const zero = $df.readLines("a\nb", { nRows: 0 }).withRowIndex("i");
        assertEqual(zero.height, 0, "nRows 0 height");
        assertDeepEqual(zero.columns, ["i", "line"], "nRows 0 columns");
    });
});

test("Chaining filter on readLines result", () => {
    test("Chaining filter on readLines result", () => {
        const df = $df.readLines("err:1\nok:2\nerr:3", { name: "msg" }).withRowIndex("i");
        const filtered = df.filter((r) => r.msg.startsWith("err"));
        assertEqual(filtered.height, 2, "filtered height");
    });
});

test("Chaining select on readLines result", () => {
    test("Chaining select on readLines result", () => {
        const df = $df.readLines("err:1\nok:2\nerr:3", { name: "msg" }).withRowIndex("i");
        assertDeepEqual(df.select("msg").columns, ["msg"], "select");
    });
});

test("Chaining withColumns on readLines result", () => {
    test("Chaining withColumns on readLines result", () => {
        const withUpper = $df.readLines("alpha\nbeta", { name: "word" }).withColumns(
            $df.col("word").str.toUpperCase().alias("upper")
        );
        assertDeepEqual(withUpper.toArray("upper"), ["ALPHA", "BETA"], "withColumns upper");
    });
});

test("Scale: very long single line", () => {
    test("Scale: very long single line", () => {
        const long = "x".repeat(200_000);
        const dfLong = $df.readLines(long);
        assertEqual(dfLong.height, 1, "long height");
        assertEqual(dfLong.toArray("line")[0].length, 200_000, "long length");
    });
});

test("Scale: 50,000 lines", () => {
    test("Scale: 50,000 lines", () => {
        const many = enc.encode("line\n".repeat(50_000));
        assertEqual($df.readLines(many, { skipEmpty: true }).height, 50_000, "50k lines");
    });
});

test("Scale: 50,000 lines truncated with nRows: 10,000", () => {
    test("Scale: 50,000 lines truncated with nRows: 10,000", () => {
        const many = enc.encode("line\n".repeat(50_000));
        assertEqual($df.readLines(many, { skipEmpty: true, nRows: 10_000 }).height, 10_000, "10k nRows");
    });
});

test("Literal delimiter: dot (.)", () => {
    test("Literal delimiter: dot (.)", () => {
        assertDeepEqual($df.readLines("a.bXc", { delimiter: ".", literal: true }).toArray("line"), ["a", "bXc"], "dot");
    });
});

test("Literal delimiter: star (*)", () => {
    test("Literal delimiter: star (*)", () => {
        assertDeepEqual($df.readLines("a*b+c?d", { delimiter: "*", literal: true }).toArray("line"), ["a", "b+c?d"], "star");
    });
});

test("Literal delimiter: caret (^)", () => {
    test("Literal delimiter: caret (^)", () => {
        assertDeepEqual($df.readLines("a^b$c", { delimiter: "^", literal: true }).toArray("line"), ["a", "b$c"], "caret");
    });
});

test("Literal delimiter: pipe (|)", () => {
    test("Literal delimiter: pipe (|)", () => {
        assertDeepEqual($df.readLines("a|b|c", { delimiter: "|", literal: true }).toArray("line"), ["a", "b", "c"], "pipe");
    });
});

test("Literal delimiter: brackets ([a-z])", () => {
    test("Literal delimiter: brackets ([a-z])", () => {
        assertDeepEqual($df.readLines("x[a-z]y", { delimiter: "[a-z]", literal: true }).toArray("line"), ["x", "y"], "brackets");
    });
});

test("Literal delimiter: parentheses ((foo))", () => {
    test("Literal delimiter: parentheses ((foo))", () => {
        assertDeepEqual($df.readLines("1(foo)2", { delimiter: "(foo)", literal: true }).toArray("line"), ["1", "2"], "parens");
    });
});

test("Literal delimiter: braces ({2,3})", () => {
    test("Literal delimiter: braces ({2,3})", () => {
        assertDeepEqual($df.readLines("a{2,3}b", { delimiter: "{2,3}", literal: true }).toArray("line"), ["a", "b"], "braces");
    });
});

test("Literal delimiter: backslash (\\)", () => {
    test("Literal delimiter: backslash (\\)", () => {
        assertDeepEqual($df.readLines("C:\\Users\\a\\b", { delimiter: "\\", literal: true }).toArray("line"), ["C:", "Users", "a", "b"], "backslash");
    });
});

test("Regex delimiter: alternation", () => {
    test("Regex delimiter: alternation", () => {
        assertDeepEqual($df.readLines("a;b,c|d", { delimiter: "[;,|]", literal: false }).toArray("line"), ["a", "b", "c", "d"], "alternation");
    });
});

test("Regex delimiter: lookaround", () => {
    test("Regex delimiter: lookaround", () => {
        assertDeepEqual($df.readLines("a1b2c", { delimiter: "(?<=\\d)(?=[a-z])", literal: false }).toArray("line"), ["a1", "b2", "c"], "lookaround");
    });
});

test("Regex delimiter: whitespace class", () => {
    test("Regex delimiter: whitespace class", () => {
        assertDeepEqual($df.readLines("a   b\tc\u00A0d", { delimiter: "\\s+", literal: false }).toArray("line"), ["a", "b", "c", "d"], "whitespace");
    });
});

test("Regex delimiter: capture groups do not pollute output", () => {
    test("Regex delimiter: capture groups do not pollute output", () => {
        assertDeepEqual($df.readLines("a12b34c", { delimiter: "(\\d+)", literal: false }).toArray("line"), ["a", "b", "c"], "capture groups");
    });
});

test("Literal default pattern string", () => {
    test("Literal default pattern string", () => {
        assertDeepEqual($df.readLines("a\\r?\\nb", { delimiter: "\\r?\\n", literal: true }).toArray("line"), ["a", "b"], "literal default pattern");
    });
});

test("Invalid regex delimiter falls back to full text", () => {
    test("Invalid regex delimiter falls back to full text", () => {
        assertDeepEqual($df.readLines("hello[world", { delimiter: "[", literal: false }).toArray("line"), ["hello[world"], "unclosed bracket");
    });
});

test("Empty string delimiter with literal: true", () => {
    test("Empty string delimiter with literal: true", () => {
        assertDeepEqual($df.readLines("abc", { delimiter: "", literal: true }).toArray("line"), ["a", "b", "c"], "empty literal");
    });
});

test("Empty string delimiter with emoji surrogate pair", () => {
    test("Empty string delimiter with emoji surrogate pair", () => {
        assertDeepEqual($df.readLines("a😀b", { delimiter: "", literal: false }).toArray("line"), ["a", "😀", "b"], "emoji codepoint");
    });
});

test("Zero-width start anchor delimiter", () => {
    test("Zero-width start anchor delimiter", () => {
        assertDeepEqual($df.readLines("abc", { delimiter: "^", literal: false }).toArray("line"), ["abc"], "start anchor");
    });
});

test("Zero-width end anchor delimiter", () => {
    test("Zero-width end anchor delimiter", () => {
        assertDeepEqual($df.readLines("abc", { delimiter: "$", literal: false }).toArray("line"), ["abc"], "end anchor");
    });
});

test("Overlapping multi-char literal delimiter", () => {
    test("Overlapping multi-char literal delimiter", () => {
        assertDeepEqual($df.readLines("aaaa", { delimiter: "aa", literal: true }).toArray("line"), ["", "", ""], "overlapping");
    });
});

test("Delimiter matching full content with skipEmpty: true", () => {
    test("Delimiter matching full content with skipEmpty: true", () => {
        assertEqual($df.readLines("---", { delimiter: "---", literal: true, skipEmpty: true }).height, 0, "full content skipEmpty");
    });
});

test("Missing delimiter returns single row", () => {
    test("Missing delimiter returns single row", () => {
        assertDeepEqual($df.readLines("hello", { delimiter: "::", literal: true }).toArray("line"), ["hello"], "missing");
    });
});

test("inclusive: true on empty string", () => {
    test("inclusive: true on empty string", () => {
        assertEqual($df.readLines("", { inclusive: true }).height, 0, "empty");
    });
});

test("inclusive: true with no delimiter present", () => {
    test("inclusive: true with no delimiter present", () => {
        assertDeepEqual($df.readLines("alpha", { inclusive: true }).toArray("line"), ["alpha"], "no delimiter");
    });
});

test("inclusive: true with LF endings", () => {
    test("inclusive: true with LF endings", () => {
        assertDeepEqual($df.readLines("a\nb\nc", { inclusive: true }).toArray("line"), ["a\n", "b\n", "c"], "LF");
    });
});

test("inclusive: true with CRLF endings", () => {
    test("inclusive: true with CRLF endings", () => {
        assertDeepEqual($df.readLines("a\r\nb\r\nc", { inclusive: true }).toArray("line"), ["a\r\n", "b\r\n", "c"], "CRLF");
    });
});

test("inclusive: true with trailing LF and skipEmpty: true", () => {
    test("inclusive: true with trailing LF and skipEmpty: true", () => {
        assertDeepEqual($df.readLines("a\nb\n", { inclusive: true, skipEmpty: true }).toArray("line"), ["a\n", "b\n"], "trailing LF skipEmpty");
    });
});

test("inclusive: true keeps delimiter-only tokens even with skipEmpty: true", () => {
    test("inclusive: true keeps delimiter-only tokens even with skipEmpty: true", () => {
        assertDeepEqual($df.readLines("\n\n", { inclusive: true, skipEmpty: true }).toArray("line"), ["\n", "\n"], "delimiter-only kept");
    });
});

test("inclusive: true with custom literal delimiter", () => {
    test("inclusive: true with custom literal delimiter", () => {
        assertDeepEqual($df.readLines("a|b|c", { delimiter: "|", literal: true, inclusive: true }).toArray("line"), ["a|", "b|", "c"], "custom literal");
    });
});

test("inclusive: true with nRows: 1", () => {
    test("inclusive: true with nRows: 1", () => {
        assertDeepEqual($df.readLines("a\nb\nc", { inclusive: true, nRows: 1 }).toArray("line"), ["a\n"], "nRows 1");
    });
});

test("asciiCaseInsensitive: true with literal mixed-case delimiter", () => {
    test("asciiCaseInsensitive: true with literal mixed-case delimiter", () => {
        assertDeepEqual($df.readLines("aENDb end cEnDd", { delimiter: "END", literal: true, asciiCaseInsensitive: true }).toArray("line"), ["a", "b ", " c", "d"], "literal mixed");
    });
});

test("asciiCaseInsensitive: false is case-sensitive", () => {
    test("asciiCaseInsensitive: false is case-sensitive", () => {
        assertDeepEqual($df.readLines("aENDb end c", { delimiter: "END", literal: true, asciiCaseInsensitive: false }).toArray("line"), ["a", "b end c"], "case sensitive");
    });
});

test("asciiCaseInsensitive: true with inclusive: true preserves matched case", () => {
    test("asciiCaseInsensitive: true with inclusive: true preserves matched case", () => {
        assertDeepEqual($df.readLines("aENDbEndc", { delimiter: "end", asciiCaseInsensitive: true, inclusive: true }).toArray("line"), ["aEND", "bEnd", "c"], "inclusive preserves case");
    });
});

test("asciiCaseInsensitive: true folds accented characters via RegExp i flag", () => {
    test("asciiCaseInsensitive: true folds accented characters via RegExp i flag", () => {
        assertDeepEqual($df.readLines("aéBÉc", { delimiter: "é", literal: true, asciiCaseInsensitive: true }).toArray("line"), ["a", "B", "c"], "i flag folding");
    });
});

test("asciiCaseInsensitive: true with mixed ASCII and non-ASCII delimiter", () => {
    test("asciiCaseInsensitive: true with mixed ASCII and non-ASCII delimiter", () => {
        assertDeepEqual($df.readLines("CAFéXcafÉ", { delimiter: "café", literal: true, asciiCaseInsensitive: true }).toArray("line"), ["", "X", ""], "mixed ASCII + non-ASCII");
    });
});

test("mode: 'tc39' with literal regex metacharacters", () => {
    test("mode: 'tc39' with literal regex metacharacters", () => {
        assertDeepEqual($df.readLines("x.*+?^$|()[]\\y", { delimiter: ".*+?^$|()[]\\", literal: true, mode: "tc39" }).toArray("line"), ["x", "y"], "tc39");
    });
});

test("mode: 'nonAlphanumericAscii' with literal regex metacharacters", () => {
    test("mode: 'nonAlphanumericAscii' with literal regex metacharacters", () => {
        assertDeepEqual($df.readLines("x.*+?^$|()[]\\y", { delimiter: ".*+?^$|()[]\\", literal: true, mode: "nonAlphanumericAscii" }).toArray("line"), ["x", "y"], "nonAlphanumericAscii");
    });
});

test("mode ignored when literal: false", () => {
    test("mode ignored when literal: false", () => {
        assertDeepEqual($df.readLines("a\r\nb", { delimiter: "\\r?\\n", literal: false, mode: "nonAlphanumericAscii" }).toArray("line"), ["a", "b"], "ignored when literal false");
    });
});

test("Combined full option matrix", () => {
    test("Combined full option matrix", () => {
        const df = $df.readLines(enc.encode("[end]alpha[END][EnD]beta[end]gamma"), {
            delimiter: "[END]",
            literal: true,
            asciiCaseInsensitive: true,
            mode: "nonAlphanumericAscii",
            inclusive: true,
            skipEmpty: true,
            nRows: 3
        }).withRowIndex("idx", 1);
        assertDeepEqual(df.columns, ["idx", "line"], "columns");
        assertEqual(df.height, 3, "height");
        assertDeepEqual(df.toDicts(), [
            { idx: 1, line: "[end]" },
            { idx: 2, line: "alpha[END]" },
            { idx: 3, line: "[EnD]" }
        ], "dicts");
    });
});

test("Zero-width mid-string regex: a*", () => {
    test("Zero-width mid-string regex: a*", () => {
        const res = $df.readLines("baac", { delimiter: "a*", literal: false }).toArray("line");
        assertEqual(res.length > 0, true, "terminates without hanging");
    });
});

test("Zero-width mid-string regex: \\b", () => {
    test("Zero-width mid-string regex: \b", () => {
        const res = $df.readLines("foo bar", { delimiter: "\\b", literal: false }).toArray("line");
        assertEqual(res.length > 0, true, "terminates without hanging");
    });
});

test("Zero-width mid-string regex: positive lookahead (?=\\d)", () => {
    test("Zero-width mid-string regex: positive lookahead (?=\d)", () => {
        assertDeepEqual(
            $df.readLines("a1b2", { delimiter: "(?=\\d)", literal: false }).toArray("line"),
            ["a", "1b", "2"],
            "lookahead split"
        );
    });
});

test("Empty literal delimiter with emoji surrogate pair", () => {
    test("Empty literal delimiter with emoji surrogate pair", () => {
        assertDeepEqual(
            $df.readLines("a😀b", { delimiter: "", literal: true }).toArray("line"),
            ["a", "😀", "b"],
            "emoji preserved"
        );
    });
});

test("BOM stripped with custom delimiter and inclusive: true", () => {
    test("BOM stripped with custom delimiter and inclusive: true", () => {
        const bomBytes = new Uint8Array([0xEF, 0xBB, 0xBF, 0x61, 0x7C, 0x62]);
        assertDeepEqual(
            $df.readLines(bomBytes, { delimiter: "|", literal: true, inclusive: true }).toArray("line"),
            ["a|", "b"],
            "BOM stripped with custom delimiter"
        );
    });
});

test("Input Uint8Array mutation safety", () => {
    test("Input Uint8Array mutation safety", () => {
        const bytes = enc.encode("alpha\nbeta");
        const df = $df.readLines(bytes);
        bytes.fill(0x58);
        assertDeepEqual(df.toArray("line"), ["alpha", "beta"], "unaffected by mutation");
    });
});

test("Multi-byte emoji custom delimiter on string", () => {
    test("Multi-byte emoji custom delimiter on string", () => {
        assertDeepEqual(
            $df.readLines("one🚀two🚀three", { delimiter: "🚀", literal: true }).toArray("line"),
            ["one", "two", "three"],
            "string"
        );
    });
});

test("Multi-byte emoji custom delimiter on Uint8Array", () => {
    test("Multi-byte emoji custom delimiter on Uint8Array", () => {
        assertDeepEqual(
            $df.readLines(enc.encode("one🚀two🚀three"), { delimiter: "🚀", literal: true }).toArray("line"),
            ["one", "two", "three"],
            "bytes"
        );
    });
});

test("inclusive: true with skipEmpty: false keeps trailing empty slice", () => {
    test("inclusive: true with skipEmpty: false keeps trailing empty slice", () => {
        assertDeepEqual(
            $df.readLines("a\nb\n", { inclusive: true, skipEmpty: false }).toArray("line"),
            ["a\n", "b\n", ""],
            "trailing empty kept"
        );
    });
});

test("withRowIndex offset 0", () => {
    test("withRowIndex offset 0", () => {
        assertDeepEqual($df.readLines("a\nb").withRowIndex("i", 0).toArray("i"), [0, 1], "offset 0");
    });
});

test("withRowIndex negative offset (UInt32 clamps to 0)", () => {
    test("withRowIndex negative offset (UInt32 clamps to 0)", () => {
        assertDeepEqual($df.readLines("a\nb\nc").withRowIndex("i", -1).toArray("i"), [0, 0, 1], "negative offset clamped");
    });
});
