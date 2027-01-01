import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, test } from "../../../testHelper";


test("join string arrays with custom delimiter", () => {
    const df = $df.dataFrame({ tags: [["a", "b", "c"], ["x", "y"]] });
    const res = df.select([$df.col("tags").str.join("-").alias("out")]).toDicts() as any[];
    assertEqual(res[0].out, "a-b-c", "custom delimiter row 0");
    assertEqual(res[1].out, "x-y", "custom delimiter row 1");
});

test("join string arrays with default delimiter (omitted)", () => {
    const df = $df.dataFrame({ tags: [["a", "b", "c"]] });
    const res = df.select([$df.col("tags").str.join().alias("out")]).toDicts() as any[];
    assertEqual(res[0].out, "abc", "default delimiter should be empty string");
});

test("join string arrays with explicit empty string delimiter", () => {
    const df = $df.dataFrame({ tags: [["a", "b", "c"]] });
    const res = df.select([$df.col("tags").str.join("").alias("out")]).toDicts() as any[];
    assertEqual(res[0].out, "abc", "explicit empty delimiter");
});

test("join empty array returns empty string", () => {
    const df = $df.dataFrame({ tags: [[]] });
    const res = df.select([$df.col("tags").str.join("-").alias("out")]).toDicts() as any[];
    assertEqual(res[0].out, "", "empty array should join to empty string");
});

test("join single-element array returns element without delimiter", () => {
    const df = $df.dataFrame({ tags: [["only"]] });
    const res = df.select([$df.col("tags").str.join("-").alias("out")]).toDicts() as any[];
    assertEqual(res[0].out, "only", "single-element array should not include delimiter");
});

test("join null row returns null", () => {
    const df = $df.dataFrame({ tags: [["a", "b"], null] });
    const res = df.select([$df.col("tags").str.join("-").alias("out")]).toDicts() as any[];
    assertEqual(res[1].out, null, "null row should return null");
});

test("ignoreNulls: false default preserves null slot", () => {
    const df = $df.dataFrame({ tags: [["foo", null, "bar"]] });
    const res = df.select([$df.col("tags").str.join("-").alias("out")]).toDicts() as any[];
    assertEqual(res[0].out, "foo--bar", "default ignoreNulls: false should preserve null slot");
});

test("ignoreNulls: true skips null elements", () => {
    const df = $df.dataFrame({ tags: [["foo", null, "bar"]] });
    const res = df.select([$df.col("tags").str.join("-", { ignoreNulls: true }).alias("out")]).toDicts() as any[];
    assertEqual(res[0].out, "foo-bar", "ignoreNulls: true should skip nulls");
});

test("nullValue replaces null elements", () => {
    const df = $df.dataFrame({ tags: [["foo", null, "bar"]] });
    const res = df.select([$df.col("tags").str.join("-", { nullValue: "N/A" }).alias("out")]).toDicts() as any[];
    assertEqual(res[0].out, "foo-N/A-bar", "nullValue should replace null elements");
});

test("nullValue with ignoreNulls: true skips nulls", () => {
    const df = $df.dataFrame({ tags: [["foo", null, "bar"]] });
    const res = df.select([$df.col("tags").str.join("-", { ignoreNulls: true, nullValue: "N/A" }).alias("out")]).toDicts() as any[];
    assertEqual(res[0].out, "foo-bar", "ignoreNulls: true should skip nulls even when nullValue is set");
});

test("all-null and undefined elements with ignoreNulls: true returns empty string", () => {
    const df = $df.dataFrame({ tags: [[null, undefined, null]] });
    const res = df.select([$df.col("tags").str.join("-", { ignoreNulls: true }).alias("out")]).toDicts() as any[];
    assertEqual(res[0].out, "", "all-null/undefined with ignoreNulls: true should return empty string");
});

test("undefined inner elements treated as null", () => {
    const df = $df.dataFrame({ tags: [["a", undefined, "b"]] });
    const res = df.select([$df.col("tags").str.join("-").alias("out")]).toDicts() as any[];
    assertEqual(res[0].out, "a--b", "undefined inner element should be treated as null");
});

test("prefix and suffix non-empty", () => {
    const df = $df.dataFrame({ tags: [["a", "b", "c"]] });
    const res = df.select([$df.col("tags").str.join(",", { prefix: "[", suffix: "]" }).alias("out")]).toDicts() as any[];
    assertEqual(res[0].out, "[a,b,c]", "non-empty prefix and suffix should wrap result");
});

