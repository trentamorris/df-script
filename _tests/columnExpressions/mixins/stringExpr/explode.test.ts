import { $df, Object as ObjectType } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/explode.test.ts...");

/** 1. Basic ASCII string */
test("1. Basic ASCII string", () => {
    const df = $df.dataFrame({ s: ["abc", "hello", "42"] });
    const res = df.select($df.col("s").str.explode().alias("out")).toDict()["out"];
    assertDeepEqual(
        res,
        [["a", "b", "c"], ["h", "e", "l", "l", "o"], ["4", "2"]],
        "Basic ASCII strings should split into single-character arrays"
    );
});

/** 2. Empty string */
test("2. Empty string", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select($df.col("s").str.explode().alias("out")).toDict()["out"];
    assertDeepEqual(res, [[]], "Empty string should explode to an empty array");
});

/** 3. Single character string */
test("3. Single character string", () => {
    const df = $df.dataFrame({ s: ["a", "7", " "] });
    const res = df.select($df.col("s").str.explode().alias("out")).toDict()["out"];
    assertDeepEqual(res, [["a"], ["7"], [" "]], "Single character strings should explode to 1-element arrays");
});

/** 4. Unicode BMP characters */
test("4. Unicode BMP characters", () => {
    const df = $df.dataFrame({ s: ["café", "αβγ"] });
    const res = df.select($df.col("s").str.explode().alias("out")).toDict()["out"];
    assertDeepEqual(
        res,
        [["c", "a", "f", "é"], ["α", "β", "γ"]],
        "BMP unicode strings should split into individual BMP characters"
    );
});

/** 5. Emoji / astral code points (UTF-16 code-unit split behavior) */
test("5. Emoji / astral code points (UTF-16 code-unit split behavior)", () => {
    const emoji = "😀";
    const df = $df.dataFrame({ s: [emoji] });
    const res = df.select($df.col("s").str.explode().alias("out")).toDict()["out"] as string[][];
    assertDeepEqual(res[0], emoji.split(""), "Astral emoji should split into UTF-16 code units matching str.split('')");
    assertEqual(res[0].length, 2, "Astral emoji produces 2 UTF-16 code units");
});

/** 6. ZWJ emoji sequence (UTF-16 code-unit split behavior) */
test("6. ZWJ emoji sequence (UTF-16 code-unit split behavior)", () => {
    const zwj = "👨‍👩‍👧";
    const df = $df.dataFrame({ s: [zwj] });
    const res = df.select($df.col("s").str.explode().alias("out")).toDict()["out"] as string[][];
    assertDeepEqual(res[0], zwj.split(""), "ZWJ sequence should match str.split('') UTF-16 code units");
});

/** 7. Combining characters */
test("7. Combining characters", () => {
    const combining = "e\u0301";
    const df = $df.dataFrame({ s: [combining] });
    const res = df.select($df.col("s").str.explode().alias("out")).toDict()["out"] as string[][];
    assertDeepEqual(res[0], ["e", "\u0301"], "Combining character sequence should split base char and combining mark");
});

/** 8. Whitespace characters (space, tab, newline, CR) */
test("8. Whitespace characters (space, tab, newline, CR)", () => {
    const df = $df.dataFrame({ s: [" \t\n\r"] });
    const res = df.select($df.col("s").str.explode().alias("out")).toDict()["out"];
    assertDeepEqual(res, [[" ", "\t", "\n", "\r"]], "Whitespace characters should be preserved individually");
});

/** 9. Null byte character */
test("9. Null byte character", () => {
    const df = $df.dataFrame({ s: ["a\0b"] });
    const res = df.select($df.col("s").str.explode().alias("out")).toDict()["out"];
    assertDeepEqual(res, [["a", "\0", "b"]], "Null byte character should be preserved as its own element");
});

/** 10. Null rows */
test("10. Null rows", () => {
    const df = $df.dataFrame({ s: ["ab", null, "c"] });
    const res = df.select($df.col("s").str.explode().alias("out")).toDict()["out"];
    assertDeepEqual(res, [["a", "b"], null, ["c"]], "Null rows should remain null");
});

