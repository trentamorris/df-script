import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("Default replaces only the first occurrence of a string pattern", () => {
    const df = $df.dataFrame({ s: ["foo bar foo baz foo"] });
    const out = df.select($df.col("s").str.replace("foo", "qux").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["qux bar foo baz foo"], "Should replace only the first occurrence by default");
});

test("Default replaces only the first occurrence of a RegExp pattern", () => {
    const df = $df.dataFrame({ s: ["a1 b2 c3"] });
    const out = df.select($df.col("s").str.replace(/\d/, "X").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["aX b2 c3"], "Should replace only the first regex match by default");
});

test("Case-insensitive RegExp pattern", () => {
    const df = $df.dataFrame({ s: ["DFScript is awesome!", "THIS IS great"] });
    const out = df.select($df.col("s").str.replace(/IS/i, "was").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["DFScript was awesome!", "THwas IS great"], "Should match case-insensitively with /i flag");
});

test("String pattern is treated as regex by default (dot matches any char)", () => {
    const df = $df.dataFrame({ s: ["a-b-c", "a.b.c"] });
    const out = df.select($df.col("s").str.replace(".", "X").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["X-b-c", "X.b.c"], "Unescaped dot should match first char when literal is false");
});

test("literal: true escapes regex metacharacters", () => {
    const df = $df.dataFrame({ s: ["a.b.c", "a-b-c"] });
    const out = df.select($df.col("s").str.replace(".", "X", { literal: true }).alias("r")).toDict()["r"];
    assertDeepEqual(out, ["aXb.c", "a-b-c"], "literal: true should only match literal dot");
});

test("literal: true escapes complex regex metacharacters", () => {
    const df = $df.dataFrame({ s: ["cost is $5.00 (USD) [ok]"] });
    const out = df.select($df.col("s").str.replace("$5.00 (USD) [ok]", "FREE", { literal: true }).alias("r")).toDict()["r"];
    assertDeepEqual(out, ["cost is FREE"], "literal: true should escape $, ., (, ), [, ]");
});

test("literal: true does not expand replacement tokens like $& or $1", () => {
    const df = $df.dataFrame({ s: ["a.b"] });
    const out = df.select($df.col("s").str.replace(".", "$&-$1", { literal: true }).alias("r")).toDict()["r"];
    assertDeepEqual(out, ["a$&-$1b"], "literal: true with string replacement should keep $& and $1 literal");
});

test("Regex replacement expands capture groups ($1, $2)", () => {
    const df = $df.dataFrame({ s: ["2026-12-24"] });
    const out = df.select($df.col("s").str.replace(/(\d{4})-(\d{2})-(\d{2})/, "$2/$3/$1").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["12/24/2026"], "Should expand positional capture groups");
});

test("Regex replacement expands named capture groups ($<name>)", () => {
    const df = $df.dataFrame({ s: ["Alice Smith"] });
    const out = df.select($df.col("s").str.replace(/(?<first>\w+) (?<last>\w+)/, "$<last>, $<first>").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["Smith, Alice"], "Should expand named capture groups");
});

test("Regex replacement expands $& (full match) and $$ (literal dollar)", () => {
    const df = $df.dataFrame({ s: ["price: 10"] });
    const out = df.select($df.col("s").str.replace(/\d+/, "$$$&").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["price: $10"], "Should expand $$ to literal $ and $& to matched text");
});

test("Replacement function receives match and transforms it", () => {
    const df = $df.dataFrame({ s: ["hello world", "abc 123"] });
    const out = df.select(
        $df.col("s").str.replace(/\w+/, (m: string) => m.toUpperCase()).alias("r")
    ).toDict()["r"];
    assertDeepEqual(out, ["HELLO world", "ABC 123"], "Replacement function should transform first match");
});

test("Replacement function with n: -1 transforms all matches", () => {
    const df = $df.dataFrame({ s: ["a1 b2 c3"] });
    const out = df.select(
        $df.col("s").str.replace(/\d/, (m: string) => String(Number(m) * 10), { n: -1 }).alias("r")
    ).toDict()["r"];
    assertDeepEqual(out, ["a10 b20 c30"], "Replacement function with n: -1 should transform all matches");
});

