import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/rowNumber.test.ts...");

/** 1. Basic 1-indexed behavior on full DataFrame */
test("1. Basic 1-indexed behavior on full DataFrame", () => {
    const df = $df.dataFrame([{ val: "a" }, { val: "b" }, { val: "c" }]);
    const res = df.withColumns([$df.col("val").rowNumber().alias("rn")]).toDicts() as any[];
    assertDeepEqual(
        res.map((r) => Number(r.rn)),
        [1, 2, 3],
        "rowNumber basic 1-indexed sequence",
    );
});

/** 2. Default output name is row_number without alias() */
test("2. Default output name is row_number without alias()", () => {
    const df = $df.dataFrame({ val: [10, 20] });
    const res = df.select([$df.col("val").rowNumber()]).toDicts() as any[];
    assertEqual(Number(res[0].row_number), 1, "default output name row_number[0]");
    assertEqual(Number(res[1].row_number), 2, "default output name row_number[1]");
});

/** 3. Partitioned window with .over("group") */
test("3. Partitioned window with .over(\"group\")", () => {
    const df = $df.dataFrame({
        group: ["A", "A", "B", "B", "B"],
        val: [10, 20, 30, 40, 50],
    });
    const res = df.withColumns([$df.col("val").rowNumber().over("group").alias("rn")]).toDicts() as any[];
    assertDeepEqual(
        res.map((r) => Number(r.rn)),
        [1, 2, 1, 2, 3],
        "rowNumber partitioned by group",
    );
});

/** 4. Partitioned window with unsorted interleaved groups */
test("4. Partitioned window with unsorted interleaved groups", () => {
    const df = $df.dataFrame({
        group: ["A", "B", "A", "B", "A"],
        val: [1, 2, 3, 4, 5],
    });
    const res = df.withColumns([$df.col("val").rowNumber().over("group").alias("rn")]).toDicts() as any[];
    assertDeepEqual(
        res.map((r) => Number(r.rn)),
        [1, 1, 2, 2, 3],
        "rowNumber interleaved partitions",
    );
});

/** 5. Single-row partitions always get 1 */
test("5. Single-row partitions always get 1", () => {
    const df = $df.dataFrame({
        group: ["X", "Y", "Z"],
        val: [100, 200, 300],
    });
    const res = df.withColumns([$df.col("val").rowNumber().over("group").alias("rn")]).toDicts() as any[];
    assertDeepEqual(
        res.map((r) => Number(r.rn)),
        [1, 1, 1],
        "rowNumber single-row partitions",
    );
});

/** 6. Partition containing null group keys */
test("6. Partition containing null group keys", () => {
    const df = $df.dataFrame({
        group: [null, "A", null, "A"],
        val: [1, 2, 3, 4],
    });
    const res = df.withColumns([$df.col("val").rowNumber().over("group").alias("rn")]).toDicts() as any[];
    assertDeepEqual(
        res.map((r) => Number(r.rn)),
        [1, 1, 2, 2],
        "rowNumber with null group keys",
    );
});

/** 7. Column with null values still receives sequential row numbers */
test("7. Column with null values still receives sequential row numbers", () => {
    const df = $df.dataFrame({ val: [null, "x", null] });
    const res = df.withColumns([$df.col("val").rowNumber().alias("rn")]).toDicts() as any[];
    assertDeepEqual(
        res.map((r) => Number(r.rn)),
        [1, 2, 3],
        "rowNumber counts null value rows",
    );
});

/** 8. Empty DataFrame returns 0 rows */
test("8. Empty DataFrame returns 0 rows", () => {
    const df = $df.dataFrame([{ val: 1 }]).filter($df.col("val").eq(999));
    const res = df.select([$df.col("val").rowNumber().alias("rn")]).toDicts();
    assertEqual(res.length, 0, "rowNumber empty DataFrame length");
});

/** 9. Single-row DataFrame returns 1 */
test("9. Single-row DataFrame returns 1", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select([$df.col("val").rowNumber().alias("rn")]).toDicts() as any[];
    assertEqual(res.length, 1, "single-row DataFrame length");
    assertEqual(Number(res[0].rn), 1, "single-row DataFrame rowNumber");
});

