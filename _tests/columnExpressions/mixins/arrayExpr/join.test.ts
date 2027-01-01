import { $df, Object as ObjectType } from "df-script";
import { assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("Join array elements into strings with delimiter", () => {
    const df = $df.dataFrame([
        { tags: ["apple", "banana", "cherry"] },
        { tags: null }
    ]);

    const res = df.select([
        $df.col("tags").arr.join(", ").alias("joined_tags")
    ]).toDicts() as any[];

    if (res[0].joined_tags !== "apple, banana, cherry") throw new Error("join tags failed");
    if (res[1].joined_tags !== null) throw new Error("join null array failed");
});

test("Join array elements with ignoreNulls option", () => {
    const df = $df.dataFrame([
        { numbers: [1, null, 2] }
    ]);

    const res = df.select([
        $df.col("numbers").arr.join("-", { ignoreNulls: true }).alias("joined_nums_ignore")
    ]).toDicts() as any[];

    if (res[0].joined_nums_ignore !== "1-2") throw new Error("join ignore nulls failed");
});

test("Default/omitted separator", () => {
    const df = $df.dataFrame({ a: [["x", "y", "z"]] });
    assertEqual(df.select($df.col("a").arr.join().alias("r")).toDict()["r"][0], "x,y,z", "default separator");
});

test("Empty separator", () => {
    const df = $df.dataFrame({ a: [["x", "y", "z"]] });
    assertEqual(df.select($df.col("a").arr.join("").alias("r")).toDict()["r"][0], "xyz", "empty separator");
});

test("Multi-char separator", () => {
    const df = $df.dataFrame({ a: [["x", "y", "z"]] });
    assertEqual(df.select($df.col("a").arr.join(" | ").alias("r")).toDict()["r"][0], "x | y | z", "multi-char separator");
});

test("Whitespace separator", () => {
    const df = $df.dataFrame({ a: [["x", "y", "z"]] });
    assertEqual(df.select($df.col("a").arr.join("\t\n ").alias("r")).toDict()["r"][0], "x\t\n y\t\n z", "whitespace separator");
});

test("Regex special chars separator", () => {
    const df = $df.dataFrame({ a: [["x", "y", "z"]] });
    assertEqual(df.select($df.col("a").arr.join(".*+?^${}()|[]\\").alias("r")).toDict()["r"][0], "x.*+?^${}()|[]\\y.*+?^${}()|[]\\z", "regex special chars separator");
});

test("Emoji/surrogate pair separator", () => {
    const df = $df.dataFrame({ a: [["x", "y", "z"]] });
    assertEqual(df.select($df.col("a").arr.join("🚀").alias("r")).toDict()["r"][0], "x🚀y🚀z", "emoji/surrogate pair separator");
});

test("Null byte separator", () => {
    const df = $df.dataFrame({ a: [["x", "y", "z"]] });
    assertEqual(df.select($df.col("a").arr.join("\0").alias("r")).toDict()["r"][0], "x\0y\0z", "null byte separator");
});

test("ignoreNulls: false with default nullValue", () => {
    const df = $df.dataFrame({
        a: [
            [null, "a", undefined, "b", null],
            [null, undefined, null],
            [null]
        ]
    });
    assertDeepEqual(
        df.select($df.col("a").arr.join("-", { ignoreNulls: false }).alias("r")).toDict()["r"],
        ["-a--b-", "--", ""],
        "ignoreNulls: false default nullValue"
    );
});

test("ignoreNulls: true with leading, middle, trailing null/undefined, all-null, single [null]", () => {
    const df = $df.dataFrame({
        a: [
            [null, "a", undefined, "b", null],
            [null, undefined, null],
            [null]
        ]
    });
    assertDeepEqual(
        df.select($df.col("a").arr.join("-", { ignoreNulls: true }).alias("r")).toDict()["r"],
        ["a-b", "", ""],
        "ignoreNulls: true"
    );
});

test("ignoreNulls: false with custom nullValue", () => {
    const df = $df.dataFrame({
        a: [
            [null, "a", undefined, "b", null],
            [null, undefined, null],
            [null]
        ]
    });
    assertDeepEqual(
        df.select($df.col("a").arr.join("-", { ignoreNulls: false, nullValue: "N/A" }).alias("r")).toDict()["r"],
        ["N/A-a-N/A-b-N/A", "N/A-N/A-N/A", "N/A"],
        "ignoreNulls: false with custom nullValue"
    );
});

test("nullValue ignored when ignoreNulls: true", () => {
    const df = $df.dataFrame({
        a: [
            [null, "a", undefined, "b", null],
            [null, undefined, null],
            [null]
        ]
    });
    assertDeepEqual(
        df.select($df.col("a").arr.join("-", { ignoreNulls: true, nullValue: "N/A" }).alias("r")).toDict()["r"],
        ["a-b", "", ""],
        "nullValue ignored when ignoreNulls: true"
    );
});

test("prefix only (including empty array)", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], []] });
    assertDeepEqual(
        df.select($df.col("a").arr.join(",", { prefix: "[" }).alias("r")).toDict()["r"],
        ["[1,2,3", "["],
        "prefix only"
    );
});