test("prefix and suffix empty strings", () => {
    const df = $df.dataFrame({ tags: [["a", "b"]] });
    const res = df.select([$df.col("tags").str.join(",", { prefix: "", suffix: "" }).alias("out")]).toDicts() as any[];
    assertEqual(res[0].out, "a,b", "empty prefix and suffix should leave result unchanged");
});

test("prefix and suffix on null row still returns null", () => {
    const df = $df.dataFrame({ tags: [["a"], null] });
    const res = df.select([$df.col("tags").str.join(",", { prefix: "[", suffix: "]" }).alias("out")]).toDicts() as any[];
    assertEqual(res[1].out, null, "null row with prefix/suffix should still return null");
});

test("limit less than length uses default '...' truncationMarker", () => {
    const df = $df.dataFrame({ tags: [["a", "b", "c", "d"]] });
    const res = df.select([$df.col("tags").str.join(",", { limit: 2 }).alias("out")]).toDicts() as any[];
    assertEqual(res[0].out, "a,b...", "limit < len should truncate with default '...'");
});

test("limit less than length with custom truncationMarker", () => {
    const df = $df.dataFrame({ tags: [["a", "b", "c", "d"]] });
    const res = df.select([$df.col("tags").str.join(",", { limit: 2, truncationMarker: "etc." }).alias("out")]).toDicts() as any[];
    assertEqual(res[0].out, "a,betc.", "limit < len should use custom truncationMarker");
});

test("limit greater than or equal to length does not truncate", () => {
    const df = $df.dataFrame({ tags: [["a", "b", "c"]] });
    const res = df.select([
        $df.col("tags").str.join(",", { limit: 3 }).alias("eq"),
        $df.col("tags").str.join(",", { limit: 10 }).alias("gt")
    ]).toDicts() as any[];
    assertEqual(res[0].eq, "a,b,c", "limit === len should not truncate");
    assertEqual(res[0].gt, "a,b,c", "limit > len should not truncate");
});

test("limit: 0 truncates immediately", () => {
    const df = $df.dataFrame({ tags: [["a", "b"]] });
    const res = df.select([$df.col("tags").str.join(",", { limit: 0 }).alias("out")]).toDicts() as any[];
    assertEqual(res[0].out, "...", "limit: 0 should yield truncationMarker only");
});

test("negative limit is clamped to 0", () => {
    const df = $df.dataFrame({ tags: [["a", "b"]] });
    const res = df.select([$df.col("tags").str.join(",", { limit: -5 }).alias("out")]).toDicts() as any[];
    assertEqual(res[0].out, "...", "negative limit should be clamped to 0");
});

test("limit with ignoreNulls: true counts only non-null elements", () => {
    const df = $df.dataFrame({ tags: [[null, "a", null, "b", "c"]] });
    const res = df.select([$df.col("tags").str.join(",", { ignoreNulls: true, limit: 2 }).alias("out")]).toDicts() as any[];
    assertEqual(res[0].out, "a,b...", "limit with ignoreNulls should count only kept elements");
});

test("valueFormatter receives original index when nulls are skipped", () => {
    const seenIndices: number[] = [];
    const df = $df.dataFrame({ tags: [["a", null, "b"]] });
    const res = df.select([
        $df.col("tags").str.join(",", {
            ignoreNulls: true,
            valueFormatter: (val: unknown, idx: number) => {
                seenIndices.push(idx);
                return `${idx}:${String(val)}`;
            }
        }).alias("out")
    ]).toDicts() as any[];
    assertEqual(res[0].out, "0:a,2:b", "valueFormatter should receive original index");
    assert(seenIndices.length === 2 && seenIndices[0] === 0 && seenIndices[1] === 2, "seen indices should be [0, 2]");
});

test("valueFormatter is not called for null or undefined elements", () => {
    let callCount = 0;
    const df = $df.dataFrame({ tags: [[null, undefined, "x"]] });
    const res = df.select([
        $df.col("tags").str.join(",", {
            valueFormatter: (val: unknown) => {
                callCount++;
                return String(val).toUpperCase();
            }
        }).alias("out")
    ]).toDicts() as any[];
    assertEqual(callCount, 1, "valueFormatter should not be called for null or undefined");
    assertEqual(res[0].out, ",,X", "non-null element should be formatted");
});

test("mixed and non-string elements", () => {
    const df = $df.dataFrame({ tags: [[1, true, "ok", 0, false]] });
    const res = df.select([$df.col("tags").str.join("|").alias("out")]).toDicts() as any[];
    assertEqual(res[0].out, "1|true|ok|0|false", "mixed non-string elements should be stringified");
});

test("non-array string scalar returns null", () => {
    const df = $df.dataFrame({ scalar: ["scalar_string"] });
    const res = df.select([$df.col("scalar" as any).str.join("-").alias("out")]).toDicts() as any[];
    assertEqual(res[0].out, null, "non-array string scalar should return null");
});