/** 10. Chained after df.sort({ by }) */
test("10. Chained after df.sort({ by })", () => {
    const df = $df.dataFrame({ id: [30, 10, 20], val: ["c", "a", "b"] });
    const res = df
        .sort({ by: "id" })
        .withColumns([$df.col("val").rowNumber().alias("rn")])
        .toDicts() as any[];
    assertDeepEqual(
        res.map((r) => r.val),
        ["a", "b", "c"],
        "sorted order preserved",
    );
    assertDeepEqual(
        res.map((r) => Number(r.rn)),
        [1, 2, 3],
        "rowNumber after sort",
    );
});

/** 11. Works inside df.select() */
test("11. Works inside df.select()", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.select([$df.col("val"), $df.col("val").rowNumber().alias("rn")]).toDicts() as any[];
    assertEqual(res.length, 3, "select length");
    assertDeepEqual(
        res.map((r) => Number(r.rn)),
        [1, 2, 3],
        "rowNumber inside select",
    );
});

/** 12. Missing column throws */
test("12. Missing column throws", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").rowNumber().alias("rn")]);
    } catch {
        threw = true;
    }
    assert(threw, "rowNumber missing column should throw");
});

/** 13. Multi-column .over(["g1", "g2"]) partitioning */
test("13. Multi-column .over([\"g1\", \"g2\"]) partitioning", () => {
    const df = $df.dataFrame({
        g1: ["A", "A", "B", "A", "B"],
        g2: [1, 1, 1, 2, 1],
        val: [10, 20, 30, 40, 50],
    });
    const res = df
        .withColumns([$df.col("val").rowNumber().over(["g1", "g2"]).alias("rn")])
        .toDicts() as any[];
    assertDeepEqual(
        res.map((r) => Number(r.rn)),
        [1, 2, 1, 1, 2],
        "rowNumber multi-column .over()",
    );
});

/** 14. Partitioned window with null, NaN, and Infinity group keys */
test("14. Partitioned window with null, NaN, and Infinity group keys", () => {
    const df = $df.dataFrame({
        group: [NaN, Infinity, null, NaN, Infinity, null],
        val: [1, 2, 3, 4, 5, 6],
    });
    const res = df
        .withColumns([$df.col("val").rowNumber().over("group").alias("rn")])
        .toDicts() as any[];
    assertDeepEqual(
        res.map((r) => Number(r.rn)),
        [1, 1, 1, 2, 2, 2],
        "rowNumber with NaN/Infinity/null group keys",
    );
});

/** 15. TypedArray column input and source buffer immutability */
test("15. TypedArray column input and source buffer immutability", () => {
    const vals = new Float64Array([10.5, 20.5, 30.5]);
    const df = $df.dataFrame({ val: vals });
    const res = df.withColumns([$df.col("val").rowNumber().alias("rn")]).toDicts() as any[];
    assertDeepEqual(
        res.map((r) => Number(r.rn)),
        [1, 2, 3],
        "rowNumber on Float64Array",
    );
    assertDeepEqual([vals[0], vals[1], vals[2]], [10.5, 20.5, 30.5], "Float64Array source immutable");
});

/** 16. Chained with filter() and slice() */
test("16. Chained with filter() and slice()", () => {
    const df = $df.dataFrame({ val: [5, 10, 15, 20, 25, 30] });
    const res = df
        .filter($df.col("val").gt(5))
        .slice(1, 4)
        .withColumns([$df.col("val").rowNumber().alias("rn")])
        .toDicts() as any[];
    assertDeepEqual(
        res.map((r) => r.val),
        [15, 20, 25],
        "filtered and sliced values",
    );
    assertDeepEqual(
        res.map((r) => Number(r.rn)),
        [1, 2, 3],
        "rowNumber restarts at 1 after filter+slice",
    );
});

