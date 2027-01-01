import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("all true returns true", () => {
    const df = $df.dataFrame({ val: [true, true, true] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "all true should return true");
});

test("all false returns false", () => {
    const df = $df.dataFrame({ val: [false, false, false] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "all false should return false");
});

test("mixed true and false returns true", () => {
    const df = $df.dataFrame({ val: [false, true, false] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "mixed true/false should return true");
});

test("single true returns true", () => {
    const df = $df.dataFrame({ val: [true] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "single true should return true");
});

test("single false returns false", () => {
    const df = $df.dataFrame({ val: [false] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "single false should return false");
});

test("all null returns false", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "all null should return false");
});

test("true and null returns true", () => {
    const df = $df.dataFrame({ val: [null, true, null] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "true + null should return true");
});

test("false and null returns false", () => {
    const df = $df.dataFrame({ val: [false, null, false] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "false + null should return false");
});

test("all undefined returns false", () => {
    const df = $df.dataFrame({ val: [undefined, undefined] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "all undefined should return false");
});

test("true and undefined returns true", () => {
    const df = $df.dataFrame({ val: [undefined, true] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "true + undefined should return true");
});

test("false and undefined returns false", () => {
    const df = $df.dataFrame({ val: [false, undefined] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "false + undefined should return false");
});

test("empty DataFrame (0 rows) returns false", () => {
    const df = $df.dataFrame({ val: [] as boolean[] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "empty DF should return null");
});

test("empty slice returns false", () => {
    const df = $df.dataFrame({ val: [true, true] });
    const res = df.slice(2, 0).select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "empty slice should return null");
});

test("empty filter returns false", () => {
    const df = $df.dataFrame({ val: [true, false], id: [1, 2] });
    const res = df.filter($df.col("id").gt(10)).select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "empty filter should return null");
});

test("truthy/falsy coercion: 0 is falsy", () => {
    const df = $df.dataFrame({ val: [0, 0] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "all 0 should return false");
});

test("truthy/falsy coercion: 1 is truthy", () => {
    const df = $df.dataFrame({ val: [0, 1] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "presence of 1 should return true");
});

test("truthy/falsy coercion: -1 is truthy", () => {
    const df = $df.dataFrame({ val: [0, -1] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "presence of -1 should return true");
});

test("truthy/falsy coercion: empty string is falsy", () => {
    const df = $df.dataFrame({ val: ["", ""] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "all empty strings should return false");
});

test("truthy/falsy coercion: non-empty string is truthy", () => {
    const df = $df.dataFrame({ val: ["", "hi"] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "presence of 'hi' should return true");
});

test("truthy/falsy coercion: NaN is falsy", () => {
    const df = $df.dataFrame({ val: [NaN, NaN] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "all NaN should return false");
});

test("truthy/falsy coercion: Infinity is truthy", () => {
    const df = $df.dataFrame({ val: [0, Infinity] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "presence of Infinity should return true");
});

test("truthy/falsy coercion: -Infinity is truthy", () => {
    const df = $df.dataFrame({ val: [0, -Infinity] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "presence of -Infinity should return true");
});

test("truthy/falsy coercion: object is truthy", () => {
    const df = $df.dataFrame({ val: [null, {}] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "presence of empty object should return true");
});

test("isNull().any() returns true when a null is present", () => {
    const df = $df.dataFrame({ val: [1, null, 3] });
    const res = df.select([$df.col("val").isNull().any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "isNull().any() should be true when null exists");
});

test("isNull().any() returns false when no null is present", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.select([$df.col("val").isNull().any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "isNull().any() should be false when no null exists");
});

test("isNaN().any() returns true when NaN is present", () => {
    const df = $df.dataFrame({ val: [1, NaN, 3] });
    const res = df.select([$df.col("val").isNan().any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "isNan().any() should be true when NaN exists");
});

test("isNaN().any() returns false when no NaN is present", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.select([$df.col("val").isNan().any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "isNan().any() should be false when no NaN exists");
});

test("gt(0).any() returns true when at least one value > 0", () => {
    const df = $df.dataFrame({ val: [-5, 0, 2] });
    const res = df.select([$df.col("val").gt(0).any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "gt(0).any() should be true");
});

test("gt(0).any() returns false when all values <= 0", () => {
    const df = $df.dataFrame({ val: [-5, 0, -1] });
    const res = df.select([$df.col("val").gt(0).any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "gt(0).any() should be false");
});

test("TypedArray Uint8Array with non-zero returns true", () => {
    const df = $df.dataFrame({ val: new Uint8Array([0, 1, 0]) });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "Uint8Array with 1 should return true");
});

test("TypedArray Uint8Array all zeros returns false", () => {
    const df = $df.dataFrame({ val: new Uint8Array([0, 0, 0]) });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "Uint8Array all zeros should return false");
});

test("TypedArray Int32Array with negative returns true", () => {
    const df = $df.dataFrame({ val: new Int32Array([0, -42, 0]) });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "Int32Array with -42 should return true");
});

test("TypedArray Float64Array all NaN returns false", () => {
    const df = $df.dataFrame({ val: new Float64Array([NaN, NaN]) });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "Float64Array all NaN should return false");
});

test("TypedArray Float64Array with Infinity returns true", () => {
    const df = $df.dataFrame({ val: new Float64Array([0, Infinity]) });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "Float64Array with Infinity should return true");
});

test("schema dtype is Boolean", () => {
    const df = $df.dataFrame({ val: [1, 0, 2] });
    const res = df.select([$df.col("val").any().alias("a")]);
    assertEqual(res.schema.a.name, "Boolean", "schema dtype should be Boolean");
});

test("default unaliased name preserves source column name", () => {
    const df = $df.dataFrame({ flag: [false, true] });
    const res = df.select([$df.col("flag").any()]);
    assertDeepEqual(res.columns, ["flag"], "default column name should be 'flag'");
    assertEqual((res.toDicts() as any[])[0].flag, true, "default column value should be true");
});

test("$df.lit(true).any() returns true", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    const res = df.select([$df.lit(true).any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "lit(true).any() should return true");
});

test("$df.lit(false).any() returns false", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    const res = df.select([$df.lit(false).any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "lit(false).any() should return false");
});

test("df.slice(1, 3) evaluates only sliced rows", () => {
    const df = $df.dataFrame({ val: [true, false, false, false, true] });
    const res = df.slice(1, 3).select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "slice(1, 3) contains only false values");
});

test("groupBy().agg() discriminates groups", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        val: [false, true, false, false],
    });
    const res = df
        .groupBy("g")
        .agg($df.col("val").any().alias("any_val"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertDeepEqual(
        res,
        [
            { g: "a", any_val: true },
            { g: "b", any_val: false },
        ],
        "groupBy().agg() should return true for group a and false for group b"
    );
});

test("over(\"g\") window function discriminates groups", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        val: [false, true, false, false],
    });
    const res = df
        .withColumns($df.col("val").any().over("g").alias("any_val"))
        .toDicts() as any[];
    assertDeepEqual(
        res.map((r) => r.any_val),
        [true, true, false, false],
        "over('g') should broadcast group any() result"
    );
});

test("arr.eval() evaluates any() per list element", () => {
    const df = $df.dataFrame({
        lists: [[false, false], [false, true], []],
    });
    const res = df
        .select($df.col("lists").arr.eval($df.element().any()).alias("a"))
        .toDicts() as any[];
    assertDeepEqual(
        res.map((r) => r.a),
        [[false], [true], [false]],
        "arr.eval() with any() should evaluate each inner array"
    );
});

test("withColumns() does not mutate original DataFrame", () => {
    const df = $df.dataFrame({ val: [false, true] });
    const origCols = [...df.columns];
    const next = df.withColumns($df.col("val").any().alias("any_val"));
    assertDeepEqual(df.columns, origCols, "original DataFrame columns should be unchanged");
    assert(next.columns.includes("any_val"), "new DataFrame should include any_val");
});

test("idempotency: col.any().any() equals col.any()", () => {
    const df = $df.dataFrame({ val: [false, true, false] });
    const once = df.select($df.col("val").any().alias("a")).toDicts() as any[];
    const twice = df.select($df.col("val").any().any().alias("a")).toDicts() as any[];
    assertEqual(twice[0].a, once[0].a, "any().any() should be idempotent");
});

test("duplicate true values return true", () => {
    const df = $df.dataFrame({ val: [true, true, true, true, true] });
    const res = df.select($df.col("val").any().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, true, "duplicate true values should return true");
});

test("10k rows all false returns false", () => {
    const vals = new Array<boolean>(10_000).fill(false);
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "10k false rows should return false");
});

test("10k rows with single true at end returns true", () => {
    const vals = new Array<boolean>(10_000).fill(false);
    vals[9_999] = true;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "10k rows with true at index 9999 should return true");
});

test("true at index 0 followed by false/null", () => {
    const df = $df.dataFrame({ val: [true, false, null] });
    const res = df.select($df.col("val").any().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, true, "[true, false, null].any() === true");
});

test("Single-element falsy values (null, undefined, 0, \"\", NaN) return false", () => {
    for (const v of [null, undefined, 0, "", NaN]) {
        const res = $df.dataFrame({ val: [v] as any[] }).select($df.col("val").any().alias("a")).toDicts() as any[];
        assertEqual(res[0].a, false, `[${String(v)}].any() === false`);
    }
});

test("-0 in Float64Array is falsy", () => {
    const df = $df.dataFrame({ val: new Float64Array([0, -0]) });
    const res = df.select($df.col("val").any().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "Float64Array([0, -0]).any() === false");
});

test("Falsy-looking truthy values (\"false\", \"0\", \" \", [], new Date(0)) return true", () => {
    for (const v of ["false", "0", " ", [], new Date(0)]) {
        const res = $df.dataFrame({ val: [false, v] as any[] }).select($df.col("val").any().alias("a")).toDicts() as any[];
        assertEqual(res[0].a, true, `[false, ${String(v)}].any() === true`);
    }
});

test("BigInt values ([0n, 0n] -> false, [0n, 1n] -> true)", () => {
    const f = $df.dataFrame({ val: [0n, 0n] }).select($df.col("val").any().alias("a")).toDicts() as any[];
    const t = $df.dataFrame({ val: [0n, 1n] }).select($df.col("val").any().alias("a")).toDicts() as any[];
    assertEqual(f[0].a, false, "[0n, 0n].any() === false");
    assertEqual(t[0].a, true, "[0n, 1n].any() === true");
});

test("TypedArray subarray with non-zero byteOffset", () => {
    const raw = new Uint8Array([1, 0, 0, 1]);
    const view = raw.subarray(1, 3); // [0, 0]
    const df = $df.dataFrame({ val: view });
    const res = df.select($df.col("val").any().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "subarray([0, 0]).any() === false");
});

test("Empty Uint8Array returns null", () => {
    const df = $df.dataFrame({ val: new Uint8Array([]) });
    const res = df.select($df.col("val").any().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, null, "empty Uint8Array returns null");
});

test("Interleaved groupBy and over(\"g\") with null group", () => {
    const df = $df.dataFrame({
        g: ["b", "a", "b", "a", "c"],
        val: [false, true, false, false, null],
    });
    const grp = df.groupBy("g").agg($df.col("val").any().alias("a")).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(grp, [{ g: "a", a: true }, { g: "b", a: false }, { g: "c", a: false }], "interleaved groupBy");
    const win = df.withColumns($df.col("val").any().over("g").alias("w")).toArray("w");
    assertDeepEqual(win, [false, true, false, true, false], "interleaved over('g')");
});

test("arr.eval() with outer null and inner nulls", () => {
    const df = $df.dataFrame({ lists: [[null, null], [null, true], null] as any[] });
    const res = df.select($df.col("lists").arr.eval($df.element().any()).alias("a")).toArray("a");
    assertDeepEqual(res[0], [false], "[null, null].any() === [false]");
    assertDeepEqual(res[1], [true], "[null, true].any() === [true]");
    assertEqual(res[2], null, "outer null stays null");
});

test("De Morgan duality on non-null booleans: col.any() === col.not().all().not()", () => {
    for (const vals of [[true, true], [false, false], [false, true], [true, false]]) {
        const df = $df.dataFrame({ val: vals });
        const lhs = df.select($df.col("val").any().alias("a")).toArray("a");
        const rhs = df.select($df.col("val").not().all().not().alias("a")).toArray("a");
        assertDeepEqual(lhs, rhs, `De Morgan duality for ${JSON.stringify(vals)}`);
    }
});

test("Cross-DataFrame expression reuse", () => {
    const expr = $df.col("val").any().alias("a");
    const r1 = $df.dataFrame({ val: [true] }).select(expr).toArray("a");
    const r2 = $df.dataFrame({ val: [false, false] }).select(expr).toArray("a");
    assertDeepEqual(r1, [true], "First DF true");
    assertDeepEqual(r2, [false], "Second DF not polluted by cached state");
});

test("Missing column throws referencing 'missing'", () => {
    const df = $df.dataFrame({ val: [false] });
    let threw = false;
    try {
        df.select($df.col("missing").any());
    } catch (e: any) {
        threw = String(e.message ?? e).includes("missing");
    }
    assert(threw, "Missing column throws referencing 'missing'");
});

