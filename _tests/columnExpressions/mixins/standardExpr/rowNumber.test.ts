import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("Basic 1-indexed behavior on full DataFrame", () => {
    const df = $df.dataFrame([{ val: "a" }, { val: "b" }, { val: "c" }]);
    const res = df.withColumns([$df.col("val").rowNumber().alias("rn")]).toDicts() as any[];
    assertDeepEqual(
        res.map((r) => Number(r.rn)),
        [1, 2, 3],
        "rowNumber basic 1-indexed sequence",
    );
});

test("Default output name is row_number without alias()", () => {
    const df = $df.dataFrame({ val: [10, 20] });
    const res = df.select([$df.col("val").rowNumber()]).toDicts() as any[];
    assertEqual(Number(res[0].row_number), 1, "default output name row_number[0]");
    assertEqual(Number(res[1].row_number), 2, "default output name row_number[1]");
});

test("Partitioned window with .over(\"group\")", () => {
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

test("Partitioned window with unsorted interleaved groups", () => {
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

test("Single-row partitions always get 1", () => {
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

test("Partition containing null group keys", () => {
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

test("Column with null values still receives sequential row numbers", () => {
    const df = $df.dataFrame({ val: [null, "x", null] });
    const res = df.withColumns([$df.col("val").rowNumber().alias("rn")]).toDicts() as any[];
    assertDeepEqual(
        res.map((r) => Number(r.rn)),
        [1, 2, 3],
        "rowNumber counts null value rows",
    );
});

test("Empty DataFrame returns 0 rows", () => {
    const df = $df.dataFrame([{ val: 1 }]).filter($df.col("val").eq(999));
    const res = df.select([$df.col("val").rowNumber().alias("rn")]).toDicts();
    assertEqual(res.length, 0, "rowNumber empty DataFrame length");
});

test("Single-row DataFrame returns 1", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select([$df.col("val").rowNumber().alias("rn")]).toDicts() as any[];
    assertEqual(res.length, 1, "single-row DataFrame length");
    assertEqual(Number(res[0].rn), 1, "single-row DataFrame rowNumber");
});

test("Chained after df.sort({ by })", () => {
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

test("Works inside df.select()", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.select([$df.col("val"), $df.col("val").rowNumber().alias("rn")]).toDicts() as any[];
    assertEqual(res.length, 3, "select length");
    assertDeepEqual(
        res.map((r) => Number(r.rn)),
        [1, 2, 3],
        "rowNumber inside select",
    );
});

test("Missing column throws", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").rowNumber().alias("rn")]);
    } catch {
        threw = true;
    }
    assert(threw, "rowNumber missing column should throw");
});

test("Multi-column .over([\"g1\", \"g2\"]) partitioning", () => {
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

test("Partitioned window with null, NaN, and Infinity group keys", () => {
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

test("TypedArray column input and source buffer immutability", () => {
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

test("Chained with filter() and slice()", () => {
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

test("Expr reuse across DataFrames of different sizes", () => {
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

test("Special column names (spaces, dots, unicode, brackets)", () => {
    const name = "col. [αβ] #1";
    const df = $df.dataFrame({ [name]: ["x", "y", "z"] });
    const res = df.select([$df.col(name).rowNumber().alias("rn")]).toDicts() as any[];
    assertDeepEqual(
        res.map((r) => Number(r.rn)),
        [1, 2, 3],
        "rowNumber special column name",
    );
});

test("Missing column error message contains missing column name", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    let message = "";
    try {
        df.select([$df.col("missing_rn_col_xyz").rowNumber().alias("rn")]);
    } catch (e: any) {
        message = String(e?.message ?? e);
    }
    assert(message.includes("missing_rn_col_xyz"), `missing column error should mention name, got: ${message}`);
});

test("Column containing NaN, Infinity, -Infinity, -0", () => {
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0] });
    const res = df.withColumns([$df.col("val").rowNumber().alias("rn")]).toDicts() as any[];
    assertDeepEqual(
        res.map((r) => Number(r.rn)),
        [1, 2, 3, 4],
        "rowNumber counts IEEE-754 special floats",
    );
});

test("Multiple rowNumber() expressions with different .over() partitions in one call", () => {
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

test("Large 10,000-row dataset (unpartitioned and partitioned)", () => {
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