/** 17. Expr reuse across DataFrames of different sizes */
test("17. Expr reuse across DataFrames of different sizes", () => {
    const expr = $df.col("val").rowNumber().alias("rn");
    const df1 = $df.dataFrame({ val: ["only"] });
    const df4 = $df.dataFrame({ val: ["a", "b", "c", "d"] });
    const df0 = df1.filter($df.col("val").eq("nope"));
    assertDeepEqual(
        df1.select([expr]).toDicts().map((r: any) => Number(r.rn)),
        [1],
        "Expr reuse 1-row",
    );
    assertDeepEqual(
        df4.select([expr]).toDicts().map((r: any) => Number(r.rn)),
        [1, 2, 3, 4],
        "Expr reuse 4-row",
    );
    assertEqual(df0.select([expr]).toDicts().length, 0, "Expr reuse 0-row");
});

/** 18. Special column names (spaces, dots, unicode, brackets) */
test("18. Special column names (spaces, dots, unicode, brackets)", () => {
    const name = "col. [αβ] #1";
    const df = $df.dataFrame({ [name]: ["x", "y", "z"] });
    const res = df.select([$df.col(name).rowNumber().alias("rn")]).toDicts() as any[];
    assertDeepEqual(
        res.map((r) => Number(r.rn)),
        [1, 2, 3],
        "rowNumber special column name",
    );
});

/** 19. Missing column error message contains missing column name */
test("19. Missing column error message contains missing column name", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    let message = "";
    try {
        df.select([$df.col("missing_rn_col_xyz").rowNumber().alias("rn")]);
    } catch (e: any) {
        message = String(e?.message ?? e);
    }
    assert(message.includes("missing_rn_col_xyz"), `missing column error should mention name, got: ${message}`);
});

/** 20. Column containing NaN, Infinity, -Infinity, -0 */
test("20. Column containing NaN, Infinity, -Infinity, -0", () => {
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0] });
    const res = df.withColumns([$df.col("val").rowNumber().alias("rn")]).toDicts() as any[];
    assertDeepEqual(
        res.map((r) => Number(r.rn)),
        [1, 2, 3, 4],
        "rowNumber counts IEEE-754 special floats",
    );
});

/** 21. Multiple rowNumber() expressions with different .over() partitions in one call */
test("21. Multiple rowNumber() expressions with different .over() partitions in one call", () => {
    const df = $df.dataFrame({
        g1: ["A", "A", "B", "B"],
        g2: ["X", "Y", "X", "Y"],
        val: [1, 2, 3, 4],
    });
    const res = df.withColumns([
        $df.col("val").rowNumber().alias("rn_all"),
        $df.col("val").rowNumber().over("g1").alias("rn_g1"),
        $df.col("val").rowNumber().over("g2").alias("rn_g2"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map((r) => Number(r.rn_all)), [1, 2, 3, 4], "rn_all");
    assertDeepEqual(res.map((r) => Number(r.rn_g1)), [1, 2, 1, 2], "rn_g1");
    assertDeepEqual(res.map((r) => Number(r.rn_g2)), [1, 1, 2, 2], "rn_g2");
});

/** 22. Large 10,000-row dataset (unpartitioned and partitioned) */
test("22. Large 10,000-row dataset (unpartitioned and partitioned)", () => {
    const n = 10000;
    const grp = new Array<string>(n);
    const val = new Int32Array(n);
    for (let i = 0; i < n; i++) {
        grp[i] = i % 2 === 0 ? "even" : "odd";
        val[i] = i;
    }
    const df = $df.dataFrame({ grp, val });
    const res = df.withColumns([
        $df.col("val").rowNumber().alias("rn"),
        $df.col("val").rowNumber().over("grp").alias("rn_g"),
    ]).toDicts() as any[];
    assertEqual(res.length, n, "10k-row length");
    assertEqual(Number(res[0].rn), 1, "10k-row unpartitioned first");
    assertEqual(Number(res[n - 1].rn), n, "10k-row unpartitioned last");
    assertEqual(Number(res[0].rn_g), 1, "10k-row partitioned first");
    assertEqual(Number(res[n - 1].rn_g), n / 2, "10k-row partitioned last");
});
