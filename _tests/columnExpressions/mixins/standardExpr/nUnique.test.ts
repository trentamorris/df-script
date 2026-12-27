import { $df, Object as ObjectType } from "df-script";
import { assert, assertEqual, assertDeepEqual } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/nUnique.test.ts...");

// 1. Basic integer array with duplicates
{
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 10 }, { val: 30 }]);
    const res = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 3, "basic nUnique");
}

// 2. Empty DataFrame returns null (via _deriveAgg)
{
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, null, "empty DataFrame returns null");
}

// 3. Single row returns 1
{
    const df = $df.dataFrame({ val: [42] });
    const res = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 1, "single row should return 1");
}

// 4. All identical values return 1
{
    const df = $df.dataFrame({ val: [7, 7, 7, 7, 7] });
    const res = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 1, "all identical values should return 1");
}

// 5. All unique values return n
{
    const df = $df.dataFrame({ val: [1, 2, 3, 4, 5] });
    const res = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 5, "all unique values should return n");
}

// 6. All-null column (includeNulls defaults to true -> 1)
{
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 1, "all-null with default includeNulls=true");
}

// 7. All-null column with includeNulls: false -> 0
{
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").nUnique({ includeNulls: false }).alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 0, "all-null with includeNulls=false");
}

// 8. All-undefined column (includeNulls defaults to true -> 1)
{
    const df = $df.dataFrame({ val: [undefined, undefined] });
    const res = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 1, "all-undefined with default includeNulls=true");
}

// 9. Mixed null and undefined with default includeNulls=true (DataFrame normalizes undefined to null -> 1)
{
    const df = $df.dataFrame({ val: [null, undefined, null, undefined] });
    const res = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 1, "mixed null and undefined normalized to null -> 1");
}

// 10. Mixed values with null and undefined, includeNulls: false
{
    const df = $df.dataFrame({ val: [1, null, 2, undefined, 1] });
    const res = df.select([$df.col("val").nUnique({ includeNulls: false }).alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 2, "includeNulls=false excludes both null and undefined");
}

// 11. NaN deduplication ([NaN, NaN] -> 1)
{
    const df = $df.dataFrame({ val: [NaN, NaN, NaN] });
    const res = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 1, "NaN should be deduplicated via SameValueZero");
}

// 12. NaN mixed with numbers
{
    const df = $df.dataFrame({ val: [1, NaN, 2, NaN, 1] });
    const res = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 3, "NaN mixed with numbers");
}

// 13. -0 and +0 are treated as equal (SameValueZero)
{
    const df = $df.dataFrame({ val: [-0, +0, 0] });
    const res = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 1, "-0 and +0 deduplicated to 1");
}

// 14. +Infinity and -Infinity are distinct
{
    const df = $df.dataFrame({ val: [Infinity, -Infinity, Infinity, 0] });
    const res = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 3, "Infinity and -Infinity are distinct");
}

// 15. Empty string vs non-empty string
{
    const df = $df.dataFrame({ val: ["", "", "a", " "] });
    const res = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 3, "empty, space, and non-empty strings");
}

// 16. String case sensitivity
{
    const df = $df.dataFrame({ val: ["a", "A", "b", "B", "a"] });
    const res = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 4, "strings are case-sensitive");
}

// 17. Unicode strings
{
    const df = $df.dataFrame({ val: ["café", "cafe\u0301", "🚀", "🚀", "日本語"] });
    const res = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 4, "unicode strings (NFC vs NFD distinct, duplicate emoji deduplicated)");
}

// 18. Prototype-polluting string keys ("__proto__", "constructor", "toString")
{
    const df = $df.dataFrame({ val: ["__proto__", "constructor", "toString", "__proto__", "hasOwnProperty"] });
    const res = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 4, "prototype property names handled safely");
}

// 19. Booleans
{
    const df = $df.dataFrame({ val: [true, false, true, false] });
    const res = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 2, "booleans");
}

// 20. Dates: same timestamp, different instances (default Map uses reference equality)
{
    const d1 = new Date("2024-01-01T00:00:00.000Z");
    const d2 = new Date("2024-01-01T00:00:00.000Z");
    const df = $df.dataFrame({ val: [d1, d2, d1] });
    const res = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 2, "Date instances compared by reference by default");
}

// 21. Dates: strict mode deduplicates by canonical string
{
    const d1 = new Date("2024-01-01T00:00:00.000Z");
    const d2 = new Date("2024-01-01T00:00:00.000Z");
    const df = $df.dataFrame({ val: [d1, d2, d1] });
    const res = df.select([$df.col("val").nUnique({ strict: true }).alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 1, "Date instances deduplicated in strict mode");
}

// 22. Invalid Date instances
{
    const d1 = new Date(NaN);
    const d2 = new Date(NaN);
    const df = $df.dataFrame({ val: [d1, d2, d1] });
    const res = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 2, "Invalid Date instances compared by reference");
}

