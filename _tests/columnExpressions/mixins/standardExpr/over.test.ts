import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/over.test.ts...");

/** 1. over basic behavior */
test("1. over basic behavior", () => {
    const df = $df.dataFrame([
        { dept: "A", salary: 100 },
        { dept: "A", salary: 200 },
        { dept: "B", salary: 300 }
    ]);
    const res = df.select([
        $df.col("dept"),
        $df.col("salary").mean().over("dept").alias("avg_sal")
    ]).toDicts() as any[];
    assert(res[0].avg_sal === 150, "1.1");
    assert(res[1].avg_sal === 150, "1.2");
    assert(res[2].avg_sal === 300, "1.3");
});

/** 2. Interleaved / non-contiguous groups (row-order preservation) */
test("2. Interleaved / non-contiguous groups (row-order preservation)", () => {
    const df = $df.dataFrame([
        { id: 0, grp: "A", val: 10 },
        { id: 1, grp: "B", val: 100 },
        { id: 2, grp: "A", val: 20 },
        { id: 3, grp: "C", val: 1000 },
        { id: 4, grp: "B", val: 200 },
        { id: 5, grp: "A", val: 30 }
    ]);
    const res = df.select([
        $df.col("id"),
        $df.col("grp"),
        $df.col("val").sum().over("grp").alias("grp_sum")
    ]).toDicts() as any[];

    assert(res.length === 6, "2.1 length");
    assert(res[0].id === 0 && res[0].grp_sum === 60, "2.2 row 0");
    assert(res[1].id === 1 && res[1].grp_sum === 300, "2.3 row 1");
    assert(res[2].id === 2 && res[2].grp_sum === 60, "2.4 row 2");
    assert(res[3].id === 3 && res[3].grp_sum === 1000, "2.5 row 3");
    assert(res[4].id === 4 && res[4].grp_sum === 300, "2.6 row 4");
    assert(res[5].id === 5 && res[5].grp_sum === 60, "2.7 row 5");
});

/** 3. Empty DataFrame */
test("3. Empty DataFrame", () => {
    const empty = $df.dataFrame({ dept: [] as string[], salary: [] as number[] });
    const emptyRes = empty.select([
        $df.col("dept"),
        $df.col("salary").sum().over("dept").alias("s")
    ]).toDicts() as any[];
    assert(emptyRes.length === 0, "3.1 empty df");
});

/** 4. Single-row DataFrame */
test("4. Single-row DataFrame", () => {
    const single = $df.dataFrame([{ dept: "A", salary: 42 }]);
    const singleRes = single.select([
        $df.col("salary").sum().over("dept").alias("s"),
        $df.col("salary").mean().over("dept").alias("m"),
        $df.col("salary").count().over("dept").alias("c")
    ]).toDicts() as any[];
    assert(singleRes.length === 1, "4.1 single row len");
    assert(singleRes[0].s === 42 && singleRes[0].m === 42 && singleRes[0].c === 1, "4.2 single row vals");
});

/** 5. All unique groups (1 row per group) */
test("5. All unique groups (1 row per group)", () => {
    const uniq = $df.dataFrame([
        { k: "x", v: 1 },
        { k: "y", v: 2 },
        { k: "z", v: 3 }
    ]);
    const uniqRes = uniq.select([$df.col("v").sum().over("k").alias("s")]).toDicts() as any[];
    assert(uniqRes[0].s === 1 && uniqRes[1].s === 2 && uniqRes[2].s === 3, "5.1 unique groups");
});

/** 6. Single global group */
test("6. Single global group", () => {
    const same = $df.dataFrame([
        { k: "all", v: 10 },
        { k: "all", v: 20 },
        { k: "all", v: 30 }
    ]);
    const sameRes = same.select([$df.col("v").sum().over("k").alias("s")]).toDicts() as any[];
    assert(sameRes[0].s === 60 && sameRes[1].s === 60 && sameRes[2].s === 60, "6.1 single global group");
});

/** 7. Empty partition list (.over([])) */
test("7. Empty partition list (.over([]))", () => {
    const uniq = $df.dataFrame([
        { k: "x", v: 1 },
        { k: "y", v: 2 },
        { k: "z", v: 3 }
    ]);
    const emptyOverRes = uniq.select([$df.col("v").sum().over([]).alias("s")]).toDicts() as any[];
    assert(emptyOverRes.length === 1 && emptyOverRes[0].s === 6, "7.1 over([]) global");
});

/** 8. Multiple partition columns (.over(["dept", "role"])) */
test("8. Multiple partition columns (.over([\"dept\", \"role\"]))", () => {
    const df = $df.dataFrame([
        { dept: "eng", role: "jr", sal: 100 },
        { dept: "eng", role: "sr", sal: 200 },
        { dept: "eng", role: "jr", sal: 150 },
        { dept: "hr", role: "jr", sal: 80 }
    ]);
    const res = df.select([
        $df.col("sal").sum().over(["dept", "role"]).alias("grp_sum"),
        $df.col("sal").count().over(["dept", "role"]).alias("grp_cnt")
    ]).toDicts() as any[];
    assert(res[0].grp_sum === 250 && res[0].grp_cnt === 2, "5.1 eng jr 0");
    assert(res[1].grp_sum === 200 && res[1].grp_cnt === 1, "5.2 eng sr 1");
    assert(res[2].grp_sum === 250 && res[2].grp_cnt === 2, "5.3 eng jr 2");
    assert(res[3].grp_sum === 80 && res[3].grp_cnt === 1, "5.4 hr jr 3");
});

/** 9. Nulls & undefined in partition keys */
test("9. Nulls & undefined in partition keys", () => {
    const df = $df.dataFrame([
        { k: null as any, v: 10 },
        { k: undefined as any, v: 20 },
        { k: "a", v: 30 },
        { k: null as any, v: 40 }
    ]);
    const res = df.select([
        $df.col("v").sum().over("k").alias("s")
    ]).toDicts() as any[];
    assert(res[0].s === 70, "6.1 null key 0");
    assert(res[1].s === 70, "6.2 undefined key 1");
    assert(res[2].s === 30, "6.3 string key 2");
    assert(res[3].s === 70, "6.4 null key 3");
});

/** 10. All-null value columns */
test("10. All-null value columns", () => {
    const allNull = $df.dataFrame([
        { k: "a", v: null as number | null },
        { k: "a", v: null as number | null }
    ]);
    const nullRes = allNull.select([
        $df.col("v").sum().over("k").alias("s"),
        $df.col("v").mean().over("k").alias("m")
    ]).toDicts() as any[];
    assert(nullRes[0].s === 0 || nullRes[0].s === null, "6b.1 all-null sum");
    assert(nullRes[0].m === null || Number.isNaN(nullRes[0].m), "6b.2 all-null mean");
});

/** 11. String key traps ("__proto__", "constructor", "toString", "", " ") */
test("11. String key traps (\"__proto__\", \"constructor\", \"toString\", \"\", \" \")", () => {
    const protoDf = $df.dataFrame([
        { k: "__proto__", v: 1 },
        { k: "constructor", v: 2 },
        { k: "toString", v: 3 },
        { k: "__proto__", v: 4 },
        { k: "", v: 5 },
        { k: " ", v: 6 },
        { k: "", v: 7 }
    ]);
    const protoRes = protoDf.select([$df.col("v").sum().over("k").alias("s")]).toDicts() as any[];
    assert(protoRes[0].s === 5 && protoRes[3].s === 5, "11.1 __proto__");
    assert(protoRes[1].s === 2, "11.2 constructor");
    assert(protoRes[2].s === 3, "11.3 toString");
    assert(protoRes[4].s === 12 && protoRes[6].s === 12, "11.4 empty string");
    assert(protoRes[5].s === 6, "11.5 space string");
});