test("non-array number scalar returns null", () => {
    const df = $df.dataFrame({ scalar: [42] });
    const res = df.select([$df.col("scalar" as any).str.join("-").alias("out")]).toDicts() as any[];
    assertEqual(res[0].out, null, "non-array number scalar should return null");
});

test("non-array boolean scalar returns null", () => {
    const df = $df.dataFrame({ scalar: [true] });
    const res = df.select([$df.col("scalar" as any).str.join("-").alias("out")]).toDicts() as any[];
    assertEqual(res[0].out, null, "non-array boolean scalar should return null");
});

test("join TypedArray columns", () => {
    const df = $df.dataFrame({
        tags: [new Int32Array([1, 2, 3])]
    }, {
        tags: DataTypeRegistry.Array(DataTypeRegistry.Int32)
    });
    const res = df.select([$df.col("tags").str.join(",").alias("out")]).toDicts() as any[];
    assertEqual(res[0].out, "1,2,3", "TypedArray should join correctly");
});

test("join empty TypedArray returns empty string", () => {
    const df = $df.dataFrame({
        tags: [new Uint8Array([])]
    }, {
        tags: DataTypeRegistry.Array(DataTypeRegistry.UInt8)
    });
    const res = df.select([$df.col("tags").str.join(",").alias("out")]).toDicts() as any[];
    assertEqual(res[0].out, "", "empty TypedArray should return empty string");
});

test("join null TypedArray row returns null", () => {
    const df = $df.dataFrame({
        tags: [new Int32Array([1]), null]
    }, {
        tags: DataTypeRegistry.Array(DataTypeRegistry.Int32)
    });
    const res = df.select([$df.col("tags").str.join(",").alias("out")]).toDicts() as any[];
    assertEqual(res[1].out, null, "null TypedArray row should return null");
});

test("join inside .arr.eval()", () => {
    const df = $df.dataFrame({
        groups: [[["a", "b"], ["c", "d"]]]
    });
    const res = df.select([
        $df.col("groups").arr.eval($df.element().str.join("-")).alias("out")
    ]).toDicts() as any[];
    assert(Array.isArray(res[0].out), ".arr.eval() result should be an array");
    assertEqual(res[0].out[0], "a-b", ".arr.eval() first inner join");
    assertEqual(res[0].out[1], "c-d", ".arr.eval() second inner join");
});

test("df.slice(1, 3) integration", () => {
    const df = $df.dataFrame({
        tags: [["r0"], ["r1a", "r1b"], ["r2a", "r2b"], ["r3"]]
    });
    const res = df.slice(1, 3).select([$df.col("tags").str.join("-").alias("out")]).toDicts() as any[];
    assertEqual(res.length, 2, "slice(1, 3) should return 2 rows");
    assertEqual(res[0].out, "r1a-r1b", "slice row 0");
    assertEqual(res[1].out, "r2a-r2b", "slice row 1");
});

test("empty filter() returns empty result", () => {
    const df = $df.dataFrame({
        id: [1, 2],
        tags: [["a", "b"], ["c", "d"]]
    });
    const res = df.filter($df.col("id").gt(100)).select([$df.col("tags").str.join("-").alias("out")]).toDicts() as any[];
    assertEqual(res.length, 0, "empty filter() should return 0 rows");
});

test("empty df.slice(2, 2) returns empty result", () => {
    const df = $df.dataFrame({
        tags: [["a"], ["b"], ["c"]]
    });
    const res = df.slice(2, 2).select([$df.col("tags").str.join("-").alias("out")]).toDicts() as any[];
    assertEqual(res.length, 0, "empty slice(2, 2) should return 0 rows");
});

test("idempotency: evaluating join twice produces identical results", () => {
    const df = $df.dataFrame({ tags: [["a", "b"], ["c"]] });
    const expr = $df.col("tags").str.join("-");
    const res1 = df.select([expr.alias("out")]).toDicts() as any[];
    const res2 = df.select([expr.alias("out")]).toDicts() as any[];
    assertEqual(res1[0].out, res2[0].out, "idempotent row 0");
    assertEqual(res1[1].out, res2[1].out, "idempotent row 1");
});

test("large 100k element array", () => {
    const size = 100_000;
    const big = new Array<string>(size).fill("x");
    const df = $df.dataFrame({ tags: [big] });
    const res = df.select([$df.col("tags").str.join(",").alias("out")]).toDicts() as any[];
    assertEqual(res[0].out.length, size * 2 - 1, "100k array joined length should match");
});
