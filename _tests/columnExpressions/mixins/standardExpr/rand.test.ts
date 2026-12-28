import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/rand.test.ts...");

/** 1. Unseeded generates numbers within [0, 1) */
test("1. Unseeded generates numbers within [0, 1)", () => {
    const df = $df.dataFrame({ val: [1, 2, 3, 4, 5] });
    const res = df.select($df.col("val").rand().alias("r")).toDicts() as any[];
    for (const row of res) {
        assert(row.r >= 0 && row.r < 1, `out of bounds ${row.r}`);
    }
});

/** 2. Seeded produces deterministic identical output across runs */
test("2. Seeded produces deterministic identical output across runs", () => {
    const df = $df.dataFrame({ val: [1, 2, 3, 4, 5] });
    const res1 = df.select($df.col("val").rand(12345).alias("r")).toDicts() as any[];
    const res2 = df.select($df.col("val").rand(12345).alias("r")).toDicts() as any[];
    assertDeepEqual(res1, res2, "seeded rand should be deterministic");
});

/** 3. Different seeds produce different sequences */
test("3. Different seeds produce different sequences", () => {
    const df = $df.dataFrame({ val: [1, 2, 3, 4, 5] });
    const res1 = df.select($df.col("val").rand(1).alias("r")).toDicts() as any[];
    const res2 = df.select($df.col("val").rand(2).alias("r")).toDicts() as any[];
    assert(res1.some((row, i) => row.r !== res2[i].r), "different seeds should differ");
});

/** 4. Custom range [min, max] floating point */
test("4. Custom range [min, max] floating point", () => {
    const df = $df.dataFrame({ val: new Array(20).fill(0) });
    const res = df.select($df.col("val").rand(42, { min: 10, max: 20 }).alias("r")).toDicts() as any[];
    for (const row of res) {
        assert(row.r >= 10 && row.r <= 20, `${row.r} not in [10, 20]`);
    }
});

/** 5. Custom range integer mode generates integers only within [min, max] */
test("5. Custom range integer mode generates integers only within [min, max]", () => {
    const df = $df.dataFrame({ val: new Array(50).fill(0) });
    const res = df.select($df.col("val").rand(999, { min: 5, max: 15, integer: true }).alias("r")).toDicts() as any[];
    for (const row of res) {
        assert(Number.isInteger(row.r), `${row.r} is not an integer`);
        assert(row.r >= 5 && row.r <= 15, `${row.r} not in [5, 15]`);
    }
});

/** 6. Negative range [min: -100, max: -50] floating point */
test("6. Negative range [min: -100, max: -50] floating point", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.select($df.col("val").rand(7, { min: -100, max: -50 }).alias("r")).toDicts() as any[];
    for (const row of res) {
        assert(row.r >= -100 && row.r <= -50, `${row.r} not in [-100, -50]`);
    }
});

/** 7. Negative integer range [min: -10, max: -5, integer: true] */
test("7. Negative integer range [min: -10, max: -5, integer: true]", () => {
    const df = $df.dataFrame({ val: new Array(25).fill(0) });
    const res = df.select($df.col("val").rand(13, { min: -10, max: -5, integer: true }).alias("r")).toDicts() as any[];
    for (const row of res) {
        assert(Number.isInteger(row.r), `${row.r} is not an integer`);
        assert(row.r >= -10 && row.r <= -5, `${row.r} not in [-10, -5]`);
    }
});

/** 8. Zero-width range (min === max) float mode produces exact constant */
test("8. Zero-width range (min === max) float mode produces exact constant", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.select($df.col("val").rand(42, { min: 77, max: 77 }).alias("r")).toDicts() as any[];
    for (const row of res) {
        assertEqual(row.r, 77, "zero-width float range");
    }
});

/** 9. Zero-width range (min === max) integer mode produces exact constant */
test("9. Zero-width range (min === max) integer mode produces exact constant", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.select($df.col("val").rand(42, { min: 77, max: 77, integer: true }).alias("r")).toDicts() as any[];
    for (const row of res) {
        assertEqual(row.r, 77, "zero-width integer range");
    }
});

/** 10. Empty options object defaults to [0, 1) float */
test("10. Empty options object defaults to [0, 1) float", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    const res = df.select($df.col("val").rand(42, {}).alias("r")).toDicts() as any[];
    for (const row of res) {
        assert(row.r >= 0 && row.r < 1, `${row.r} not in [0, 1)`);
    }
});

/** 11. Seed 0 is treated as seeded and deterministic */
test("11. Seed 0 is treated as seeded and deterministic", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res1 = df.select($df.col("val").rand(0).alias("r")).toDicts() as any[];
    const res2 = df.select($df.col("val").rand(0).alias("r")).toDicts() as any[];
    assertDeepEqual(res1, res2, "seed 0 should be deterministic");
});

/** 12. Empty DataFrame (0 rows) returns empty result */
test("12. Empty DataFrame (0 rows) returns empty result", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select($df.col("val").rand().alias("r")).toDicts();
    assertEqual(res.length, 0, "empty DataFrame should return 0 rows");
});

/** 13. Single-row DataFrame produces 1 value in range */
test("13. Single-row DataFrame produces 1 value in range", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select($df.col("val").rand(9, { min: 1, max: 2 }).alias("r")).toDicts() as any[];
    assertEqual(res.length, 1, "single-row length");
    assert(res[0].r >= 1 && res[0].r <= 2, `single-row value ${res[0].r} out of range`);
});