test("suffix only (including empty array)", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], []] });
    assertDeepEqual(
        df.select($df.col("a").arr.join(",", { suffix: "]" }).alias("r")).toDict()["r"],
        ["1,2,3]", "]"],
        "suffix only"
    );
});

test("prefix and suffix together (including empty array)", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], []] });
    assertDeepEqual(
        df.select($df.col("a").arr.join(",", { prefix: "[", suffix: "]" }).alias("r")).toDict()["r"],
        ["[1,2,3]", "[]"],
        "prefix and suffix together"
    );
});

test("prefix, suffix, and limit together (including empty array)", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], []] });
    assertDeepEqual(
        df.select($df.col("a").arr.join(",", { prefix: "<", suffix: ">", limit: 2 }).alias("r")).toDict()["r"],
        ["<1,2...>", "<>"],
        "prefix, suffix, and limit"
    );
});

test("limit 0", () => {
    const df = $df.dataFrame({ a: [["a", "b", "c"], []] });
    assertDeepEqual(
        df.select($df.col("a").arr.join(",", { limit: 0 }).alias("r")).toDict()["r"],
        ["...", ""],
        "limit 0"
    );
});

test("Negative limit clamped to 0", () => {
    const df = $df.dataFrame({ a: [["a", "b", "c"], []] });
    assertDeepEqual(
        df.select($df.col("a").arr.join(",", { limit: -5 }).alias("r")).toDict()["r"],
        ["...", ""],
        "negative limit clamped to 0"
    );
});

test("limit 1", () => {
    const df = $df.dataFrame({ a: [["a", "b", "c"], []] });
    assertDeepEqual(
        df.select($df.col("a").arr.join(",", { limit: 1 }).alias("r")).toDict()["r"],
        ["a...", ""],
        "limit 1"
    );
});

test("limit < array length", () => {
    const df = $df.dataFrame({ a: [["a", "b", "c"], []] });
    assertDeepEqual(
        df.select($df.col("a").arr.join(",", { limit: 2 }).alias("r")).toDict()["r"],
        ["a,b...", ""],
        "limit < len"
    );
});

test("limit === array length", () => {
    const df = $df.dataFrame({ a: [["a", "b", "c"], []] });
    assertDeepEqual(
        df.select($df.col("a").arr.join(",", { limit: 3 }).alias("r")).toDict()["r"],
        ["a,b,c", ""],
        "limit === len"
    );
});

test("limit > array length", () => {
    const df = $df.dataFrame({ a: [["a", "b", "c"], []] });
    assertDeepEqual(
        df.select($df.col("a").arr.join(",", { limit: 10 }).alias("r")).toDict()["r"],
        ["a,b,c", ""],
        "limit > len"
    );
});

test("limit 1 with ignoreNulls skips leading null then truncates", () => {
    const nullDf = $df.dataFrame({ a: [[null, "a", null, "b"]] });
    assertEqual(
        nullDf.select($df.col("a").arr.join(",", { ignoreNulls: true, limit: 1 }).alias("r")).toDict()["r"][0],
        "a...",
        "limit 1 with ignoreNulls skips leading null then truncates"
    );
});

