import { $df } from "df-script";
import { assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/reverse.test.ts...");

/** 1. reverse basic numeric behavior */
test("1. reverse basic numeric behavior", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }]);
    const res = df.select([$df.col("val").reverse().alias("r")]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [30, 20, 10], "Case 1 failed: basic numeric reverse");
});

/** 2. reverse string column */
test("2. reverse string column", () => {
    const df = $df.dataFrame([{ s: "a" }, { s: "b" }, { s: "c" }]);
    const res = df.select([$df.col("s").reverse().alias("r")]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), ["c", "b", "a"], "Case 2 failed: string column reverse");
});

/** 3. reverse preserves null positions in reversed order */
test("3. reverse preserves null positions in reversed order", () => {
    const df = $df.dataFrame([{ val: 1 }, { val: null }, { val: 3 }, { val: null }]);
    const res = df.select([$df.col("val").reverse().alias("r")]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [null, 3, null, 1], "Case 3 failed: reverse with nulls");
});

/** 4. reverse single-row DataFrame */
test("4. reverse single-row DataFrame", () => {
    const df = $df.dataFrame([{ val: 42 }]);
    const res = df.select([$df.col("val").reverse().alias("r")]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [42], "Case 4 failed: single-row reverse");
});

/** 5. reverse empty DataFrame */
test("5. reverse empty DataFrame", () => {
    const df = $df.dataFrame([{ val: 1 }]).filter($df.col("val").eq(999));
    const res = df.select([$df.col("val").reverse().alias("r")]).toDicts() as any[];
    assertEqual(res.length, 0, "Case 5 failed: empty DataFrame reverse");
});

/** 6. double reverse restores original order */
test("6. double reverse restores original order", () => {
    const df = $df.dataFrame([{ val: 5 }, { val: 15 }, { val: 25 }]);
    const res = df.select([$df.col("val").reverse().reverse().alias("r")]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [5, 15, 25], "Case 6 failed: double reverse");
});

/** 7. reverse boolean column */
test("7. reverse boolean column", () => {
    const df = $df.dataFrame([{ b: true }, { b: false }, { b: true }]);
    const res = df.select([$df.col("b").reverse().alias("r")]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [true, false, true], "Case 7 failed: boolean reverse");
});

/** 8. reverse does not mutate original column */
test("8. reverse does not mutate original column", () => {
    const df = $df.dataFrame([{ val: 1 }, { val: 2 }, { val: 3 }]);
    const res = df.withColumns([$df.col("val").reverse().alias("r")]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.val), [1, 2, 3], "Case 8 failed: original column mutated");
    assertDeepEqual(res.map((d) => d.r), [3, 2, 1], "Case 8 failed: reversed column wrong");
});

/** 9. reverse chained after sort */
test("9. reverse chained after sort", () => {
    const df = $df.dataFrame([{ val: 3 }, { val: 1 }, { val: 2 }]);
    const res = df.sort({ by: "val" }).select([$df.col("val").reverse().alias("r")]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [3, 2, 1], "Case 9 failed: reverse after sort");
});

/** 10. reverse chained with arithmetic expression */
test("10. reverse chained with arithmetic expression", () => {
    const df = $df.dataFrame([{ val: 1 }, { val: 2 }, { val: 3 }]);
    const res = df.select([$df.col("val").reverse().mul(10).alias("r")]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [30, 20, 10], "Case 10 failed: reverse chained with mul");
});

/** 11. Interleaved values and null entries with reverse() */
test("11. Interleaved values and null entries with reverse()", () => {
    const df = $df.dataFrame([
        { grp: "A", val: 1 },
        { grp: null, val: 10 },
        { grp: "B", val: 100 },
        { grp: "A", val: 2 },
        { grp: null, val: 20 },
        { grp: "B", val: 200 }
    ]);
    const res = df.withColumns([
        $df.col("val").reverse().alias("r")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [200, 20, 2, 100, 10, 1], "Case 11 failed: interleaved/null-key reverse");
});

/** 12. Multiple columns reversed independently in one select */
test("12. Multiple columns reversed independently in one select", () => {
    const df = $df.dataFrame([
        { g1: "X", g2: 1, val: 10 },
        { g1: "X", g2: 2, val: 100 },
        { g1: "Y", g2: 1, val: 20 },
        { g1: "Y", g2: 2, val: 200 }
    ]);
    const res = df.select([
        $df.col("g1").reverse().alias("rg1"),
        $df.col("val").reverse().alias("rval")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.rg1), ["Y", "Y", "X", "X"], "Case 12a failed: multi-column g1 reverse");
    assertDeepEqual(res.map((d) => d.rval), [200, 20, 100, 10], "Case 12b failed: multi-column val reverse");
});

/** 13. reverse after slice() and filter() */
test("13. reverse after slice() and filter()", () => {
    const df = $df.dataFrame([
        { val: 10 },
        { val: 20 },
        { val: 30 },
        { val: 40 },
        { val: 50 }
    ]);
    const res = df
        .filter($df.col("val").ge(20))
        .slice(0, 3)
        .select([$df.col("val").reverse().alias("r")])
        .toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [40, 30, 20], "Case 13 failed: reverse after filter and slice");
});