/** 11. Undefined rows */
test("11. Undefined rows", () => {
    const df = $df.dataFrame({ s: ["ab", undefined, "c"] as (string | undefined)[] });
    const res = df.select($df.col("s").str.explode().alias("out")).toDict()["out"];
    assertDeepEqual(res, [["a", "b"], null, ["c"]], "Undefined rows should become null");
});

/** 12. Non-string numeric column coerced to string */
test("12. Non-string numeric column coerced to string", () => {
    const df = $df.dataFrame({ n: [12, 0, -5] });
    const res = df.select($df.col("n").str.explode().alias("out")).toDict()["out"];
    assertDeepEqual(
        res,
        [["1", "2"], ["0"], ["-", "5"]],
        "Numeric values should be coerced to string before exploding"
    );
});

/** 13. Non-string boolean column coerced to string */
test("13. Non-string boolean column coerced to string", () => {
    const df = $df.dataFrame({ b: [true, false] });
    const res = df.select($df.col("b").str.explode().alias("out")).toDict()["out"];
    assertDeepEqual(
        res,
        [["t", "r", "u", "e"], ["f", "a", "l", "s", "e"]],
        "Boolean values should be coerced to string before exploding"
    );
});

/** 14. 0-row DataFrame */
test("14. 0-row DataFrame", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const res = df.select($df.col("s").str.explode().alias("out")).toDict()["out"];
    assertDeepEqual(res, [], "0-row DataFrame should return empty array");
});

/** 15. All-null DataFrame */
test("15. All-null DataFrame", () => {
    const df = $df.dataFrame({ s: [null, null, null] as (string | null)[] });
    const res = df.select($df.col("s").str.explode().alias("out")).toDict()["out"];
    assertDeepEqual(res, [null, null, null], "All-null column should return all nulls");
});

/** 16. All-empty string DataFrame */
test("16. All-empty string DataFrame", () => {
    const df = $df.dataFrame({ s: ["", "", ""] });
    const res = df.select($df.col("s").str.explode().alias("out")).toDict()["out"];
    assertDeepEqual(res, [[], [], []], "All-empty strings should return empty arrays for each row");
});

/** 17. Sliced DataFrame df.slice(1, 3) */
test("17. Sliced DataFrame df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["a", "bc", "def", "ghij"] });
    const res = df.slice(1, 3).select($df.col("s").str.explode().alias("out")).toDict()["out"];
    assertDeepEqual(res, [["b", "c"], ["d", "e", "f"]], "df.slice(1, 3) should only explode rows 1 and 2");
});

/** 18. Empty result from filter() */
test("18. Empty result from filter()", () => {
    const df = $df.dataFrame({ s: ["ab", "cd"] });
    const res = df.filter($df.col("s").eq("nope")).select($df.col("s").str.explode().alias("out")).toDict()["out"];
    assertDeepEqual(res, [], "Empty filter() result should produce empty output");
});

/** 19. Empty result from df.slice(2, 2) */
test("19. Empty result from df.slice(2, 2)", () => {
    const df = $df.dataFrame({ s: ["ab", "cd", "ef"] });
    const res = df.slice(2, 2).select($df.col("s").str.explode().alias("out")).toDict()["out"];
    assertDeepEqual(res, [], "Empty df.slice(2, 2) result should produce empty output");
});

/** 20. Default column name without alias */
test("20. Default column name without alias", () => {
    const df = $df.dataFrame({ s: ["ab"] });
    const res = df.select($df.col("s").str.explode()).toDict();
    assert("s" in res, "Default column name should be preserved as 's'");
    assertDeepEqual(res["s"], [["a", "b"]], "Default column should contain exploded array");
});

/** 21. Usage inside withColumns */
test("21. Usage inside withColumns", () => {
    const df = $df.dataFrame({ id: [1, 2], s: ["xy", "z"] });
    const res = df.withColumns($df.col("s").str.explode().alias("chars")).toDict();
    assertDeepEqual(res["id"], [1, 2], "withColumns should preserve original id column");
    assertDeepEqual(res["s"], ["xy", "z"], "withColumns should preserve original s column");
    assertDeepEqual(res["chars"], [["x", "y"], ["z"]], "withColumns should add exploded chars column");
});