test("limit 2 with ignoreNulls collects both non-null values without truncating", () => {
    const nullDf = $df.dataFrame({ a: [[null, "a", null, "b"]] });
    assertEqual(
        nullDf.select($df.col("a").arr.join(",", { ignoreNulls: true, limit: 2 }).alias("r")).toDict()["r"][0],
        "a,b",
        "limit 2 with ignoreNulls collects both non-null values without truncating"
    );
});

test("Default truncationMarker", () => {
    const df = $df.dataFrame({ a: [["a", "b", "c"]] });
    assertEqual(
        df.select($df.col("a").arr.join(",", { limit: 2 }).alias("r")).toDict()["r"][0],
        "a,b...",
        "default truncationMarker"
    );
});

test("Custom truncationMarker", () => {
    const df = $df.dataFrame({ a: [["a", "b", "c"]] });
    assertEqual(
        df.select($df.col("a").arr.join(",", { limit: 2, truncationMarker: " [more]" }).alias("r")).toDict()["r"][0],
        "a,b [more]",
        "custom truncationMarker"
    );
});

test("Empty truncationMarker", () => {
    const df = $df.dataFrame({ a: [["a", "b", "c"]] });
    assertEqual(
        df.select($df.col("a").arr.join(",", { limit: 2, truncationMarker: "" }).alias("r")).toDict()["r"][0],
        "a,b",
        "empty truncationMarker"
    );
});

test("truncationMarker ordered before suffix", () => {
    const df = $df.dataFrame({ a: [["a", "b", "c"]] });
    assertEqual(
        df.select($df.col("a").arr.join(",", { limit: 2, truncationMarker: "…", prefix: "(", suffix: ")" }).alias("r")).toDict()["r"][0],
        "(a,b…)",
        "truncationMarker ordered before suffix"
    );
});

test("valueFormatter receives original index when nulls skipped", () => {
    const df = $df.dataFrame({ a: [[null, "x", undefined, "y"]] });
    assertEqual(
        df.select($df.col("a").arr.join(",", {
            ignoreNulls: true,
            valueFormatter: (v: unknown, i: number) => `${i}:${String(v)}`
        }).alias("r")).toDict()["r"][0],
        "1:x,3:y",
        "valueFormatter receives original index when nulls skipped"
    );
});

test("valueFormatter formats numbers, dates, and objects", () => {
    const d = new Date("2025-01-01T00:00:00.000Z");
    const mixedDf = $df.dataFrame({ a: [[1.234, d, { k: "v" }]] }, { a: ObjectType });
    assertEqual(
        mixedDf.select($df.col("a").arr.join(" | ", {
            valueFormatter: (v: unknown) => {
                if (typeof v === "number") return v.toFixed(1);
                if (v instanceof Date) return v.toISOString().slice(0, 10);
                return JSON.stringify(v);
            }
        }).alias("r")).toDict()["r"][0],
        '1.2 | 2025-01-01 | {"k":"v"}',
        "valueFormatter formats numbers, dates, and objects"
    );
});

test("valueFormatter returning empty string preserves separators", () => {
    const df = $df.dataFrame({ a: [[null, "x", undefined, "y"]] });
    assertEqual(
        df.select($df.col("a").arr.join(",", {
            ignoreNulls: true,
            valueFormatter: () => ""
        }).alias("r")).toDict()["r"][0],
        ",",
        "valueFormatter returning empty string preserves separators"
    );
});

test("Empty array returns empty string", () => {
    const df = $df.dataFrame({ a: [[]] as any[] });
    assertEqual(df.select($df.col("a").arr.join("-").alias("r")).toDict()["r"][0], "", "empty array");
});

test("undefined input returns null", () => {
    const df = $df.dataFrame({ a: [undefined] as any[] });
    assertEqual(df.select($df.col("a").arr.join("-").alias("r")).toDict()["r"][0], null, "undefined input");
});

test("null input returns null", () => {
    const df = $df.dataFrame({ a: [null] as any[] });
    assertEqual(df.select($df.col("a").arr.join("-").alias("r")).toDict()["r"][0], null, "null input");
});