test("options.n = 0 leaves string unchanged", () => {
    const df = $df.dataFrame({ s: ["aaa"] });
    const out = df.select($df.col("s").str.replace("a", "b", { n: 0 }).alias("r")).toDict()["r"];
    assertDeepEqual(out, ["aaa"], "n: 0 should not replace any occurrence");
});

test("options.n = 2 replaces first two occurrences", () => {
    const df = $df.dataFrame({ s: ["a-a-a-a"] });
    const out = df.select($df.col("s").str.replace("a", "X", { n: 2 }).alias("r")).toDict()["r"];
    assertDeepEqual(out, ["X-X-a-a"], "n: 2 should replace exactly two occurrences");
});

test("options.n = -1 replaces all occurrences", () => {
    const df = $df.dataFrame({ s: ["a-a-a-a"] });
    const out = df.select($df.col("s").str.replace("a", "X", { n: -1 }).alias("r")).toDict()["r"];
    assertDeepEqual(out, ["X-X-X-X"], "n: -1 should replace all occurrences");
});

test("options.n = Infinity replaces all occurrences", () => {
    const df = $df.dataFrame({ s: ["a-a-a"] });
    const out = df.select($df.col("s").str.replace("a", "X", { n: Infinity }).alias("r")).toDict()["r"];
    assertDeepEqual(out, ["X-X-X"], "n: Infinity should replace all occurrences");
});

test("options.n decimal is truncated toward zero", () => {
    const df = $df.dataFrame({ s: ["a-a-a-a"] });
    const out = df.select($df.col("s").str.replace("a", "X", { n: 2.9 }).alias("r")).toDict()["r"];
    assertDeepEqual(out, ["X-X-a-a"], "n: 2.9 should truncate to 2");
});

test("options.n = NaN falls back to 1", () => {
    const df = $df.dataFrame({ s: ["a-a-a"] });
    const out = df.select($df.col("s").str.replace("a", "X", { n: NaN }).alias("r")).toDict()["r"];
    assertDeepEqual(out, ["X-a-a"], "n: NaN should fall back to replacing 1 occurrence");
});

test("Empty string replacement deletes the match", () => {
    const df = $df.dataFrame({ s: ["hello world"] });
    const out = df.select($df.col("s").str.replace("world", "").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["hello "], "Empty replacement should delete matched substring");
});

test("Empty string pattern inserts replacement at start", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    const out = df.select($df.col("s").str.replace("", "X").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["Xabc"], "Empty pattern should insert replacement at start of string");
});

test("No match leaves string unchanged", () => {
    const df = $df.dataFrame({ s: ["hello world"] });
    const out = df.select($df.col("s").str.replace("xyz", "123").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["hello world"], "Non-matching pattern should leave string unchanged");
});

test("Empty string input", () => {
    const df = $df.dataFrame({ s: [""] });
    const out = df.select($df.col("s").str.replace("a", "b").alias("r")).toDict()["r"];
    assertDeepEqual(out, [""], "Empty input with non-matching pattern should stay empty");
});

test("Null values in column are preserved as null", () => {
    const df = $df.dataFrame({ s: ["foo", null, "bar"] });
    const out = df.select($df.col("s").str.replace("foo", "baz").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["baz", null, "bar"], "Null elements should remain null");
});

test("Null pattern returns all nulls", () => {
    const df = $df.dataFrame({ s: ["DFScript is awesome!", null] });
    const out = df.select($df.col("s").str.replace(null as any, "bar").alias("r")).toDict()["r"];
    assertDeepEqual(out, [null, null], "Null pattern should return all nulls");
});

test("Null replacement falls back to original string", () => {
    const df = $df.dataFrame({ s: ["hello", null] });
    const out = df.select($df.col("s").str.replace("hello", null as any).alias("r")).toDict()["r"];
    assertDeepEqual(out, ["hello", null], "Null replacement falls back to original string via ?? str");
});

test("Unicode and emoji replacement", () => {
    const df = $df.dataFrame({ s: ["hi 🌍 world 🌍"] });
    const out = df.select($df.col("s").str.replace("🌍", "🚀").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["hi 🚀 world 🌍"], "Should replace first emoji occurrence cleanly");
});