/** 14. NaN, ±Infinity, and -0 preservation */
test("14. NaN, ±Infinity, and -0 preservation", () => {
    const df = $df.dataFrame([
        { val: -Infinity },
        { val: -0 },
        { val: NaN },
        { val: Infinity }
    ]);
    const res = df.select([$df.col("val").reverse().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, Infinity, "Case 14a failed: Infinity position");
    assertEqual(Number.isNaN(res[1].r), true, "Case 14b failed: NaN position");
    assertEqual(Object.is(res[2].r, -0), true, "Case 14c failed: -0 sign preserved");
    assertEqual(res[3].r, -Infinity, "Case 14d failed: -Infinity position");
});

/** 15. Date, BigInt, and empty/Unicode string reversal */
test("15. Date, BigInt, and empty/Unicode string reversal", () => {
    const d1 = new Date("2020-01-01T00:00:00Z");
    const d2 = new Date("2022-01-01T00:00:00Z");
    const resDate = $df.dataFrame([{ dt: d1 }, { dt: d2 }])
        .select([$df.col("dt").reverse().alias("r")])
        .toDicts() as any[];
    assertDeepEqual(resDate.map((d) => d.r.getTime()), [d2.getTime(), d1.getTime()], "Case 15a failed: Date reverse");

    const resBig = $df.dataFrame([{ b: 1n }, { b: 2n }, { b: 3n }])
        .select([$df.col("b").reverse().alias("r")])
        .toDicts() as any[];
    assertDeepEqual(resBig.map((d) => d.r), [3n, 2n, 1n], "Case 15b failed: BigInt reverse");

    const resUni = $df.dataFrame([{ s: "" }, { s: "a" }, { s: "日本語" }])
        .select([$df.col("s").reverse().alias("r")])
        .toDicts() as any[];
    assertDeepEqual(resUni.map((d) => d.r), ["日本語", "a", ""], "Case 15c failed: empty/Unicode string reverse");
});

/** 16. TypedArray column immutability */
test("16. TypedArray column immutability", () => {
    const typed = new Float64Array([1, 2, 3, 4]);
    const snapshot = Array.from(typed);
    const res = $df.dataFrame({ val: typed })
        .select([$df.col("val").reverse().alias("r")])
        .toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [4, 3, 2, 1], "Case 16a failed: TypedArray reverse");
    assertDeepEqual(Array.from(typed), snapshot, "Case 16b failed: TypedArray mutated");
});

/** 17. Reusing the same reverse Expr across DataFrames of different sizes */
test("17. Reusing the same reverse Expr across DataFrames of different sizes", () => {
    const revExpr = $df.col("val").reverse().alias("r");
    const dfSmall = $df.dataFrame([{ val: 1 }, { val: 2 }]);
    const dfLarge = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }, { val: 40 }]);
    assertDeepEqual(
        (dfSmall.select([revExpr]).toDicts() as any[]).map((d) => d.r),
        [2, 1],
        "Case 17a failed: reused reverse expr on small df"
    );
    assertDeepEqual(
        (dfLarge.select([revExpr]).toDicts() as any[]).map((d) => d.r),
        [40, 30, 20, 10],
        "Case 17b failed: reused reverse expr on larger df"
    );
});

/** 18. Special column names and missing column error */
test("18. Special column names and missing column error", () => {
    const colName = "user.score (日本語)";
    const dfSpecial = $df.dataFrame([{ [colName]: 1 }, { [colName]: 2 }, { [colName]: 3 }]);
    const res = dfSpecial.select([$df.col(colName).reverse().alias("r")]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [3, 2, 1], "Case 18a failed: special column name reverse");

    let threw = false;
    try {
        dfSpecial.select([$df.col("does_not_exist").reverse().alias("r")]);
    } catch (err: any) {
        threw = err instanceof Error && /does_not_exist/i.test(err.message);
    }
    assertEqual(threw, true, "Case 18b failed: missing column should throw mentioning column name");
});

/** 19. Large 10,000-row dataset reversal and double-reverse idempotency */
test("19. Large 10,000-row dataset reversal and double-reverse idempotency", () => {
    const n = 10000;
    const vals = new Array<number>(n);
    for (let i = 0; i < n; i++) vals[i] = i;
    const dfBig = $df.dataFrame({ val: vals });
    const res = dfBig.select([
        $df.col("val").reverse().alias("r"),
        $df.col("val").reverse().reverse().alias("rr")
    ]).toDicts() as any[];
    assertEqual(res.length, n, "Case 19a failed: row count mismatch");
    assertEqual(res[0].r, n - 1, "Case 19b failed: 10k reverse first element");
    assertEqual(res[n - 1].r, 0, "Case 19c failed: 10k reverse last element");
    assertEqual(res[0].rr, 0, "Case 19d failed: 10k double reverse first element");
    assertEqual(res[n - 1].rr, n - 1, "Case 19e failed: 10k double reverse last element");
});

console.log("All reverse tests passed!");