/** 22. Usage inside filter via chained .arr.len() */
test("22. Usage inside filter via chained .arr.len()", () => {
    const df = $df.dataFrame({ s: ["a", "bb", "ccc", "d"] });
    const res = df.filter($df.col("s").str.explode().arr.len().gt(1)).toDict()["s"];
    assertDeepEqual(res, ["bb", "ccc"], "filter with exploded .arr.len().gt(1) should keep strings longer than 1");
});

/** 23. Usage inside groupBy */
test("23. Usage inside groupBy", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b"], s: ["x", "yz", "w"] });
    const res = df
        .groupBy("g")
        .agg($df.col("s").str.explode().first().alias("firstChars"))
        .sort({ by: "g" })
        .toDict();
    assertDeepEqual(res["g"], ["a", "b"], "groupBy should have sorted groups ['a', 'b']");
    assertDeepEqual(res["firstChars"], [["y", "z"], ["x"]], "groupBy first() of exploded column should match");
});

/** 24. Usage with .over() window expression (actual behavior: .over() coerces array via toString() before re-splitting) */
test("24. Usage with .over() window expression (actual behavior: .over() coerces array via toString() before re-splitting)", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], s: ["hi", "ok", "no"] });
    const res = df.withColumns($df.col("s").str.explode().over("g").alias("chars")).toDict()["chars"];
    assertDeepEqual(
        res,
        [["h", "i"], ["o", "k"], ["n", "o"]],
        "explode().over('g')"
    );
});

/** 25. Chaining with .arr.eval() */
test("25. Chaining with .arr.eval()", () => {
    const df = $df.dataFrame({ s: ["ab", "cd"] });
    const res = df
        .select($df.col("s").str.explode().arr.eval($df.element().str.toUpperCase()).alias("out"))
        .toDict()["out"];
    assertDeepEqual(res, [["A", "B"], ["C", "D"]], "explode().arr.eval() should transform each character");
});

/** 26. Chaining with .arr.len() */
test("26. Chaining with .arr.len()", () => {
    const df = $df.dataFrame({ s: ["", "a", "hello"] });
    const res = df.select($df.col("s").str.explode().arr.len().alias("len")).toDict()["len"];
    assertDeepEqual(res, [0, 1, 5], "explode().arr.len() should return UTF-16 character counts");
});

/** 27. Idempotency (calling explode twice on same column produces identical results) */
test("27. Idempotency (calling explode twice on same column produces identical results)", () => {
    const df = $df.dataFrame({ s: ["abc", "", null] });
    const r1 = df.select($df.col("s").str.explode().alias("out")).toDict()["out"];
    const r2 = df.select($df.col("s").str.explode().alias("out")).toDict()["out"];
    assertDeepEqual(r1, r2, "Calling explode() multiple times should produce identical results");
});

/** 28. Large string */
test("28. Large string", () => {
    const large = "a".repeat(10000);
    const df = $df.dataFrame({ s: [large] });
    const res = df.select($df.col("s").str.explode().alias("out")).toDict()["out"] as string[][];
    assertEqual(res[0].length, 10000, "Large string of 10000 chars should explode to length 10000");
    assertEqual(res[0][0], "a", "First char of large exploded string should be 'a'");
    assertEqual(res[0][9999], "a", "Last char of large exploded string should be 'a'");
});

/** 29. Round-trip with .arr.join("") restores original strings */
test("29. Round-trip with .arr.join(\"\") restores original strings", () => {
    const input = ["hello", "", "café 😀", "a\0b", null];
    const df = $df.dataFrame({ s: input });
    const res = df
        .select($df.col("s").str.explode().arr.join("").alias("rt"))
        .toDict()["rt"];
    assertDeepEqual(res, input, "explode().arr.join('') should round-trip losslessly");
});