/** 12. Numeric key edge cases (-0 vs 0, NaN) */
test("12. Numeric key edge cases (-0 vs 0, NaN)", () => {
    const numDf = $df.dataFrame([
        { k: -0, v: 10 },
        { k: 0, v: 20 },
        { k: NaN, v: 30 },
        { k: NaN, v: 40 }
    ]);
    const numRes = numDf.select([$df.col("v").sum().over("k").alias("s")]).toDicts() as any[];
    assert(numRes[0].s === 30 && numRes[1].s === 30, "12.1 -0 vs 0 grouped together");
    assert(numRes[2].s === 70 && numRes[3].s === 70, "12.2 NaN grouped together");
});

/** 13. Date, plain object, and array partition keys */
test("13. Date, plain object, and array partition keys", () => {
    const d1 = new Date("2025-01-01T00:00:00Z");
    const d2 = new Date("2025-01-01T00:00:00Z");
    const objDf = $df.dataFrame([
        { k: d1 as any, v: 10 },
        { k: d2 as any, v: 20 },
        { k: { a: 1 } as any, v: 30 },
        { k: { a: 1 } as any, v: 40 },
        { k: [1, 2] as any, v: 50 },
        { k: [1, 2] as any, v: 60 }
    ]);
    const objRes = objDf.select([$df.col("v").sum().over("k").alias("s")]).toDicts() as any[];
    assert(objRes[0].s === 30 && objRes[1].s === 30, "13.1 Date value equality");
    assert(objRes[2].s === 70 && objRes[3].s === 70, "13.2 plain object equality");
    assert(objRes[4].s === 110 && objRes[5].s === 110, "13.3 array equality");
});

/** 14. Non-aggregating window expressions (cumSum, cumProd, cumMin, cumMax, cumCount, shift, lag, lead, rank, rowNumber) */
test("14. Non-aggregating window expressions (cumSum, cumProd, cumMin, cumMax, cumCount, shift, lag, lead, rank, rowNumber)", () => {
    const df = $df.dataFrame([
        { g: "A", v: 2 },
        { g: "B", v: 10 },
        { g: "A", v: 3 },
        { g: "B", v: 5 },
        { g: "A", v: 1 }
    ]);
    const res = df.select([
        $df.col("v").cumSum().over("g").alias("cs"),
        $df.col("v").cumProd().over("g").alias("cp"),
        $df.col("v").cumMin().over("g").alias("cmin"),
        $df.col("v").cumMax().over("g").alias("cmax"),
        $df.col("v").cumCount().over("g").alias("ccnt"),
        $df.col("v").shift(1).over("g").alias("sh"),
        $df.col("v").lag(1).over("g").alias("lg"),
        $df.col("v").lead(1).over("g").alias("ld"),
        $df.col("v").rank().over("g").alias("rk"),
        $df.col("v").rowNumber().over("g").alias("rn")
    ]).toDicts() as any[];

    // Group A values: 2, 3, 1 (at indices 0, 2, 4)
    assert(res[0].cs === 2 && res[2].cs === 5 && res[4].cs === 6, "8.1 cumSum A");
    assert(res[1].cs === 10 && res[3].cs === 15, "8.2 cumSum B");
    assert(res[0].cp === 2 && res[2].cp === 6 && res[4].cp === 6, "8.3 cumProd A");
    assert(res[0].cmin === 2 && res[2].cmin === 2 && res[4].cmin === 1, "8.4 cumMin A");
    assert(res[0].cmax === 2 && res[2].cmax === 3 && res[4].cmax === 3, "8.5 cumMax A");
    assert(res[0].ccnt === 1 && res[2].ccnt === 2 && res[4].ccnt === 3, "8.6 cumCount A");
    assert(res[0].sh === null && res[2].sh === 2 && res[4].sh === 3, "8.7 shift A");
    assert(res[0].lg === null && res[2].lg === 2 && res[4].lg === 3, "8.8 lag A");
    assert(res[0].ld === 3 && res[2].ld === 1 && res[4].ld === null, "8.9 lead A");
    assert(res[0].rk === 2 && res[2].rk === 3 && res[4].rk === 1, "8.10 rank A");
    assert(res[0].rn === 1 && res[2].rn === 2 && res[4].rn === 3, "8.11 rowNumber A");
});

/** 15. Non-agg, non-window identity fallback with .over() */
test("15. Non-agg, non-window identity fallback with .over()", () => {
    const df = $df.dataFrame([
        { g: "A", v: 10 },
        { g: "B", v: 20 }
    ]);
    const res = df.select([
        $df.col("v").over("g").alias("ident")
    ]).toDicts() as any[];
    assert(res[0].ident === 10 && res[1].ident === 20, "9.1 identity fallback");
});

/** 16. Compound arithmetic before and after .over() (sub, add, mul, etc.) */
test("16. Compound arithmetic before and after .over() (sub, add, mul, etc.)", () => {
    const df = $df.dataFrame([
        { g: "A", v: 10 },
        { g: "A", v: 20 },
        { g: "B", v: 30 }
    ]);
    const res = df.select([
        $df.col("v").sub($df.col("v").mean().over("g")).alias("centered"),
        $df.col("v").mul(2).sum().over("g").alias("doubled_sum"),
        $df.col("v").sum().over("g").add(5).alias("sum_plus_5")
    ]).toDicts() as any[];
    assert(res[0].centered === -5 && res[1].centered === 5 && res[2].centered === 0, "10.1 centered");
    assert(res[0].doubled_sum === 60 && res[1].doubled_sum === 60 && res[2].doubled_sum === 60, "10.2 doubled_sum");
    assert(res[0].sum_plus_5 === 35 && res[1].sum_plus_5 === 35 && res[2].sum_plus_5 === 35, "10.3 sum_plus_5");
});

/** 17. Multiple .over() with different partition keys in the same projection */
test("17. Multiple .over() with different partition keys in the same projection", () => {
    const df = $df.dataFrame([
        { d: "A", r: "x", v: 10 },
        { d: "A", r: "y", v: 20 },
        { d: "B", r: "x", v: 30 }
    ]);
    const res = df.select([
        $df.col("v").sum().over("d").alias("d_sum"),
        $df.col("v").sum().over("r").alias("r_sum")
    ]).toDicts() as any[];
    assert(res[0].d_sum === 30 && res[0].r_sum === 40, "11.1 row 0");
    assert(res[1].d_sum === 30 && res[1].r_sum === 20, "11.2 row 1");
    assert(res[2].d_sum === 30 && res[2].r_sum === 40, "11.3 row 2");
});

/** 18. Using .over() inside .filter(), .withColumns(), and .select() */
test("18. Using .over() inside .filter(), .withColumns(), and .select()", () => {
    const df = $df.dataFrame([
        { g: "A", v: 10 },
        { g: "A", v: 30 },
        { g: "B", v: 50 }
    ]);
    const filtered = df.filter($df.col("v").gt($df.col("v").mean().over("g"))).toDicts() as any[];
    assert(filtered.length === 1 && filtered[0].v === 30, "12.1 filter with over");

    const withCols = df.withColumns({
        g_sum: $df.col("v").sum().over("g")
    }).toDicts() as any[];
    assert(withCols[0].g_sum === 40 && withCols[2].g_sum === 50, "12.2 withColumns with over");
});