test("Empty DataFrame returns empty array", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const out = df.select($df.col("s").str.replace("a", "b").alias("r")).toDict()["r"];
    assertEqual(out.length, 0, "Empty DataFrame should return empty result");
});

test("Chained str.replace calls work sequentially", () => {
    const df = $df.dataFrame({ s: ["a-b-c"] });
    const out = df.select(
        $df.col("s").str.replace("a", "X").str.replace("c", "Z").alias("r")
    ).toDict()["r"];
    assertDeepEqual(out, ["X-b-Z"], "Chained str.replace calls should apply sequentially");
});

test("withColumns preserves other columns and adds replaced column", () => {
    const df = $df.dataFrame({ g: [2, 1], s: ["b-b", "a-a"] });
    const out = df.withColumns(
        $df.col("s").str.replace("a", "A").alias("r")
    ).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(out, [
        { g: 1, s: "a-a", r: "A-a" },
        { g: 2, s: "b-b", r: "b-b" }
    ], "withColumns should preserve existing columns and add replaced column");
});

test("undefined values in column are preserved as null", () => {
    const df = $df.dataFrame({ s: ["foo", undefined, "bar"] as any[] });
    const out = df.select($df.col("s").str.replace("foo", "baz").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["baz", null, "bar"], "undefined elements should be treated as null");
});

test("All-null column returns all nulls", () => {
    const df = $df.dataFrame({ s: [null, null, null] as (string | null)[] });
    const out = df.select($df.col("s").str.replace("a", "b").alias("r")).toDict()["r"];
    assertDeepEqual(out, [null, null, null], "All-null column should return all nulls");
});

test("Sticky /y regex with pre-set lastIndex", () => {
    const re = /foo/y;
    re.lastIndex = 4;
    const df = $df.dataFrame({ s: ["foo bar foo", "bar foo"] });
    const out = df.select($df.col("s").str.replace(re, "qux").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["qux bar foo", "bar qux"], "Sticky /y regex should be normalized and not depend on pre-set lastIndex");
});

test("Multiline /m flag matches start of line", () => {
    const df = $df.dataFrame({ s: ["first\nsecond\nthird"] });
    const out = df.select($df.col("s").str.replace(/^second/m, "SECOND").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["first\nSECOND\nthird"], "Multiline /m flag should match start of inner line");
});

test("DotAll /s flag allows dot to match newlines", () => {
    const df = $df.dataFrame({ s: ["a\nb\nc"] });
    const out = df.select($df.col("s").str.replace(/a.b/s, "X").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["X\nc"], "DotAll /s flag should allow dot to match newline");
});

test("Invalid regex string pattern leaves string unchanged", () => {
    const df = $df.dataFrame({ s: ["hello [world"] });
    const out = df.select($df.col("s").str.replace("[unclosed", "X").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["hello [world"], "Invalid regex string pattern should safely leave string unchanged");
});

test("Replacement function receives match, capture group, offset, and full string", () => {
    const captured: any[] = [];
    const df = $df.dataFrame({ s: ["id=42"] });
    const out = df.select(
        $df.col("s").str.replace(/id=(\d+)/, ((match: string, p1: string, offset: number, full: string) => {
            captured.push({ match, p1, offset, full });
            return `ID:${p1}`;
        }) as any).alias("r")
    ).toDict()["r"];
    assertDeepEqual(out, ["ID:42"], "Replacement function should return transformed string");
    assertDeepEqual(captured, [{ match: "id=42", p1: "42", offset: 0, full: "id=42" }], "Replacement function should receive match, group, offset, and full string");
});

test("Negative n values other than -1 replace all occurrences", () => {
    const df = $df.dataFrame({ s: ["a-a-a-a"] });
    const out = df.select($df.col("s").str.replace("a", "X", { n: -5 }).alias("r")).toDict()["r"];
    assertDeepEqual(out, ["X-X-X-X"], "n: -5 should replace all occurrences");
});

test("Non-string / ObjectType column coercion", () => {
    const df = $df.dataFrame({ v: [123, true, { toString: () => "obj_val" }] as any[] });
    const out = df.select($df.col("v").str.replace(/\d+|true|val/, "X").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["X", "X", "obj_X"], "Non-string values should be coerced via String() before replacing");
});