/** 14. Chaining builder operations after .rand() */
test("14. Chaining builder operations after .rand()", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.select($df.col("val").rand(42, { min: 1, max: 5, integer: true }).add(10).alias("r")).toDicts() as any[];
    for (const row of res) {
        assert(row.r >= 11 && row.r <= 15, `chained math failed ${row.r}`);
    }
});

/** 15. Null values in source column still produce generated numbers */
test("15. Null values in source column still produce generated numbers", () => {
    const df = $df.dataFrame({ val: [null, undefined, 1] });
    const res = df.select($df.col("val").rand(55).alias("r")).toDicts() as any[];
    assertEqual(res.length, 3, "length with nulls");
    for (const row of res) {
        assert(typeof row.r === "number" && row.r >= 0 && row.r < 1, `unexpected value ${row.r}`);
    }
});

/** 16. Works with withColumns and df.sort({ by }) */
test("16. Works with withColumns and df.sort({ by })", () => {
    const df = $df.dataFrame({ val: [1, 2, 3, 4] });
    const res = df
        .withColumns($df.col("val").rand(101).alias("r"))
        .sort({ by: "r" })
        .toDicts() as any[];
    for (let i = 1; i < res.length; i++) {
        assert(res[i].r >= res[i - 1].r, `sort order violated at index ${i}`);
    }
});

/** 17. Output dtype check */
test("17. Output dtype check", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const out = df.select($df.col("val").rand(42).alias("r"));
    assertEqual(out.dtypes[0].name, "Float64", "rand output dtype should be Float64");
});

/** 18. Usage after slice() */
test("18. Usage after slice()", () => {
    const df = $df.dataFrame({ val: [10, 20, 30, 40] });
    const res = df.slice(1, 3).select($df.col("val").rand(77).alias("r")).toDicts() as any[];
    assertEqual(res.length, 2, "slice length");
    for (const row of res) {
        assert(row.r >= 0 && row.r < 1, `slice value out of range ${row.r}`);
    }
});

/** 19. Window evaluation with .over() */
test("19. Window evaluation with .over()", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], val: [1, 2, 3] });
    const res = df.select([$df.col("g"), $df.col("val").rand(5).over("g").alias("r")]).toDicts() as any[];
    assertEqual(res.length, 3, "over length");
    for (const row of res) {
        assert(row.r >= 0 && row.r < 1, `over value out of range ${row.r}`);
    }
});

/** 20. Usage inside filter() */
test("20. Usage inside filter()", () => {
    const df = $df.dataFrame({ val: new Array(20).fill(0) });
    const res = df.filter($df.col("val").rand(123).lt(0.5)).toDicts() as any[];
    assert(res.length >= 0 && res.length <= 20, `unexpected filter count ${res.length}`);
});

/** 21. Expression reuse across DataFrames of different sizes */
test("21. Expression reuse across DataFrames of different sizes", () => {
    const expr = $df.col("val").rand(42).alias("r");
    const df1 = $df.dataFrame({ val: [1, 2] });
    const df2 = $df.dataFrame({ val: [1, 2, 3, 4] });
    const r1 = df1.select(expr).toDicts() as any[];
    const r2 = df2.select(expr).toDicts() as any[];
    assertEqual(r1.length, 2, "reused expr df1 length");
    assertEqual(r2.length, 4, "reused expr df2 length");
    assertEqual(r1[0].r, r2[0].r, "reused seeded expr matches at index 0");
    assertEqual(r1[1].r, r2[1].r, "reused seeded expr matches at index 1");
});

/** 22. Special column name with spaces and punctuation */
test("22. Special column name with spaces and punctuation", () => {
    const df = $df.dataFrame({ "col #1 (a)": [1, 2] });
    const res = df.select($df.col("col #1 (a)").rand(8).alias("r")).toDicts() as any[];
    assertEqual(res.length, 2, "special column name length");
    assert(res[0].r >= 0 && res[0].r < 1, "special column name bound");
});

/** 23. Missing column error message contains column name */
test("23. Missing column error message contains column name", () => {
    const df = $df.dataFrame({ val: [1] });
    let message = "";
    try {
        df.select($df.col("no_such_rand_col").rand(1));
    } catch (e: any) {
        message = String(e?.message ?? e);
    }
    assert(message.includes("no_such_rand_col"), `expected missing column name in error: ${message}`);
});

/** 24. Negative and fractional seed values are deterministic */
test("24. Negative and fractional seed values are deterministic", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const neg1 = df.select($df.col("val").rand(-42).alias("r")).toDicts() as any[];
    const neg2 = df.select($df.col("val").rand(-42).alias("r")).toDicts() as any[];
    assertDeepEqual(neg1, neg2, "negative seed determinism");
    const frac1 = df.select($df.col("val").rand(3.14).alias("r")).toDicts() as any[];
    const frac2 = df.select($df.col("val").rand(3.14).alias("r")).toDicts() as any[];
    assertDeepEqual(frac1, frac2, "fractional seed determinism");
});

/** 25. 10k-row distribution bounds check */
test("25. 10k-row distribution bounds check", () => {
    const df = $df.dataFrame({ val: new Array(10000).fill(0) });
    const res = df.select($df.col("val").rand(2025).alias("r")).toDicts() as any[];
    assertEqual(res.length, 10000, "10k row count");
    let sum = 0;
    for (let i = 0; i < res.length; i++) {
        const v = res[i].r;
        assert(v >= 0 && v < 1, `10k value out of bounds at ${i}: ${v}`);
        sum += v;
    }
    const mean = sum / res.length;
    assert(mean > 0.45 && mean < 0.55, `10k mean out of expected band: ${mean}`);
});