/** 19. Expression-based partition keys (.over($df.col("n").mod(2)), mixed [string, IExpr]), boolean & BigInt partition keys */
test("19. Expression-based partition keys (.over($df.col(\"n\").mod(2)), mixed [string, IExpr]), boolean & BigInt partition keys", () => {
    const df = $df.dataFrame([
        { g: "A", n: 1, b: true, big: 10n, v: 100 },
        { g: "A", n: 2, b: false, big: 20n, v: 200 },
        { g: "A", n: 3, b: true, big: 10n, v: 300 }
    ]);
    const res = df.select([
        $df.col("v").sum().over($df.col("n").mod(2)).alias("mod_sum"),
        $df.col("v").sum().over(["g", $df.col("n").mod(2)]).alias("mixed_sum"),
        $df.col("v").sum().over("b").alias("bool_sum"),
        $df.col("v").sum().over("big").alias("big_sum")
    ]).toDicts() as any[];
    assert(res[0].mod_sum === 400 && res[1].mod_sum === 200 && res[2].mod_sum === 400, "13.1 expr key");
    assert(res[0].mixed_sum === 400 && res[1].mixed_sum === 200, "13.2 mixed key");
    assert(res[0].bool_sum === 400 && res[1].bool_sum === 200, "13.3 boolean key");
    assert(res[0].big_sum === 400 && res[1].big_sum === 200, "13.4 BigInt key");
});

/** 20. TypedArray columns (Float64Array, Int32Array) & immutability */
test("20. TypedArray columns (Float64Array, Int32Array) & immutability", () => {
    const f64 = new Float64Array([1.5, 2.5, 3.5]);
    const i32 = new Int32Array([1, 2, 1]);
    const df = $df.dataFrame({ g: i32, v: f64 });
    const res = df.select([
        $df.col("v").sum().over("g").alias("s")
    ]).toDicts() as any[];
    assert(res[0].s === 5 && res[1].s === 2.5 && res[2].s === 5, "14.1 TypedArray over");
    assert(f64[0] === 1.5 && f64[1] === 2.5 && f64[2] === 3.5, "14.2 original Float64Array immutable");
    assert(i32[0] === 1 && i32[1] === 2 && i32[2] === 1, "14.3 original Int32Array immutable");
});

/** 21. Missing partition column throws */
test("21. Missing partition column throws", () => {
    const df = $df.dataFrame([{ a: 1, b: 2 }]);
    let threw = false;
    try {
        df.select([$df.col("b").sum().over("nonexistent")]);
    } catch {
        threw = true;
    }
    assert(threw, "15.1 missing partition column throws");
});

/** 22. Z-score & % of group total */
test("22. Z-score & % of group total", () => {
    const df = $df.dataFrame([
        { g: "A", x: 10 },
        { g: "B", x: 2 },
        { g: "A", x: 20 },
        { g: "B", x: 4 },
        { g: "A", x: 30 }
    ]);
    const res = df.select([
        $df.col("x").sub($df.col("x").mean().over("g")).div($df.col("x").std().over("g")).alias("z"),
        $df.col("x").div($df.col("x").sum().over("g")).alias("pct")
    ]).toDicts() as any[];

    const invSqrt2 = 1 / Math.sqrt(2);
    assert(Math.abs(res[0].z - (-1)) < 1e-9, "16.1 z-score A0");
    assert(Math.abs(res[1].z - (-invSqrt2)) < 1e-9, "16.2 z-score B0");
    assert(Math.abs(res[2].z - 0) < 1e-9, "16.3 z-score A1");
    assert(Math.abs(res[3].z - invSqrt2) < 1e-9, "16.4 z-score B1");
    assert(Math.abs(res[4].z - 1) < 1e-9, "16.5 z-score A2");

    assert(Math.abs(res[0].pct - 10 / 60) < 1e-9, "16.6 pct A0");
    assert(Math.abs(res[1].pct - 2 / 6) < 1e-9, "16.7 pct B0");
    assert(Math.abs(res[2].pct - 20 / 60) < 1e-9, "16.8 pct A1");
    assert(Math.abs(res[3].pct - 4 / 6) < 1e-9, "16.9 pct B1");
    assert(Math.abs(res[4].pct - 30 / 60) < 1e-9, "16.10 pct A2");
});

/** 23. Rolling window functions with .over("g") */
test("23. Rolling window functions with .over(\"g\")", () => {
    const df = $df.dataFrame([
        { g: "A", x: 10 },
        { g: "B", x: 100 },
        { g: "A", x: 20 },
        { g: "B", x: 300 },
        { g: "A", x: 30 }
    ]);
    const res = df.select([
        $df.col("x").rollingMean(2).over("g").alias("rm"),
        $df.col("x").rollingSum(2).over("g").alias("rs"),
        $df.col("x").rollingMin(2).over("g").alias("rmin"),
        $df.col("x").rollingMax(2).over("g").alias("rmax")
    ]).toDicts() as any[];

    assert(res[0].rm === 10 && res[1].rm === 100, "17.1 rollingMean first elements");
    assert(res[2].rm === 15 && res[3].rm === 200 && res[4].rm === 25, "17.2 rollingMean values");
    assert(res[0].rs === 10 && res[1].rs === 100, "17.3 rollingSum first elements");
    assert(res[2].rs === 30 && res[3].rs === 400 && res[4].rs === 50, "17.4 rollingSum values");
    assert(res[0].rmin === 10 && res[1].rmin === 100, "17.5 rollingMin first elements");
    assert(res[2].rmin === 10 && res[3].rmin === 100 && res[4].rmin === 20, "17.6 rollingMin values");
    assert(res[0].rmax === 10 && res[1].rmax === 100, "17.7 rollingMax first elements");
    assert(res[2].rmax === 20 && res[3].rmax === 300 && res[4].rmax === 30, "17.8 rollingMax values");
});

/** 24. EWM functions with .over("g") */
test("24. EWM functions with .over(\"g\")", () => {
    const df = $df.dataFrame([
        { g: "A", x: 10 },
        { g: "B", x: 100 },
        { g: "A", x: 20 },
        { g: "B", x: 200 }
    ]);
    const res = df.select([
        $df.col("x").ewmMean({ alpha: 0.5 }).over("g").alias("em"),
        $df.col("x").ewmSum({ alpha: 0.5 }).over("g").alias("es")
    ]).toDicts() as any[];

    assert(Math.abs(res[0].em - 10) < 1e-9, "18.1 ewmMean A0");
    assert(Math.abs(res[1].em - 100) < 1e-9, "18.2 ewmMean B0");
    assert(Math.abs(res[2].em - 50 / 3) < 1e-9, "18.3 ewmMean A1");
    assert(Math.abs(res[3].em - 500 / 3) < 1e-9, "18.4 ewmMean B1");

    assert(Math.abs(res[0].es - 10) < 1e-9, "18.5 ewmSum A0");
    assert(Math.abs(res[1].es - 100) < 1e-9, "18.6 ewmSum B0");
    assert(Math.abs(res[2].es - 25) < 1e-9, "18.7 ewmSum A1");
    assert(Math.abs(res[3].es - 250) < 1e-9, "18.8 ewmSum B1");
});

/** 25. $df.when().then().otherwise() with .over() */
test("25. $df.when().then().otherwise() with .over()", () => {
    const df = $df.dataFrame([
        { g: "A", x: 10 },
        { g: "B", x: 2 },
        { g: "A", x: 30 },
        { g: "B", x: 4 }
    ]);
    const res = df.select([
        $df.when($df.col("x").gt($df.col("x").mean().over("g")))
            .then($df.col("x").sub($df.col("x").mean().over("g")))
            .otherwise(0)
            .alias("above_mean")
    ]).toDicts() as any[];

    assert(res[0].above_mean === 0, "19.1 A0 below mean");
    assert(res[1].above_mean === 0, "19.2 B0 below mean");
    assert(res[2].above_mean === 10, "19.3 A1 above mean by 10");
    assert(res[3].above_mean === 1, "19.4 B1 above mean by 1");
});