// 23. BigInt values
{
    const df = $df.dataFrame({ val: [1n, 2n, 1n, 9007199254740993n, 9007199254740993n] });
    const res = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 3, "BigInt values");
}

// 24. TypedArray input is not mutated
{
    const raw = new Int32Array([3, 1, 2, 1, 3]);
    const snapshot = Array.from(raw);
    const df = $df.dataFrame({ val: raw });
    const res = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 3, "TypedArray nUnique");
    assertDeepEqual(Array.from(raw), snapshot, "TypedArray should remain unmutated");
}

// 25. groupBy().agg() on empty DataFrame
{
    const df = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const res = df.groupBy("g").agg([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res.length, 0, "groupBy on empty DataFrame returns empty result");
}

// 26. groupBy().agg() with all-null group
{
    const df = $df.dataFrame({ g: ["a", "a", "b"], val: [null, null, 1] });
    const res = df.groupBy("g").agg([$df.col("val").nUnique().alias("nu")]).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(res, [{ g: "a", nu: 1 }, { g: "b", nu: 1 }], "groupBy with all-null group");
}

// 27. groupBy().agg() with mixed groups
{
    const df = $df.dataFrame({
        g: ["x", "y", "x", "x", "y"],
        val: [1, 10, 2, 1, 10]
    });
    const res = df.groupBy("g").agg([$df.col("val").nUnique().alias("nu")]).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(res, [{ g: "x", nu: 2 }, { g: "y", nu: 1 }], "groupBy mixed groups");
}

// 28. groupBy().agg() with __proto__ group key
{
    const df = $df.dataFrame({
        g: ["__proto__", "__proto__", "constructor"],
        val: [1, 2, 1]
    });
    const res = df.groupBy("g").agg([$df.col("val").nUnique().alias("nu")]).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res.length, 2, "groupBy with __proto__ and constructor keys");
    const protoRow = res.find((r) => r.g === "__proto__");
    const ctorRow = res.find((r) => r.g === "constructor");
    assertEqual(protoRow.nu, 2, "__proto__ group nUnique");
    assertEqual(ctorRow.nu, 1, "constructor group nUnique");
}

// 29. .over() window with interleaved groups
{
    const df = $df.dataFrame({
        id: [1, 2, 3, 4, 5],
        g: ["a", "b", "a", "b", "a"],
        val: [10, 20, 10, 30, 40]
    });
    const res = df.withColumns($df.col("val").nUnique().over("g").alias("nu")).sort({ by: "id" }).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.nu), [2, 2, 2, 2, 2], "over() interleaved groups");
}

// 30. .over() window with null group key
{
    const df = $df.dataFrame({
        id: [1, 2, 3],
        g: [null, "a", null],
        val: [10, 20, 30]
    });
    const res = df.withColumns($df.col("val").nUnique().over("g").alias("nu")).sort({ by: "id" }).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.nu), [2, 1, 2], "over() with null group key");
}

// 31. .over() window with multi-column partition
{
    const df = $df.dataFrame({
        id: [1, 2, 3, 4],
        g1: ["a", "a", "a", "b"],
        g2: [1, 1, 2, 1],
        val: [10, 20, 10, 10]
    });
    const res = df.withColumns($df.col("val").nUnique().over(["g1", "g2"]).alias("nu")).sort({ by: "id" }).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.nu), [2, 2, 1, 1], "over() multi-column partition");
}

// 32. Predicate pushdown / filter before nUnique
{
    const df = $df.dataFrame({ val: [1, 2, 2, 3, 4, 4] });
    const res = df.filter($df.col("val").gt(1)).select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 3, "filter before nUnique");
}

// 33. Expression reuse across DataFrames of different sizes
{
    const expr = $df.col("val").nUnique().alias("nu");
    const dfSmall = $df.dataFrame({ val: [1, 1] });
    const dfLarge = $df.dataFrame({ val: [1, 2, 3, 4] });
    const resSmall = dfSmall.select([expr]).toDicts() as any[];
    const resLarge = dfLarge.select([expr]).toDicts() as any[];
    assertEqual(resSmall[0].nu, 1, "reused expr on small df");
    assertEqual(resLarge[0].nu, 4, "reused expr on large df");
}

// 34. Idempotency (calling twice yields identical result)
{
    const df = $df.dataFrame({ val: [5, 6, 5, 7] });
    const r1 = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    const r2 = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(r1[0].nu, r2[0].nu, "idempotent result");
}