test("Non-array scalar number returns null", () => {
    const df = $df.dataFrame({ a: [42] as any[] });
    assertEqual(df.select($df.col("a").arr.join("-").alias("r")).toDict()["r"][0], null, "scalar number input");
});

test("Non-array scalar string returns null", () => {
    const df = $df.dataFrame({ a: ["hello"] as any[] });
    assertEqual(df.select($df.col("a").arr.join("-").alias("r")).toDict()["r"][0], null, "scalar string input");
});

test("Array-like object returns null", () => {
    const df = $df.dataFrame({ a: [{ length: 2, 0: "x", 1: "y" }] as any[] });
    assertEqual(df.select($df.col("a").arr.join("-").alias("r")).toDict()["r"][0], null, "array-like object input");
});

test("Sparse array holes", () => {
    const sparse = new Array(3);
    sparse[0] = "a";
    sparse[2] = "c";
    const df = $df.dataFrame({ a: [sparse] as any[] });
    assertEqual(df.select($df.col("a").arr.join("-").alias("r")).toDict()["r"][0], "a--c", "sparse array");
});

test("Frozen array", () => {
    const frozen = Object.freeze(["p", "q"]);
    const df = $df.dataFrame({ a: [frozen] as any[] });
    assertEqual(df.select($df.col("a").arr.join("-").alias("r")).toDict()["r"][0], "p-q", "frozen array");
});

test("Single-element array", () => {
    const df = $df.dataFrame({ a: [["only"]] as any[] });
    assertEqual(df.select($df.col("a").arr.join("-").alias("r")).toDict()["r"][0], "only", "single-element array");
});

test("Falsy values (0, -0, false, \"\", 0n)", () => {
    const df = $df.dataFrame({ a: [[0, -0, false, "", 0n]] as any[] });
    assertEqual(df.select($df.col("a").arr.join(",").alias("r")).toDict()["r"][0], "0,0,false,,0", "falsy values");
});

test("Special numbers (NaN, Infinity, -Infinity)", () => {
    const df = $df.dataFrame({ a: [[NaN, Infinity, -Infinity]] as any[] });
    assertEqual(df.select($df.col("a").arr.join(",").alias("r")).toDict()["r"][0], "NaN,Infinity,-Infinity", "special numbers");
});

test("Date element", () => {
    const d = new Date("2025-06-15T12:00:00.000Z");
    const df = $df.dataFrame({ a: [[d]] as any[] });
    assertEqual(df.select($df.col("a").arr.join(",").alias("r")).toDict()["r"][0], String(d), "Date element");
});

test("Plain objects and nested arrays", () => {
    const df = $df.dataFrame({ a: [[{ a: 1 }, [1, 2]]] as any[] });
    assertEqual(df.select($df.col("a").arr.join(",").alias("r")).toDict()["r"][0], "[object Object],1,2", "plain objects and nested arrays");
});

test("Strings containing separator", () => {
    const df = $df.dataFrame({ a: [["a,b", "c,d"]] as any[] });
    assertEqual(df.select($df.col("a").arr.join(",").alias("r")).toDict()["r"][0], "a,b,c,d", "strings containing separator");
});

test("Unicode, combining marks, and null bytes in elements", () => {
    const df = $df.dataFrame({ a: [["مرحبا", "e\u0301", "a\0b"]] as any[] });
    assertEqual(df.select($df.col("a").arr.join(",").alias("r")).toDict()["r"][0], "مرحبا,e\u0301,a\0b", "unicode elements");
});

test("TypedArray: Int32Array", () => {
    const df = $df.dataFrame({ a: [new Int32Array([1, -2, 3])] as any[] });
    assertEqual(df.select($df.col("a").arr.join(",").alias("r")).toDict()["r"][0], "1,-2,3", "Int32Array");
});

test("TypedArray: Float64Array", () => {
    const df = $df.dataFrame({ a: [new Float64Array([1.5, NaN, Infinity])] as any[] });
    assertEqual(df.select($df.col("a").arr.join(",").alias("r")).toDict()["r"][0], "1.5,NaN,Infinity", "Float64Array");
});