/** 26. Large-scale stress test (5,000 rows, 50 interleaved groups) */
test("26. Large-scale stress test (5,000 rows, 50 interleaved groups)", () => {
    const rows: { g: string; x: number }[] = [];
    for (let i = 0; i < 5000; i++) {
        rows.push({
            g: `g${i % 50}`,
            x: Math.floor(i / 50) + 1
        });
    }
    const df = $df.dataFrame(rows);
    const res = df.select([
        $df.col("x").sum().over("g").alias("s"),
        $df.col("x").count().over("g").alias("c")
    ]).toDicts() as any[];

    for (const idx of [0, 1234, 2500, 4999]) {
        assert(res[idx].s === 5050, `20.1 sum at row ${idx}`);
        assert(res[idx].c === 100, `20.2 count at row ${idx}`);
    }
});

/** 27. Composite delimiter collision (["a|b", "c"] vs ["a", "b|c"]) */
test("27. Composite delimiter collision ([\"a|b\", \"c\"] vs [\"a\", \"b|c\"])", () => {
    const df = $df.dataFrame([
        { g1: "a|b", g2: "c", v: 10 },
        { g1: "a", g2: "b|c", v: 20 },
        { g1: "a|b", g2: "c", v: 30 }
    ]);
    const res = df.select([
        $df.col("v").sum().over(["g1", "g2"]).alias("s")
    ]).toDicts() as any[];
    assertEqual(res[0].s, 40, "27.1 a|b + c row 0");
    assertEqual(res[1].s, 20, "27.2 a + b|c row 1");
    assertEqual(res[2].s, 40, "27.3 a|b + c row 2");
});

/** 28. Key collision: null vs "null" string */
test("28. Key collision: null vs \"null\" string", () => {
    const df = $df.dataFrame([
        { k: null as string | null, v: 10 },
        { k: "null", v: 20 },
        { k: null as string | null, v: 30 },
        { k: "null", v: 40 }
    ]);
    const res = df.select([
        $df.col("v").sum().over("k").alias("s")
    ]).toDicts() as any[];
    assertEqual(res[0].s, 40, "28.1 null key row 0");
    assertEqual(res[1].s, 60, "28.2 'null' string key row 1");
    assertEqual(res[2].s, 40, "28.3 null key row 2");
    assertEqual(res[3].s, 60, "28.4 'null' string key row 3");
});

/** 29. All-null partition key group */
test("29. All-null partition key group", () => {
    const df = $df.dataFrame([
        { k: null as string | null, v: 1 },
        { k: null as string | null, v: 2 },
        { k: null as string | null, v: 3 }
    ]);
    const res = df.select([
        $df.col("v").sum().over("k").alias("s"),
        $df.col("v").mean().over("k").alias("m"),
        $df.col("v").count().over("k").alias("c")
    ]).toDicts() as any[];
    assertEqual(res[0].s, 6, "29.1 sum");
    assertApproxEqual(res[1].m, 2, 1e-9, "29.2 mean");
    assertEqual(res[2].c, 3, "29.3 count");
});

/** 30. Predicate pushdown: withColumns(...over()).filter(...) */
test("30. Predicate pushdown: withColumns(...over()).filter(...)", () => {
    const df = $df.dataFrame([
        { g: "A", v: 10 },
        { g: "A", v: 20 },
        { g: "B", v: 100 },
        { g: "B", v: 5 }
    ]);
    const res = df
        .withColumns({ grp_sum: $df.col("v").sum().over("g") })
        .filter($df.col("v").lt(50))
        .sort({ by: "v" })
        .toDicts() as any[];
    assertEqual(res.length, 3, "30.1 length after filter");
    assertDeepEqual(
        res.map((r) => [r.v, r.grp_sum]),
        [[5, 105], [10, 30], [20, 30]],
        "30.2 grp_sum computed before filter"
    );
});

/** 31. Expr reuse across DataFrames of different sizes */
test("31. Expr reuse across DataFrames of different sizes", () => {
    const winExpr = $df.col("v").sum().over("g").alias("grp_sum");
    const small = $df.dataFrame([{ g: "A", v: 1 }, { g: "A", v: 2 }]);
    const large = $df.dataFrame([
        { g: "A", v: 10 },
        { g: "B", v: 20 },
        { g: "A", v: 30 },
        { g: "B", v: 40 }
    ]);
    const smallRes = small.select([winExpr]).toDicts() as any[];
    const largeRes = large.select([winExpr]).toDicts() as any[];
    assertDeepEqual(smallRes.map((r) => r.grp_sum), [3, 3], "31.1 small df");
    assertDeepEqual(largeRes.map((r) => r.grp_sum), [40, 60, 40, 60], "31.2 large df");
});

/** 32. Idempotency: repeated evaluation yields identical results */
test("32. Idempotency: repeated evaluation yields identical results", () => {
    const df = $df.dataFrame([
        { g: "A", v: 10 },
        { g: "B", v: 20 },
        { g: "A", v: 30 }
    ]);
    const expr = $df.col("v").sum().over("g").alias("s");
    const r1 = df.select([expr]).toDicts() as any[];
    const r2 = df.select([expr]).toDicts() as any[];
    assertDeepEqual(r1, r2, "32.1 idempotent");
});

/** 33. Special column names (spaces, dots, unicode, pipe) */
test("33. Special column names (spaces, dots, unicode, pipe)", () => {
    const df = $df.dataFrame([
        { "grp name.1|🔑": "x", "val (USD)": 10 },
        { "grp name.1|🔑": "x", "val (USD)": 25 },
        { "grp name.1|🔑": "y", "val (USD)": 5 }
    ]);
    const res = df.select([
        $df.col("val (USD)").sum().over("grp name.1|🔑").alias("s")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.s), [35, 35, 5], "33.1 special column names");
});

/** 34. Sort followed by over() */
test("34. Sort followed by over()", () => {
    const df = $df.dataFrame([
        { g: "B", v: 50 },
        { g: "A", v: 20 },
        { g: "B", v: 10 },
        { g: "A", v: 10 }
    ]);
    const res = df
        .sort({ by: "v" })
        .select([
            $df.col("g"),
            $df.col("v"),
            $df.col("v").cumSum().over("g").alias("cs")
        ])
        .toDicts() as any[];
    assertDeepEqual(
        res.map((r) => [r.g, r.v, r.cs]),
        [["B", 10, 10], ["A", 10, 10], ["A", 20, 30], ["B", 50, 60]],
        "34.1 cumSum after sort"
    );
});

/** 35. 10,000-row dataset stress test */
test("35. 10,000-row dataset stress test", () => {
    const g: string[] = new Array(10000);
    const v: number[] = new Array(10000);
    for (let i = 0; i < 10000; i++) {
        g[i] = `g${i % 100}`;
        v[i] = Math.floor(i / 100) + 1;
    }
    const df = $df.dataFrame({ g, v });
    const res = df.select([
        $df.col("v").sum().over("g").alias("s"),
        $df.col("v").count().over("g").alias("c")
    ]).toDicts() as any[];
    assertEqual(res.length, 10000, "35.1 length");
    for (const idx of [0, 3333, 6666, 9999]) {
        assertEqual(res[idx].s, 5050, `35.2 sum at row ${idx}`);
        assertEqual(res[idx].c, 100, `35.3 count at row ${idx}`);
    }
});

/** 36. Prototype property name traps ("hasOwnProperty", "valueOf", "isPrototypeOf", "prototype") */
test("36. Prototype property name traps (\"hasOwnProperty\", \"valueOf\", \"isPrototypeOf\", \"prototype\")", () => {
    const df = $df.dataFrame([
        { k: "hasOwnProperty", v: 10 },
        { k: "valueOf", v: 20 },
        { k: "isPrototypeOf", v: 30 },
        { k: "prototype", v: 40 },
        { k: "hasOwnProperty", v: 5 },
        { k: "valueOf", v: 15 }
    ]);
    const res = df.select([$df.col("v").sum().over("k").alias("s")]).toDicts() as any[];
    assertDeepEqual(
        res.map((r) => r.s),
        [15, 35, 30, 40, 15, 35],
        "36.1 prototype property keys"
    );
});

