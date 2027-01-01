import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


const df = $df.dataFrame([
    { a: 10 },
    { a: 20 },
    { a: 30 }
]);

test("Shift positive (down by 1)", () => {
    const resDown = df.select([$df.col("a").shift(1).alias("s")]).toDicts() as any[];
    assertDeepEqual(resDown.map(r => r.s), [null, 10, 20], "shift(1) down");
});

test("Shift default argument (defaults to 1)", () => {
    const resDefault = df.select([$df.col("a").shift().alias("s")]).toDicts() as any[];
    assertDeepEqual(resDefault.map(r => r.s), [null, 10, 20], "shift() defaults to 1");
});

test("Shift negative (up by 1)", () => {
    const resUp = df.select([$df.col("a").shift(-1).alias("s")]).toDicts() as any[];
    assertDeepEqual(resUp.map(r => r.s), [20, 30, null], "shift(-1) up");
});

test("Shift with window partition (.over)", () => {
    const dfGrouped = $df.dataFrame([
        { group: "A", val: 1 },
        { group: "A", val: 2 },
        { group: "B", val: 3 },
        { group: "B", val: 4 }
    ]);

    const resOver = dfGrouped.withColumns(
        $df.col("val").shift(1).over("group").alias("shifted")
    ).toDicts() as any[];

    assertDeepEqual(resOver.map(r => r.shifted), [null, 1, null, 3], "shift(1).over('group')");
});

test("Shift negative with window partition (.over) and fillValue", () => {
    const dfGrouped = $df.dataFrame([
        { group: "A", val: 1 },
        { group: "A", val: 2 },
        { group: "B", val: 3 }
    ]);

    const resOver = dfGrouped.withColumns(
        $df.col("val").shift(-1, { fillValue: -99 }).over("group").alias("shifted")
    ).toDicts() as any[];

    assertDeepEqual(resOver.map(r => r.shifted), [2, -99, -99], "shift(-1).over('group') with fillValue");
});

test("Shift with custom fillValue (numbers, strings, booleans, 0, false, \"\", undefined)", () => {
    assertDeepEqual(
        df.select([$df.col("a").shift(1, { fillValue: -1 }).alias("s")]).toDicts().map((r: any) => r.s),
        [-1, 10, 20],
        "shift with numeric fillValue"
    );
    assertDeepEqual(
        df.select([$df.col("a").shift(1, { fillValue: 0 }).alias("s")]).toDicts().map((r: any) => r.s),
        [0, 10, 20],
        "shift with fillValue 0"
    );
    assertDeepEqual(
        $df.dataFrame({ a: [true, true, false] }).select([$df.col("a").shift(1, { fillValue: false }).alias("s")]).toDicts().map((r: any) => r.s),
        [false, true, true],
        "shift with fillValue false on boolean column"
    );
    assertDeepEqual(
        $df.dataFrame({ a: ["x", "y", "z"] }).select([$df.col("a").shift(1, { fillValue: "" }).alias("s")]).toDicts().map((r: any) => r.s),
        ["", "x", "y"],
        "shift with fillValue empty string on string column"
    );
    assertDeepEqual(
        df.select([$df.col("a").shift(1, { fillValue: undefined }).alias("s")]).toDicts().map((r: any) => r.s),
        [null, 10, 20],
        "shift with fillValue undefined falls back to null"
    );
});

test("Shift 0 and -0 (identity check)", () => {
    assertDeepEqual(
        df.select([$df.col("a").shift(0).alias("s")]).toDicts().map((r: any) => r.s),
        [10, 20, 30],
        "shift(0)"
    );
    assertDeepEqual(
        df.select([$df.col("a").shift(-0).alias("s")]).toDicts().map((r: any) => r.s),
        [10, 20, 30],
        "shift(-0)"
    );
});

test("Shift positive and negative beyond length", () => {
    assertDeepEqual(
        df.select([$df.col("a").shift(10, { fillValue: "fill" }).alias("s")]).toDicts().map((r: any) => r.s),
        ["fill", "fill", "fill"],
        "shift beyond length positive"
    );
    assertDeepEqual(
        df.select([$df.col("a").shift(-10, { fillValue: "fill" }).alias("s")]).toDicts().map((r: any) => r.s),
        ["fill", "fill", "fill"],
        "shift beyond length negative"
    );
});

test("Shift exact length positive & negative", () => {
    assertDeepEqual(
        df.select([$df.col("a").shift(3).alias("s")]).toDicts().map((r: any) => r.s),
        [null, null, null],
        "shift exact length positive"
    );
    assertDeepEqual(
        df.select([$df.col("a").shift(-3).alias("s")]).toDicts().map((r: any) => r.s),
        [null, null, null],
        "shift exact length negative"
    );
});