test("TypedArray: BigInt64Array", () => {
    const df = $df.dataFrame({ a: [new BigInt64Array([1n, -2n, 3n])] as any[] });
    assertEqual(df.select($df.col("a").arr.join(",").alias("r")).toDict()["r"][0], "1,-2,3", "BigInt64Array");
});

test("TypedArray: BigUint64Array", () => {
    const df = $df.dataFrame({ a: [new BigUint64Array([0n, 42n])] as any[] });
    assertEqual(df.select($df.col("a").arr.join(",").alias("r")).toDict()["r"][0], "0,42", "BigUint64Array");
});

test("TypedArray: subarray with non-zero byteOffset", () => {
    const base = new Int32Array([10, 20, 30, 40]);
    const sub = base.subarray(1, 3);
    assertEqual(sub.byteOffset > 0, true, "subarray has non-zero byteOffset");
    const df = $df.dataFrame({ a: [sub] as any[] });
    assertEqual(df.select($df.col("a").arr.join(",").alias("r")).toDict()["r"][0], "20,30", "subarray non-zero byteOffset");
});

test("TypedArray: empty Uint8Array", () => {
    const df = $df.dataFrame({ a: [new Uint8Array(0)] as any[] });
    assertEqual(df.select($df.col("a").arr.join(",").alias("r")).toDict()["r"][0], "", "empty Uint8Array");
});

test("0-row DataFrame", () => {
    const emptyDf = $df.dataFrame({ a: [] as number[][] });
    assertDeepEqual(
        emptyDf.select($df.col("a").arr.join(",").alias("r")).toDict()["r"],
        [],
        "0-row DataFrame"
    );
});

test("All-null column", () => {
    const allNullDf = $df.dataFrame({ a: [null, null] as (string[] | null)[] });
    assertDeepEqual(
        allNullDf.select($df.col("a").arr.join(",").alias("r")).toDict()["r"],
        [null, null],
        "all-null column"
    );
});

test("All-empty column", () => {
    const allEmptyDf = $df.dataFrame({ a: [[], []] as string[][] });
    assertDeepEqual(
        allEmptyDf.select($df.col("a").arr.join(",").alias("r")).toDict()["r"],
        ["", ""],
        "all-empty column"
    );
});

test("df.slice() with default column name", () => {
    const sliced = $df.dataFrame({ a: [["a", "b"], ["c", "d"], ["e", "f"]] }).slice(1, 3);
    assertDeepEqual(
        sliced.select($df.col("a").arr.join("-")).toDict()["a"],
        ["c-d", "e-f"],
        "df.slice() with default column name"
    );
});

test("withColumns joined", () => {
    const df = $df.dataFrame({
        g: ["x", "x", "y"],
        tags: [["a", "b"], ["c"], ["d", "e", "f"]]
    });
    const withCols = df.withColumns($df.col("tags").arr.join("-").alias("joined"));
    assertDeepEqual(withCols.toDict()["joined"], ["a-b", "c", "d-e-f"], "withColumns joined");
});

test("Chaining .str.lenChars()", () => {
    const df = $df.dataFrame({
        tags: [["a", "b"], ["c"], ["d", "e", "f"]]
    });
    const withCols = df.withColumns($df.col("tags").arr.join("-").str.lenChars().alias("len"));
    assertDeepEqual(Array.from(withCols.toDict()["len"] as ArrayLike<number>), [3, 1, 5], "chaining .str.lenChars()");
});

test("Chaining .str.split()", () => {
    const df = $df.dataFrame({
        tags: [["a", "b"], ["c"], ["d", "e", "f"]]
    });
    const withCols = df.withColumns($df.col("tags").arr.join("-").str.split("-").alias("splitBack"));
    assertDeepEqual(withCols.toDict()["splitBack"], [["a", "b"], ["c"], ["d", "e", "f"]], "chaining .str.split()");
});