/** 37. Type-distinct partition keys (1 vs "1", true vs "true") - currently coerced to same key */
test("37. Type-distinct partition keys (1 vs \"1\", true vs \"true\") - currently coerced to same key", () => {
    const df = $df.dataFrame([
        { k: 1 as any, v: 10 },
        { k: "1" as any, v: 100 },
        { k: 1 as any, v: 20 },
        { k: "1" as any, v: 200 },
        { k: true as any, v: 3 },
        { k: "true" as any, v: 30 }
    ]);
    const res = df.select([$df.col("v").sum().over("k").alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, 330, "37.1 numeric 1 and string '1' coerced together");
    assertEqual(res[1].s, 330, "37.2 string '1' row 1");
    assertEqual(res[2].s, 330, "37.3 numeric 1 row 2");
    assertEqual(res[3].s, 330, "37.4 string '1' row 3");
    assertEqual(res[4].s, 33, "37.5 boolean true and string 'true' coerced together");
    assertEqual(res[5].s, 33, "37.6 string 'true'");
});

/** 38. Multiple .over() with different partition keys in the same withColumns() */
test("38. Multiple .over() with different partition keys in the same withColumns()", () => {
    const df = $df.dataFrame([
        { d: "A", r: "x", v: 10 },
        { d: "A", r: "y", v: 20 },
        { d: "B", r: "x", v: 30 },
        { d: "B", r: "y", v: 40 }
    ]);
    const res = df.withColumns({
        d_sum: $df.col("v").sum().over("d"),
        r_sum: $df.col("v").sum().over("r"),
        dr_cnt: $df.col("v").count().over(["d", "r"])
    }).toDicts() as any[];
    assertDeepEqual(res.map((r) => [r.d_sum, r.r_sum, r.dr_cnt]), [
        [30, 40, 1],
        [30, 60, 1],
        [70, 40, 1],
        [70, 60, 1]
    ], "38.1 multiple over() in withColumns");
});

/** 39. Chained lag().lag().over("g") (double lag within partition) */
test("39. Chained lag().lag().over(\"g\") (double lag within partition)", () => {
    const df = $df.dataFrame([
        { g: "A", v: 10 },
        { g: "B", v: 100 },
        { g: "A", v: 20 },
        { g: "B", v: 200 },
        { g: "A", v: 30 },
        { g: "A", v: 40 }
    ]);
    const res = df.select([
        $df.col("g"),
        $df.col("v"),
        $df.col("v").lag(1).lag(1).over("g").alias("lag2")
    ]).toDicts() as any[];
    assertEqual(res[0].lag2, null, "39.1 A0");
    assertEqual(res[1].lag2, null, "39.2 B0");
    assertEqual(res[2].lag2, null, "39.3 A1");
    assertEqual(res[3].lag2, null, "39.4 B1");
    assertEqual(res[4].lag2, 10, "39.5 A2");
    assertEqual(res[5].lag2, 20, "39.6 A3");
});

/** 40. filter() before select() with .over() */
test("40. filter() before select() with .over()", () => {
    const df = $df.dataFrame([
        { g: "A", v: 10, keep: true },
        { g: "A", v: 100, keep: false },
        { g: "A", v: 20, keep: true },
        { g: "B", v: 50, keep: true },
        { g: "B", v: 200, keep: false }
    ]);
    const res = df
        .filter($df.col("keep").eq(true))
        .select([
            $df.col("g"),
            $df.col("v"),
            $df.col("v").sum().over("g").alias("filtered_sum")
        ])
        .toDicts() as any[];
    assertEqual(res.length, 3, "40.1 length");
    assertDeepEqual(
        res.map((r) => [r.g, r.v, r.filtered_sum]),
        [["A", 10, 30], ["A", 20, 30], ["B", 50, 50]],
        "40.2 over computed on filtered rows only"
    );
});

/** 41. Missing partition column error message check */
test("41. Missing partition column error message check", () => {
    const df = $df.dataFrame([{ a: 1, b: 2 }]);
    let errMsg = "";
    try {
        df.select([$df.col("b").sum().over("missing_col")]);
    } catch (e: unknown) {
        assert(e instanceof Error, "41.1 throws Error instance");
        errMsg = (e as Error).message;
    }
    assert(errMsg.includes("missing_col"), `41.2 message includes column name: ${errMsg}`);
});

/** 42. Infinity and -Infinity numeric partition keys */
test("42. Infinity and -Infinity numeric partition keys", () => {
    const df = $df.dataFrame([
        { k: Infinity, v: 10 },
        { k: -Infinity, v: 100 },
        { k: Infinity, v: 20 },
        { k: -Infinity, v: 200 }
    ]);
    const res = df.select([$df.col("v").sum().over("k").alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.s), [30, 300, 30, 300], "42.1 Infinity / -Infinity keys");
});

/** 43. Composite partition keys with null, NaN, and -0 */
test("43. Composite partition keys with null, NaN, and -0", () => {
    const df = $df.dataFrame([
        { g1: null as number | null, g2: NaN, v: 1 },
        { g1: null as number | null, g2: NaN, v: 2 },
        { g1: -0, g2: 1, v: 10 },
        { g1: 0, g2: 1, v: 20 }
    ]);
    const res = df.select([
        $df.col("v").sum().over(["g1", "g2"]).alias("s")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.s), [3, 3, 30, 30], "43.1 composite null/NaN/-0 keys");
});

/** 44. first, last, min, max, nUnique over interleaved groups */
test("44. first, last, min, max, nUnique over interleaved groups", () => {
    const df = $df.dataFrame([
        { g: "A", v: 20 },
        { g: "B", v: 5 },
        { g: "A", v: 10 },
        { g: "B", v: 5 },
        { g: "A", v: 20 }
    ]);
    const res = df.select([
        $df.col("v").first().over("g").alias("fst"),
        $df.col("v").last().over("g").alias("lst"),
        $df.col("v").min().over("g").alias("mn"),
        $df.col("v").max().over("g").alias("mx"),
        $df.col("v").nUnique().over("g").alias("nu")
    ]).toDicts() as any[];
    assertDeepEqual(res[0], { fst: 20, lst: 20, mn: 10, mx: 20, nu: 2 }, "44.1 group A row 0");
    assertDeepEqual(res[1], { fst: 5, lst: 5, mn: 5, mx: 5, nu: 1 }, "44.2 group B row 1");
    assertDeepEqual(res[2], { fst: 20, lst: 20, mn: 10, mx: 20, nu: 2 }, "44.3 group A row 2");
    assertDeepEqual(res[3], { fst: 5, lst: 5, mn: 5, mx: 5, nu: 1 }, "44.4 group B row 3");
    assertDeepEqual(res[4], { fst: 20, lst: 20, mn: 10, mx: 20, nu: 2 }, "44.5 group A row 4");
});

/** 45. Single-element group mixed with multi-element group containing nulls */
test("45. Single-element group mixed with multi-element group containing nulls", () => {
    const df = $df.dataFrame([
        { g: "solo", v: null as number | null },
        { g: "multi", v: 10 },
        { g: "multi", v: null as number | null },
        { g: "multi", v: 30 }
    ]);
    const res = df.select([
        $df.col("v").sum().over("g").alias("s"),
        $df.col("v").mean().over("g").alias("m"),
        $df.col("v").count().over("g").alias("c")
    ]).toDicts() as any[];
    assertEqual(res[0].s, null, "45.1 solo null sum");
    assertEqual(res[0].m, null, "45.2 solo null mean");
    assertEqual(res[0].c, 0, "45.3 solo null count");
    assertEqual(res[1].s, 40, "45.4 multi sum");
    assertEqual(res[1].m, 20, "45.5 multi mean");
    assertEqual(res[1].c, 2, "45.6 multi count");
    assertEqual(res[2].s, 40, "45.7 multi null row sum");
    assertEqual(res[2].m, 20, "45.8 multi null row mean");
    assertEqual(res[2].c, 2, "45.9 multi null row count");
    assertEqual(res[3].s, 40, "45.10 multi row 3 sum");
    assertEqual(res[3].m, 20, "45.11 multi row 3 mean");
    assertEqual(res[3].c, 2, "45.12 multi row 3 count");
});

/** 46. Circular object as partition key (does not throw stack overflow) */
test("46. Circular object as partition key (does not throw stack overflow)", () => {
    const a: any = { id: 1 };
    a.self = a;
    const b: any = { id: 2 };
    b.self = b;
    const df = $df.dataFrame({ g: [a, b, a], v: [10, 20, 30] });
    const res = df.select([$df.col("v").sum().over("g").alias("s")]).toDicts() as any[];
    assertEqual(res.length, 3, "46.1 circular key row count");
    assert(typeof res[0].s === "number", "46.2 circular key produces numeric sum");
});

/** 47. Re-partitioning (.over("a").over("b")) uses the outermost partition */
test("47. Re-partitioning (.over(\"a\").over(\"b\")) uses the outermost partition", () => {
    const df = $df.dataFrame([
        { a: "x", b: 1, v: 10 },
        { a: "x", b: 2, v: 20 },
        { a: "y", b: 1, v: 30 }
    ]);
    const res = df.select([$df.col("v").sum().over("a").over("b").alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [40, 20, 40], "47.1 outermost .over('b') wins");
});

/** 48. Empty DataFrame with expression partition key returns 0 rows */
test("48. Empty DataFrame with expression partition key returns 0 rows", () => {
    const emptyDf = $df.dataFrame({ g: [] as number[], v: [] as number[] });
    const res = emptyDf.select([$df.col("v").sum().over($df.col("g").add(1)).alias("s")]).toDicts() as any[];
    assertEqual(res.length, 0, "48.1 empty df with expr partition key");
});

/** 49. Window expression with post-partition arithmetic referencing another column */
test("49. Window expression with post-partition arithmetic referencing another column", () => {
    const df = $df.dataFrame([
        { g: "A", v: 10, bonus: 1 },
        { g: "A", v: 20, bonus: 2 },
        { g: "B", v: 5, bonus: 3 }
    ]);
    const res = df.select([
        $df.col("v").sum().over("g").add($df.col("bonus")).alias("total")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.total), [31, 32, 8], "49.1 post-partition op referencing sibling col");
});

/** 50. Symbol values as partition keys */
test("50. Symbol values as partition keys", () => {
    const s1 = Symbol("g1");
    const s2 = Symbol("g2");
    const df = $df.dataFrame({ g: [s1, s2, s1] as any[], v: [1, 10, 2] });
    const res = df.select([$df.col("v").sum().over("g").alias("s")]).toDicts() as any[];
    assertEqual(res.length, 3, "50.1 symbol key row count");
    assert(typeof res[0].s === "number", "50.2 symbol key produces numeric sum");
});

/** 51. Synthetic key collision check: literal column "__part_0" alongside expr partition key */
test("51. Synthetic key collision check: literal column \"__part_0\" alongside expr partition key", () => {
    const df = $df.dataFrame({
        __part_0: ["x", "x", "y"],
        g: [1, 2, 1],
        v: [10, 20, 30]
    });
    const res = df.select([
        $df.col("v").sum().over(["__part_0", $df.col("g").add(0)]).alias("s")
    ]).toDicts() as any[];
    assertEqual(res.length, 3, "51.1 __part_0 column alongside expr key");
    assert(res.every(r => typeof r.s === "number"), "51.2 numeric sums returned");
});

/** 52. slice() (including empty slice) and empty filter() before over() */
test("52. slice() (including empty slice) and empty filter() before over()", () => {
    const df = $df.dataFrame([
        { g: "A", v: 100 },
        { g: "A", v: 10 },
        { g: "B", v: 20 },
        { g: "A", v: 30 },
        { g: "B", v: 200 }
    ]);
    const sliced = df.slice(1, 4).select([
        $df.col("v").sum().over("g").alias("s"),
        $df.col("v").cumSum().over("g").alias("cs"),
        $df.col("v").count().over("g").alias("c")
    ]).toDicts() as any[];
    assertDeepEqual(sliced.map((r) => r.s), [40, 20, 40], "52.1 slice excludes head/tail from sum");
    assertDeepEqual(sliced.map((r) => r.cs), [10, 20, 40], "52.2 slice cumSum");
    assertDeepEqual(sliced.map((r) => r.c), [2, 1, 2], "52.3 slice count");

    const emptySlice = df.slice(2, 2).select([$df.col("v").sum().over("g").alias("s")]);
    assertEqual(emptySlice.height, 0, "52.4 empty slice height");
    assertDeepEqual(emptySlice.columns, ["s"], "52.5 empty slice column name");

    const emptyFilt = df.filter($df.col("v").gt(999)).select([
        $df.col("v").sum().over("g").alias("s"),
        $df.col("v").cumSum().over("g").alias("cs"),
        $df.col("v").rowNumber().over("g").alias("rn")
    ]);
    assertEqual(emptyFilt.height, 0, "52.6 empty filter height");
    assertDeepEqual(emptyFilt.columns, ["s", "cs", "rn"], "52.7 empty filter columns");
});

/** 53. Non-aggregating window isolation across BOTH groups + strict null + shift(0/-1/oversized) */
test("53. Non-aggregating window isolation across BOTH groups + strict null + shift(0/-1/oversized)", () => {
    const df = $df.dataFrame([
        { g: "A", v: 2 },
        { g: "B", v: 10 },
        { g: "A", v: 3 },
        { g: "B", v: 5 },
        { g: "A", v: 1 },
        { g: "B", v: 20 }
    ]);
    const res = df.select([
        $df.col("v").cumProd().over("g").alias("cp"),
        $df.col("v").cumMin().over("g").alias("cmin"),
        $df.col("v").cumMax().over("g").alias("cmax"),
        $df.col("v").cumCount().over("g").alias("ccnt"),
        $df.col("v").shift(1).over("g").alias("sh1"),
        $df.col("v").shift(0).over("g").alias("sh0"),
        $df.col("v").shift(-1).over("g").alias("shm1"),
        $df.col("v").shift(10).over("g").alias("sh10"),
        $df.col("v").lag(1).over("g").alias("lg1"),
        $df.col("v").lead(1).over("g").alias("ld1"),
        $df.col("v").rank().over("g").alias("rk"),
        $df.col("v").rowNumber().over("g").alias("rn")
    ]).toDicts() as any[];

    assertDeepEqual([res[1].cp, res[3].cp, res[5].cp], [10, 50, 1000], "53.1 cumProd B");
    assertDeepEqual([res[1].cmin, res[3].cmin, res[5].cmin], [10, 5, 5], "53.2 cumMin B");
    assertDeepEqual([res[1].cmax, res[3].cmax, res[5].cmax], [10, 10, 20], "53.3 cumMax B");
    assertDeepEqual([res[1].ccnt, res[3].ccnt, res[5].ccnt], [1, 2, 3], "53.4 cumCount B");
    assert(Object.is(res[0].sh1, null) && Object.is(res[1].sh1, null), "53.5 shift(1) strict null");
    assertDeepEqual([res[3].sh1, res[5].sh1], [10, 5], "53.6 shift(1) B");
    assertDeepEqual([res[0].sh0, res[1].sh0, res[4].sh0, res[5].sh0], [2, 10, 1, 20], "53.7 shift(0)");
    assert(Object.is(res[4].shm1, null) && Object.is(res[5].shm1, null), "53.8 shift(-1) tail strict null");
    assertDeepEqual([res[0].shm1, res[2].shm1, res[1].shm1, res[3].shm1], [3, 1, 5, 20], "53.9 shift(-1) values");
    for (let i = 0; i < 6; i++) {
        assert(Object.is(res[i].sh10, null), `53.10 oversized shift(10) row ${i} strict null`);
    }
    assert(Object.is(res[1].lg1, null) && res[3].lg1 === 10 && res[5].lg1 === 5, "53.11 lag(1) B");
    assert(res[1].ld1 === 5 && res[3].ld1 === 20 && Object.is(res[5].ld1, null), "53.12 lead(1) B");
    assertDeepEqual([res[1].rk, res[3].rk, res[5].rk], [2, 1, 3], "53.13 rank B");
    assertDeepEqual([res[1].rn, res[3].rn, res[5].rn], [1, 2, 3], "53.14 rowNumber B");
});

/** 54. first/last/min/max/nUnique with distinct first != last and ALL rows asserted */
test("54. first/last/min/max/nUnique with distinct first != last and ALL rows asserted", () => {
    const df = $df.dataFrame([
        { g: "A", v: 20 },
        { g: "B", v: 5 },
        { g: "A", v: 10 },
        { g: "B", v: 15 },
        { g: "A", v: 30 }
    ]);
    const res = df.select([
        $df.col("v").first().over("g").alias("fst"),
        $df.col("v").last().over("g").alias("lst"),
        $df.col("v").min().over("g").alias("mn"),
        $df.col("v").max().over("g").alias("mx"),
        $df.col("v").nUnique().over("g").alias("nu")
    ]).toDicts() as any[];

    const expA = { fst: 20, lst: 30, mn: 10, mx: 30, nu: 3 };
    const expB = { fst: 5, lst: 15, mn: 5, mx: 15, nu: 2 };
    assertDeepEqual(res[0], expA, "54.1 A0");
    assertDeepEqual(res[1], expB, "54.2 B0");
    assertDeepEqual(res[2], expA, "54.3 A1");
    assertDeepEqual(res[3], expB, "54.4 B1");
    assertDeepEqual(res[4], expA, "54.5 A2");
});

/** 55. Duplicate partition columns, 3-column partition, and distinct group sums in multi-over */
test("55. Duplicate partition columns, 3-column partition, and distinct group sums in multi-over", () => {
    const df = $df.dataFrame([
        { d: "A", r: "x", z: 1, v: 10 },
        { d: "A", r: "y", z: 1, v: 20 },
        { d: "B", r: "x", z: 1, v: 40 },
        { d: "B", r: "x", z: 2, v: 80 },
        { d: "B", r: "x", z: 1, v: 160 }
    ]);
    const res = df.select([
        $df.col("v").sum().over("d").alias("d_sum"),
        $df.col("v").sum().over("r").alias("r_sum"),
        $df.col("v").sum().over(["d", "d"]).alias("dup_sum"),
        $df.col("v").sum().over(["d", "r", "z"]).alias("tri_sum"),
        $df.col("v").sum().over("d").add(5).alias("d_plus_5")
    ]).toDicts() as any[];

    assertDeepEqual(res.map((r) => r.d_sum), [30, 30, 280, 280, 280], "55.1 distinct d_sum");
    assertDeepEqual(res.map((r) => r.r_sum), [290, 20, 290, 290, 290], "55.2 distinct r_sum");
    assertDeepEqual(res.map((r) => r.dup_sum), [30, 30, 280, 280, 280], "55.3 duplicate partition key");
    assertDeepEqual(res.map((r) => r.tri_sum), [10, 20, 200, 80, 200], "55.4 3-column partition key");
    assertDeepEqual(res.map((r) => r.d_plus_5), [35, 35, 285, 285, 285], "55.5 post-over arithmetic distinct groups");
});

/** 56. Extra composite delimiter and null-sentinel collision traps (powers of 2) */
test("56. Extra composite delimiter and null-sentinel collision traps (powers of 2)", () => {
    const df = $df.dataFrame([
        { g1: "a\0b", g2: "c", v: 1 },
        { g1: "a", g2: "b\0c", v: 2 },
        { g1: "a\x1fb", g2: "c", v: 4 },
        { g1: "a", g2: "b\x1fc", v: 8 },
        { g1: "a,b", g2: "c", v: 16 },
        { g1: "a", g2: "b,c", v: 32 },
        { g1: "a::b", g2: "c", v: 64 },
        { g1: "a", g2: "b::c", v: 128 },
        { g1: 'a","b', g2: "c", v: 256 },
        { g1: "a", g2: 'b","c', v: 512 },
        { g1: null as string | null, g2: "a", v: 1024 },
        { g1: "", g2: "a", v: 2048 },
        { g1: "__NULL__", g2: "a", v: 4096 },
        { g1: "null", g2: "a", v: 8192 },
        { g1: null as string | null, g2: "a", v: 16384 }
    ]);
    const res = df.select([$df.col("v").sum().over(["g1", "g2"]).alias("s")]).toDicts() as any[];
    assertDeepEqual(
        res.map((r) => r.s),
        [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 17408, 2048, 4096, 8192, 17408],
        "56.1 composite delimiter and null-sentinel collisions"
    );
});

/** 57. Multi-column value expr, self-partition, $df.lit() over partition, and nested .over() */
test("57. Multi-column value expr, self-partition, $df.lit() over partition, and nested .over()", () => {
    const df = $df.dataFrame([
        { g: "A", sub: "x", a: 1, b: 10 },
        { g: "A", sub: "x", a: 2, b: 20 },
        { g: "A", sub: "y", a: 6, b: 30 },
        { g: "B", sub: "z", a: 10, b: 40 }
    ]);
    const res = df.select([
        $df.col("a").add($df.col("b")).sum().over("g").alias("ab_sum"),
        $df.col("g").count().over("g").alias("self_cnt"),
        $df.lit(1).sum().over("g").alias("lit_sum"),
        $df.col("a").sum().over("sub").mean().over("g").alias("nested")
    ]).toDicts() as any[];

    assertDeepEqual(res.map((r) => r.ab_sum), [69, 69, 69, 50], "57.1 multi-col expr inside over");
    assertDeepEqual(res.map((r) => r.self_cnt), [3, 3, 3, 1], "57.2 self-partition count");
    assertDeepEqual(res.map((r) => r.lit_sum), [3, 3, 3, 1], "57.3 lit(1).sum().over");
    assertDeepEqual(res.map((r) => r.nested), [4, 4, 4, 10], "57.4 nested over()");
});

/** 58. Sparse arrays in both partition key and value columns */
test("58. Sparse arrays in both partition key and value columns", () => {
    const k: (string | null)[] = new Array(4);
    k[1] = "a";
    k[3] = "a";
    const v: (number | null)[] = new Array(4);
    v[0] = 10;
    v[1] = 20;
    v[2] = 30;
    const res = $df.dataFrame({ k, v }).select([
        $df.col("v").sum().over("k").alias("s"),
        $df.col("v").count().over("k").alias("c")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.s), [40, 20, 40, 20], "58.1 sparse key/value sums");
    assertDeepEqual(res.map((r) => r.c), [2, 1, 2, 1], "58.2 sparse key/value counts");
});

/** 59. TypedArray subarray (non-zero byteOffset), Float32Array, and float special keys */
test("59. TypedArray subarray (non-zero byteOffset), Float32Array, and float special keys", () => {
    const backG = new Int32Array([9, 1, 2, 1, 9]);
    const backV = new Float32Array([100, 1.5, 2.5, 3.5, 200]);
    const subG = backG.subarray(1, 4);
    const subV = backV.subarray(1, 4);
    assert(subG.byteOffset > 0 && subV.byteOffset > 0, "59.1 subarrays have non-zero byteOffset");

    const res = $df.dataFrame({ g: subG, v: subV }).select([
        $df.col("v").sum().over("g").alias("s")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.s), [5, 2.5, 5], "59.2 Float32/Int32 subarray over");
    assertDeepEqual(Array.from(backG), [9, 1, 2, 1, 9], "59.3 backG immutable");
    assertDeepEqual(Array.from(backV), [100, 1.5, 2.5, 3.5, 200], "59.4 backV immutable");

    const dfSpecKey = $df.dataFrame({
        k: new Float64Array([0, -0, NaN, Infinity, NaN, -Infinity]),
        v: new Float64Array([1, 2, 4, 8, 16, 32])
    });
    assertDeepEqual(
        (dfSpecKey.select([$df.col("v").sum().over("k").alias("s")]).toDicts() as any[]).map((r) => r.s),
        [3, 3, 20, 8, 20, 32],
        "59.5 Float64Array special keys"
    );
});

/** 60. BigInt precision beyond MAX_SAFE_INTEGER, 0n/-0n, Date tz equivalence, and Invalid Date */
test("60. BigInt precision beyond MAX_SAFE_INTEGER, 0n/-0n, Date tz equivalence, and Invalid Date", () => {
    const dfBig = $df.dataFrame({
        k: [9007199254740992n, 9007199254740993n, 9007199254740992n, 0n, -0n],
        v: [1, 2, 4, 8, 16]
    });
    assertDeepEqual(
        (dfBig.select([$df.col("v").sum().over("k").alias("s")]).toDicts() as any[]).map((r) => r.s),
        [5, 2, 5, 24, 24],
        "60.1 BigInt >MAX_SAFE_INTEGER stays distinct, 0n/-0n match"
    );

    const dfDate = $df.dataFrame({
        d: [
            new Date("2025-01-01T00:00:00.000Z"),
            new Date("2025-01-01T01:00:00.000+01:00"),
            new Date(NaN),
            new Date("invalid")
        ],
        v: [1, 2, 4, 8]
    });
    assertDeepEqual(
        (dfDate.select([$df.col("v").sum().over("d").alias("s")]).toDicts() as any[]).map((r) => r.s),
        [3, 3, 12, 12],
        "60.2 Date timezone equivalence and Invalid Date grouping"
    );
});

/** 61. Default unaliased column name, simultaneous key+value overwrite, and cross-DF type reuse */
test("61. Default unaliased column name, simultaneous key+value overwrite, and cross-DF type reuse", () => {
    const df = $df.dataFrame([
        { g: "A", v: 10, keep: 1 },
        { g: "A", v: 20, keep: 2 },
        { g: "B", v: 50, keep: 3 }
    ]);
    const unaliased = df.select([$df.col("v").sum().over("g")]);
    assertEqual(unaliased.columns[0], "v", "61.1 default unaliased name matches value column");
    assertDeepEqual((unaliased.toDicts() as any[]).map((r) => r.v), [30, 30, 50], "61.2 unaliased values");

    const overwritten = df.withColumns({
        g: $df.col("g").count().over("g"),
        v: $df.col("v").sum().over("g")
    }).toDicts() as any[];
    assertDeepEqual(overwritten.map((r) => [r.g, r.v, r.keep]), [[2, 30, 1], [2, 30, 2], [1, 50, 3]], "61.3 simultaneous key and value overwrite");

    const expr = $df.col("v").sum().over("g").alias("s");
    assertDeepEqual(($df.dataFrame([{ g: "a", v: 1 }, { g: "b", v: 2 }, { g: "a", v: 3 }]).select([expr]).toDicts() as any[]).map((r) => r.s), [4, 2, 4], "61.4 reuse string key");
    assertDeepEqual(($df.dataFrame([{ g: 1, v: 10 }, { g: 2, v: 20 }, { g: 1, v: 30 }]).select([expr]).toDicts() as any[]).map((r) => r.s), [40, 20, 40], "61.5 reuse int key");
    assertEqual($df.dataFrame({ g: [] as number[], v: [] as number[] }).select([expr]).height, 0, "61.6 reuse empty df");
});

/** 62. Missing value col, missing expr-key col, and missing 2nd composite key col errors */
test("62. Missing value col, missing expr-key col, and missing 2nd composite key col errors", () => {
    const df = $df.dataFrame([{ g: "A", a: 1, b: 2 }]);
    const expectMissing = (fn: () => unknown, needle: string) => {
        let errMsg = "";
        try {
            fn();
        } catch (e: unknown) {
            assert(e instanceof Error, `62 throws Error for ${needle}`);
            errMsg = (e as Error).message;
        }
        assert(errMsg.includes(needle), `62 error cites '${needle}', got: ${errMsg}`);
    };

    expectMissing(() => df.select([$df.col("missing_val").sum().over("g")]), "missing_val");
    expectMissing(() => df.select([$df.col("a").sum().over($df.col("missing_expr_key").mod(2))]), "missing_expr_key");
    expectMissing(() => df.select([$df.col("a").sum().over(["g", "missing_part2"])]), "missing_part2");
});

/** 63. Plain-array source immutability and full 10,000-row verification with group-distinct sums + null group */
test("63. Plain-array source immutability and full 10,000-row verification with group-distinct sums + null group", () => {
    const srcG = ["A", "B", "A"];
    const srcV = [10, 20, 30];
    const dfSrc = $df.dataFrame({ g: srcG, v: srcV });
    assertDeepEqual((dfSrc.select([$df.col("v").sum().over("g").alias("s")]).toDicts() as any[]).map((r) => r.s), [40, 20, 40], "63.1 result");
    assertDeepEqual(srcG, ["A", "B", "A"], "63.2 srcG immutable");
    assertDeepEqual(srcV, [10, 20, 30], "63.3 srcV immutable");
    assertDeepEqual(dfSrc.toDicts(), [{ g: "A", v: 10 }, { g: "B", v: 20 }, { g: "A", v: 30 }], "63.4 df immutable");

    const N = 10000;
    const g: (string | null)[] = new Array(N);
    const v: number[] = new Array(N);
    for (let i = 0; i < N; i++) {
        const k = i % 100;
        g[i] = k === 99 ? null : `g${k}`;
        v[i] = Math.floor(i / 100) + 1 + k * 100;
    }
    const res = $df.dataFrame({ g, v }).select([
        $df.col("v").sum().over("g").alias("s"),
        $df.col("v").count().over("g").alias("c")
    ]).toDicts() as any[];
    assertEqual(res.length, N, "63.5 10k length");
    for (let i = 0; i < N; i++) {
        const k = i % 100;
        const expectedSum = 5050 + k * 10000;
        if (res[i].s !== expectedSum || res[i].c !== 100) {
            throw new Error(`63.6 mismatch at row ${i}: got (${res[i].s}, ${res[i].c}), expected (${expectedSum}, 100)`);
        }
    }
});

/** 64. All-null partition column across entire DataFrame (every row in a single null group) */
test("64. All-null partition column across entire DataFrame (every row in a single null group)", () => {
    const df = $df.dataFrame({
        g: [null, null, null] as (string | null)[],
        v: [10, 20, 30]
    });
    const res = df.withColumns($df.col("v").sum().over("g").alias("s")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.s), [60, 60, 60], "64.1 all-null partition column forms single group");
});