test(".arr.eval() with .str.replace() on array-of-strings column", () => {
    const df = $df.dataFrame({ tags: [["a-1", "b-2"], ["c-3"]] });
    const out = df.select(
        $df.col("tags").arr.eval($df.element().str.replace("-", ":")).alias("r")
    ).toDict()["r"];
    assertDeepEqual(out, [["a:1", "b:2"], ["c:3"]], ".arr.eval() should apply str.replace to each array element");
});

test(".over() window expression with .str.replace()", () => {
    const df = $df.dataFrame({ g: [2, 1, 1], s: ["b-1", "a-1", "a-2"] });
    const out = df.withColumns(
        $df.col("s").str.replace("-", "_").over("g").alias("r")
    ).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(out, [
        { g: 1, s: "a-1", r: "a_1" },
        { g: 1, s: "a-2", r: "a_2" },
        { g: 2, s: "b-1", r: "b_1" }
    ], ".over() should preserve group-aligned replaced strings");
});

test("$df.lit() expression with .str.replace()", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const out = df.select($df.lit("foo-bar").str.replace("foo", "baz").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["baz-bar"], "$df.lit().str.replace() should evaluate to replaced literal");
});

test("Sliced DataFrame via df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["a-1", "b-1", "c-1", "d-1"] });
    const out = df.slice(1, 3).select($df.col("s").str.replace("-1", "!").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["b!", "c!"], "str.replace on sliced DataFrame should only transform sliced rows");
});

test("Empty filter result returns empty array", () => {
    const df = $df.dataFrame({ x: [1, 2], s: ["a-1", "b-1"] });
    const out = df.filter($df.col("x").gt(10)).select($df.col("s").str.replace("-", ":").alias("r")).toDict()["r"];
    assertEqual(out.length, 0, "Empty filter result should return empty array");
});

test("Default unaliased column name preserves source column name", () => {
    const df = $df.dataFrame({ s: ["foo-bar"] });
    const res = df.select($df.col("s").str.replace("foo", "baz")).toDict();
    assertDeepEqual(Object.keys(res), ["s"], "Unaliased str.replace should keep source column name");
    assertDeepEqual(res["s"], ["baz-bar"], "Unaliased str.replace should hold replaced value");
});

test("Large string and 10k rows", () => {
    const rows = new Array(10000);
    for (let i = 0; i < 10000; i++) {
        rows[i] = `row_${i}_target`;
    }
    const df = $df.dataFrame({ s: rows });
    const out = df.select($df.col("s").str.replace("target", "done").alias("r")).toDict()["r"];
    assertEqual(out.length, 10000, "10k rows should all be returned");
    assertEqual(out[0], "row_0_done", "First row of 10k should be replaced");
    assertEqual(out[9999], "row_9999_done", "Last row of 10k should be replaced");
});

test("Immutability: original DataFrame is not mutated", () => {
    const df = $df.dataFrame({ s: ["foo bar", "foo baz"] });
    df.select($df.col("s").str.replace("foo", "qux").alias("r"));
    assertDeepEqual(df.toDict()["s"], ["foo bar", "foo baz"], "Original DataFrame should remain unchanged");
});

test("Duplicate inputs do not alias or share mutated state", () => {
    const df = $df.dataFrame({ s: ["same", "same", "same"] });
    const out = df.select($df.col("s").str.replace("same", "diff").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["diff", "diff", "diff"], "Duplicate input strings should all be replaced independently");
});

test("Special characters: RTL text, null byte, and lone surrogate", () => {
    const df = $df.dataFrame({ s: ["مرحبا world", "a\0b", "x\uD800y"] });
    const out = df.select($df.col("s").str.replace(/world|\0|\uD800/, "Z").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["مرحبا Z", "aZb", "xZy"], "Should handle RTL text, null byte, and lone surrogate");
});