test("Shift with non-integer floats (truncates toward zero)", () => {
    assertDeepEqual(
        df.select([$df.col("a").shift(1.9).alias("s")]).toDicts().map((r: any) => r.s),
        [null, 10, 20],
        "shift(1.9) truncation"
    );
    assertDeepEqual(
        df.select([$df.col("a").shift(-1.9).alias("s")]).toDicts().map((r: any) => r.s),
        [20, 30, null],
        "shift(-1.9) truncation"
    );
    assertDeepEqual(
        df.select([$df.col("a").shift(0.999).alias("s")]).toDicts().map((r: any) => r.s),
        [10, 20, 30],
        "shift(0.999) truncates to 0"
    );
    assertDeepEqual(
        df.select([$df.col("a").shift(-0.999).alias("s")]).toDicts().map((r: any) => r.s),
        [10, 20, 30],
        "shift(-0.999) truncates to 0"
    );
});

test("Shift with NaN, Infinity, -Infinity", () => {
    assertDeepEqual(
        df.select([$df.col("a").shift(NaN).alias("s")]).toDicts().map((r: any) => r.s),
        [10, 20, 30],
        "shift(NaN) acts as 0"
    );
    assertDeepEqual(
        df.select([$df.col("a").shift(Infinity).alias("s")]).toDicts().map((r: any) => r.s),
        [null, null, null],
        "shift(Infinity) fills all"
    );
    assertDeepEqual(
        df.select([$df.col("a").shift(-Infinity, { fillValue: -1 }).alias("s")]).toDicts().map((r: any) => r.s),
        [-1, -1, -1],
        "shift(-Infinity) fills all with fillValue"
    );
});

test("Shift with Number.MAX_SAFE_INTEGER and Number.MIN_SAFE_INTEGER", () => {
    assertDeepEqual(
        df.select([$df.col("a").shift(Number.MAX_SAFE_INTEGER).alias("s")]).toDicts().map((r: any) => r.s),
        [null, null, null],
        "shift(MAX_SAFE_INTEGER)"
    );
    assertDeepEqual(
        df.select([$df.col("a").shift(Number.MIN_SAFE_INTEGER).alias("s")]).toDicts().map((r: any) => r.s),
        [null, null, null],
        "shift(MIN_SAFE_INTEGER)"
    );
});

test("Empty DataFrame edge case", () => {
    const emptyDf = $df.dataFrame([] as { a: number }[]);
    const resEmpty = emptyDf.select([$df.col("a").shift(1).alias("s")]).toDicts() as any[];
    assertEqual(resEmpty.length, 0, "shift empty df length 0");
});

test("Single row DataFrame", () => {
    const singleRowDf = $df.dataFrame([{ a: 42 }]);
    assertDeepEqual(
        singleRowDf.select([$df.col("a").shift(1).alias("s")]).toDicts().map((r: any) => r.s),
        [null],
        "single row shift(1)"
    );
    assertDeepEqual(
        singleRowDf.select([$df.col("a").shift(-1).alias("s")]).toDicts().map((r: any) => r.s),
        [null],
        "single row shift(-1)"
    );
    assertDeepEqual(
        singleRowDf.select([$df.col("a").shift(0).alias("s")]).toDicts().map((r: any) => r.s),
        [42],
        "single row shift(0)"
    );
});

test("All nulls column", () => {
    const nullDf = $df.dataFrame({ a: [null, null, null] });
    assertDeepEqual(
        nullDf.select([$df.col("a").shift(1, { fillValue: 0 }).alias("s")]).toDicts().map((r: any) => r.s),
        [0, null, null],
        "all nulls shift(1) preserves in-bounds null and uses fillValue out-of-bounds"
    );
});

test("Mixed nulls and undefined values", () => {
    const mixedDf = $df.dataFrame({ a: [1, null, undefined, 4] });
    assertDeepEqual(
        mixedDf.select([$df.col("a").shift(1, { fillValue: -1 }).alias("s")]).toDicts().map((r: any) => r.s),
        [-1, 1, null, null],
        "mixed nulls preserve null and undefined as null"
    );
});

test("Chained shifts", () => {
    const res = df.select([$df.col("a").shift(1).shift(-1).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [10, 20, null], "chained shift(1).shift(-1)");
});

test("Non-numeric columns (strings, booleans, bigints)", () => {
    const strDf = $df.dataFrame({ s: ["x", "y", "z"], b: [true, false, true], bi: [1n, 2n, 3n] });
    assertDeepEqual(
        strDf.select([$df.col("s").shift(1, { fillValue: "none" }).alias("s")]).toDicts().map((r: any) => r.s),
        ["none", "x", "y"],
        "string column shift"
    );
    assertDeepEqual(
        strDf.select([$df.col("b").shift(-1, { fillValue: false }).alias("b")]).toDicts().map((r: any) => r.b),
        [false, true, false],
        "boolean column shift"
    );
    assertDeepEqual(
        strDf.select([$df.col("bi").shift(1, { fillValue: 0n }).alias("bi")]).toDicts().map((r: any) => r.bi),
        [0n, 1n, 2n],
        "bigint column shift"
    );
});

test("Missing column throws", () => {
    let threw = false;
    try {
        df.select([$df.col("missing").shift(1)]);
    } catch {
        threw = true;
    }
    assert(threw, "shift missing column should throw");
});