// 35. Unaliased expression keeps source column name
{
    const df = $df.dataFrame({ val: [1, 2, 1] });
    const res = df.select([$df.col("val").nUnique()]).toDicts() as any[];
    assertEqual(res[0].val, 2, "unaliased nUnique keeps column name");
}

// 36. Computed input expression
{
    const df = $df.dataFrame({ val: [1, 2, 3, 4] });
    const res = df.select([$df.col("val").mod(2).nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 2, "computed input (val % 2) has 2 unique values");
}

// 37. Special column names
{
    const colName = "col with spaces & symbols!";
    const df = $df.dataFrame({ [colName]: [1, 2, 2, 3] });
    const res = df.select([$df.col(colName).nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 3, "special column name");
}

// 38. Missing column throws an error
{
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let threw = false;
    try {
        df.select([$df.col("does_not_exist").nUnique()]);
    } catch {
        threw = true;
    }
    assert(threw, "missing column should throw");
}

// 39. Large 10k-row dataset
{
    const vals = new Array<number>(10000);
    for (let i = 0; i < 10000; i++) {
        vals[i] = i % 250;
    }
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    assertEqual(res[0].nu, 250, "10k-row dataset with 250 unique values");
}

// 40. keySelector option with strict: false
{
    const df = $df.dataFrame({
        val: [{ id: 1, name: "a" }, { id: 1, name: "b" }, { id: 2, name: "c" }]
    });
    const res = df.select([
        $df.col("val").nUnique({ keySelector: (v: any) => v.id, strict: false }).alias("nu")
    ]).toDicts() as any[];
    assertEqual(res[0].nu, 2, "keySelector with strict: false deduplicates by extracted key");
}

// 41. keySelector option with strict: true
{
    const df = $df.dataFrame({
        val: [
            { meta: { tag: "x" } },
            { meta: { tag: "x" } },
            { meta: { tag: "y" } }
        ]
    });
    const res = df.select([
        $df.col("val").nUnique({ keySelector: (v: any) => v.meta, strict: true }).alias("nu")
    ]).toDicts() as any[];
    assertEqual(res[0].nu, 2, "keySelector with strict: true deduplicates structurally");
}

// 42. strict: true combined with includeNulls: false
{
    const df = $df.dataFrame({
        val: [{ a: 1 }, null, { a: 1 }, undefined, { a: 2 }]
    });
    const res = df.select([
        $df.col("val").nUnique({ strict: true, includeNulls: false }).alias("nu")
    ]).toDicts() as any[];
    assertEqual(res[0].nu, 2, "strict: true + includeNulls: false excludes null/undefined and deduplicates objects");
}

// 43. strict: true with nested objects, arrays, Maps, and Sets
{
    const df = $df.dataFrame({
        val: [
            { a: [1, { b: 2 }] },
            { a: [1, { b: 2 }] },
            new Map([["k", 1]]),
            new Map([["k", 1]]),
            new Set([1, 2]),
            new Set([1, 2]),
            new Set([1, 3])
        ]
    });
    const res = df.select([
        $df.col("val").nUnique({ strict: true }).alias("nu")
    ]).toDicts() as any[];
    assertEqual(res[0].nu, 4, "strict: true deduplicates nested objects/arrays/Maps/Sets structurally");
}

// 44. Mixed-type collision ([1, "1", true, null, "null"])
{
    const df = $df.dataFrame({ val: [1, "1", true, null, "null"] }, { val: ObjectType });
    const resDefault = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    const resStrict = df.select([$df.col("val").nUnique({ strict: true }).alias("nu")]).toDicts() as any[];
    assertEqual(resDefault[0].nu, 5, "mixed types do not collide in default mode");
    assertEqual(resStrict[0].nu, 5, "mixed types do not collide in strict mode");
}

// 45. includeNulls: false inside groupBy().agg()
{
    const df = $df.dataFrame({
        g: ["a", "a", "a", "b", "b"],
        val: [1, null, 1, null, undefined]
    });
    const res = df.groupBy("g").agg([
        $df.col("val").nUnique({ includeNulls: false }).alias("nu")
    ]).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(res, [{ g: "a", nu: 1 }, { g: "b", nu: 0 }], "groupBy with includeNulls: false");
}

// 46. includeNulls: false inside .over()
{
    const df = $df.dataFrame({
        id: [1, 2, 3, 4, 5],
        g: ["a", "a", "a", "b", "b"],
        val: [10, null, 20, null, undefined]
    });
    const res = df.withColumns(
        $df.col("val").nUnique({ includeNulls: false }).over("g").alias("nu")
    ).sort({ by: "id" }).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.nu), [2, 2, 2, 0, 0], "over() with includeNulls: false");
}