/** 30. RTL (Arabic/Hebrew) and CJK characters */
test("30. RTL (Arabic/Hebrew) and CJK characters", () => {
    const df = $df.dataFrame({ s: ["مرحبا", "שלום", "日本語"] });
    const res = df.select($df.col("s").str.explode().alias("out")).toDict()["out"];
    assertDeepEqual(
        res,
        [
            ["م", "ر", "ح", "ب", "ا"],
            ["ש", "ל", "ו", "ם"],
            ["日", "本", "語"],
        ],
        "RTL and CJK strings should split into individual code units"
    );
});

/** 31. Lone UTF-16 surrogates are preserved without throwing */
test("31. Lone UTF-16 surrogates are preserved without throwing", () => {
    const df = $df.dataFrame({ s: ["\uD800", "a\uDFFFb"] });
    const res = df.select($df.col("s").str.explode().alias("out")).toDict()["out"];
    assertDeepEqual(
        res,
        [["\uD800"], ["a", "\uDFFF", "b"]],
        "Lone surrogates should be preserved as individual elements"
    );
});

/** 32. Special ObjectType values (NaN, -Infinity, -0, BigInt, custom toString) */
test("32. Special ObjectType values (NaN, -Infinity, -0, BigInt, custom toString)", () => {
    const df = $df.dataFrame(
        { s: [NaN, -Infinity, -0, 123n, { toString: () => "hi" }, null] },
        { s: ObjectType }
    );
    const res = df.select($df.col("s").str.explode().alias("out")).toDict()["out"];
    assertDeepEqual(
        res,
        [
            ["N", "a", "N"],
            ["-", "I", "n", "f", "i", "n", "i", "t", "y"],
            ["0"],
            ["1", "2", "3"],
            ["h", "i"],
            null,
        ],
        "Special ObjectType values should coerce via String() before exploding"
    );
});

/** 33. Duplicate input strings produce independent output array instances */
test("33. Duplicate input strings produce independent output array instances", () => {
    const df = $df.dataFrame({ s: ["ab", "ab"] });
    const res = df.select($df.col("s").str.explode().alias("out")).toDict()["out"] as string[][];
    assert(res[0] !== res[1], "Duplicate rows should not alias the same output array");
    res[0].push("z");
    assertDeepEqual(res[1], ["a", "b"], "Mutating row 0 output must not affect row 1");
});

/** 34. Chaining with .arr.reverse() */
test("34. Chaining with .arr.reverse()", () => {
    const df = $df.dataFrame({ s: ["banana", "abc"] });
    const res = df.select($df.col("s").str.explode().arr.reverse().arr.join("").alias("rev")).toDict()["rev"];
    assertDeepEqual(res, ["ananab", "cba"], "explode().arr.reverse().arr.join('')");
});

/** 35. Chaining with .arr.unique() */
test("35. Chaining with .arr.unique()", () => {
    const df = $df.dataFrame({ s: ["banana", "abc"] });
    const res = df.select($df.col("s").str.explode().arr.unique().arr.join("").alias("uniq")).toDict()["uniq"];
    assertDeepEqual(res, ["ban", "abc"], "explode().arr.unique().arr.join('')");
});

/** 36. Nested inside .arr.eval() with nulls and empty arrays */
test("36. Nested inside .arr.eval() with nulls and empty arrays", () => {
    const df = $df.dataFrame({ arr: [["ab", null, ""], [], null] });
    const res = df
        .select($df.col("arr").arr.eval($df.element().str.explode()).alias("out"))
        .toDict()["out"];
    assertDeepEqual(
        res,
        [[["a", "b"], null, []], [], null],
        "arr.eval() with str.explode() should handle nulls and empty strings"
    );
});

/** 37. Large row count (5,000 rows) */
test("37. Large row count (5,000 rows)", () => {
    const n = 5000;
    const data = Array.from({ length: n }, (_, i) => `k${i}`);
    const df = $df.dataFrame({ s: data });
    const res = df.select($df.col("s").str.explode().alias("out")).toDict()["out"] as string[][];
    assertEqual(res.length, n, "5k rows length");
    assertDeepEqual(res[0], ["k", "0"], "First row");
    assertDeepEqual(res[n - 1], `k${n - 1}`.split(""), "Last row");
});