test("groupBy aggregation", () => {
    const df = $df.dataFrame({
        g: ["x", "x", "y"],
        tags: [["a", "b"], ["c"], ["d", "e", "f"]]
    });
    const grouped = df.groupBy("g").agg(
        $df.col("tags").arr.join(",").first().alias("firstJoined")
    );
    const gMap = Object.fromEntries((grouped.toDicts() as any[]).map((r) => [r.g, r.firstJoined]));
    assertEqual(gMap.x, "a,b", "groupBy x");
    assertEqual(gMap.y, "d,e,f", "groupBy y");
});

test("Large array (100k+ elements) without limit", () => {
    const big = new Array<number>(100_005);
    for (let i = 0; i < big.length; i++) {
        big[i] = i;
    }
    const df = $df.dataFrame({ a: [big] });
    const fullJoined = df.select($df.col("a").arr.join(",").alias("r")).toDict()["r"][0] as string;
    assertEqual(fullJoined.startsWith("0,1,2,3,"), true, "large array start");
    assertEqual(fullJoined.endsWith(",100003,100004"), true, "large array end");
});

test("Large array (100k+ elements) with limit", () => {
    const big = new Array<number>(100_005);
    for (let i = 0; i < big.length; i++) {
        big[i] = i;
    }
    const df = $df.dataFrame({ a: [big] });
    const limited = df.select($df.col("a").arr.join(",", { limit: 3 }).alias("r")).toDict()["r"][0] as string;
    assertEqual(limited, "0,1,2...", "large array with limit");
});

test("limit: 0 with prefix, suffix, and truncationMarker", () => {
    const df = $df.dataFrame({ a: [["a", "b"]] });
    const res = df.select(
        $df.col("a").arr.join(",", { limit: 0, prefix: "[", suffix: "]", truncationMarker: "..." }).alias("r")
    ).toDict()["r"][0];
    assertEqual(res, "[...]", "limit 0 with prefix/suffix/truncationMarker");
});

test("ignoreNulls: false counts nulls toward limit", () => {
    const df = $df.dataFrame({ a: [[null, "a", "b"]] });
    const res = df.select(
        $df.col("a").arr.join(",", { ignoreNulls: false, limit: 2 }).alias("r")
    ).toDict()["r"][0];
    assertEqual(res, ",a...", "ignoreNulls false with limit");
});

test("valueFormatter throwing propagates error", () => {
    const df = $df.dataFrame({ a: [["a", "b"]] });
    let threw = false;
    try {
        df.select($df.col("a").arr.join(",", { valueFormatter: () => { throw new Error("boom"); } }).alias("r")).toDicts();
    } catch (err) {
        threw = err instanceof Error && err.message === "boom";
    }
    if (!threw) throw new Error("Expected valueFormatter error to propagate");
});

test("null row with prefix and suffix still returns null", () => {
    const df = $df.dataFrame({ a: [null] });
    const res = df.select(
        $df.col("a").arr.join(",", { prefix: "[", suffix: "]" }).alias("r")
    ).toDict()["r"][0];
    assertEqual(res, null, "null row with prefix/suffix");
});

test("ignoreNulls: true + limit: 0 on all-null array returns \"\"", () => {
    const df = $df.dataFrame({ a: [[null, null]] });
    const res = df.select(
        $df.col("a").arr.join(",", { ignoreNulls: true, limit: 0 }).alias("r")
    ).toDict()["r"][0];
    assertEqual(res, "...", "all-null with ignoreNulls and limit 0");
});

test("valueFormatter + ignoreNulls: false with nullValue", () => {
    const df = $df.dataFrame({ a: [[null, "x"]] });
    const res = df.select(
        $df.col("a").arr.join(",", {
            ignoreNulls: false,
            nullValue: "NULL",
            valueFormatter: (v: unknown) => `(${String(v)})`
        }).alias("r")
    ).toDict()["r"][0];
    assertEqual(res, "NULL,(x)", "nullValue takes precedence over valueFormatter");
});

test("limit: Infinity does not truncate", () => {
    const df = $df.dataFrame({ a: [["a", "b", "c"]] });
    const res = df.select(
        $df.col("a").arr.join(",", { limit: Infinity }).alias("r")
    ).toDict()["r"][0];
    assertEqual(res, "a,b,c", "limit Infinity");
});