test("Stateful RegExp /g with pre-set lastIndex resets cleanly across rows", () => {
    const reG = /a/g;
    reG.lastIndex = 5;
    const df = $df.dataFrame({ s: ["a-a", "a-a", "b-a"] });
    const outG = df.select($df.col("s").str.replace(reG, "X").alias("r")).toDict()["r"];
    assertDeepEqual(outG, ["X-a", "X-a", "b-X"], "/g resets lastIndex across rows with default n: 1");
});

test("RegExp /u (unicode) flag matches astral code point", () => {
    const df = $df.dataFrame({ s: ["hi 😀!"] });
    const outU = df.select($df.col("s").str.replace(/\u{1F600}/u, "🚀").alias("r")).toDict()["r"];
    assertDeepEqual(outU, ["hi 🚀!"], "/u matches astral code point");
});

test("Zero-length pattern \"\" with n: -1 (no infinite loop)", () => {
    const df = $df.dataFrame({ s: ["ab", ""] });
    const all = df.select($df.col("s").str.replace("", "-", { n: -1 }).alias("r")).toDict()["r"];
    assertDeepEqual(all, ["-a-b-", "-"], "Empty pattern with n: -1 terminates safely");
});

test("Zero-length pattern \"\" with n: 2", () => {
    const df = $df.dataFrame({ s: ["ab", ""] });
    const two = df.select($df.col("s").str.replace("", "-", { n: 2 }).alias("r")).toDict()["r"];
    assertDeepEqual(two, ["-a-b", "-"], "Empty pattern with n: 2 replaces first two positions");
});

test("Zero-length regex /^/m with n: -1 prefixes every line", () => {
    const df = $df.dataFrame({ s: ["ba", "l1\nl2"] });
    const outLine = df.select($df.col("s").str.replace(/^/m, "> ", { n: -1 }).alias("r")).toDict()["r"];
    assertDeepEqual(outLine, ["> ba", "> l1\n> l2"], "/^/m with n: -1 prefixes every line");
});

test("Replacement tokens $` (before match) and $' (after match)", () => {
    const df = $df.dataFrame({ s: ["ab-cd"] });
    const out = df.select($df.col("s").str.replace("-", "[$`|$']").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["ab[ab|cd]cd"], "Should expand $` and $' tokens");
});

test("literal: true combined with n: 2 and n: -1", () => {
    const df = $df.dataFrame({ s: ["a.b.c.d"] });
    const two = df.select($df.col("s").str.replace(".", "_", { literal: true, n: 2 }).alias("r")).toDict()["r"];
    const all = df.select($df.col("s").str.replace(".", "_", { literal: true, n: -1 }).alias("r")).toDict()["r"];
    assertDeepEqual(two, ["a_b_c.d"], "literal: true with n: 2");
    assertDeepEqual(all, ["a_b_c_d"], "literal: true with n: -1");
});

test("options.n greater than actual match count", () => {
    const df = $df.dataFrame({ s: ["a-a"] });
    const largeN = df.select($df.col("s").str.replace("a", "X", { n: 100 }).alias("r")).toDict()["r"];
    assertDeepEqual(largeN, ["X-X"], "n > match count replaces all available matches");
});

test("Undefined pattern returns all nulls", () => {
    const df = $df.dataFrame({ s: ["foo", undefined, null] as (string | null | undefined)[] });
    assertDeepEqual(df.select($df.col("s").str.replace(undefined as any, "bar").alias("r")).toDict()["r"], [null, null, null], "Undefined pattern returns all nulls");
});

test("NFC does not match NFD under literal: true", () => {
    const nfc = "\u00E9";
    const nfd = "e\u0301";
    const df = $df.dataFrame({ s: [nfc, nfd] });
    assertDeepEqual(df.select($df.col("s").str.replace(nfc, "E", { literal: true }).alias("r")).toDict()["r"], ["E", nfd], "NFC does not match NFD");
});

test("Idempotency across repeated evaluations of the same expression", () => {
    const df = $df.dataFrame({ s: ["foo bar foo", null] });
    const expr = $df.col("s").str.replace(/foo/g, "baz").alias("r");
    const r1 = df.select(expr).toDict()["r"];
    const r2 = df.select(expr).toDict()["r"];
    assertDeepEqual(r1, ["baz bar foo", null], "First evaluation matches");
    assertDeepEqual(r2, r1, "Repeated evaluation is idempotent");
});

