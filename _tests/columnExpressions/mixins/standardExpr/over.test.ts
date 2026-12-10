import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/over.test.ts...");

function assert(cond: boolean, msg: string) {
    if (!cond) throw new Error(msg);
}

/** 1. over basic behavior */
{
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
}

/** 2. Interleaved / non-contiguous groups (row-order preservation) */
{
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
}

/** 3. Empty DataFrame */
{
    const empty = $df.dataFrame({ dept: [] as string[], salary: [] as number[] });
    const emptyRes = empty.select([
        $df.col("dept"),
        $df.col("salary").sum().over("dept").alias("s")
    ]).toDicts() as any[];
    assert(emptyRes.length === 0, "3.1 empty df");
}

/** 4. Single-row DataFrame */
{
    const single = $df.dataFrame([{ dept: "A", salary: 42 }]);
    const singleRes = single.select([
        $df.col("salary").sum().over("dept").alias("s"),
        $df.col("salary").mean().over("dept").alias("m"),
        $df.col("salary").count().over("dept").alias("c")
    ]).toDicts() as any[];
    assert(singleRes.length === 1, "4.1 single row len");
    assert(singleRes[0].s === 42 && singleRes[0].m === 42 && singleRes[0].c === 1, "4.2 single row vals");
}

/** 5. All unique groups (1 row per group) */
{
    const uniq = $df.dataFrame([
        { k: "x", v: 1 },
        { k: "y", v: 2 },
        { k: "z", v: 3 }
    ]);
    const uniqRes = uniq.select([$df.col("v").sum().over("k").alias("s")]).toDicts() as any[];
    assert(uniqRes[0].s === 1 && uniqRes[1].s === 2 && uniqRes[2].s === 3, "5.1 unique groups");
}

/** 6. Single global group */
{
    const same = $df.dataFrame([
        { k: "all", v: 10 },
        { k: "all", v: 20 },
        { k: "all", v: 30 }
    ]);
    const sameRes = same.select([$df.col("v").sum().over("k").alias("s")]).toDicts() as any[];
    assert(sameRes[0].s === 60 && sameRes[1].s === 60 && sameRes[2].s === 60, "6.1 single global group");
}

/** 7. Empty partition list (.over([])) */
{
    const uniq = $df.dataFrame([
        { k: "x", v: 1 },
        { k: "y", v: 2 },
        { k: "z", v: 3 }
    ]);
    const emptyOverRes = uniq.select([$df.col("v").sum().over([]).alias("s")]).toDicts() as any[];
    assert(emptyOverRes.length === 1 && emptyOverRes[0].s === 6, "7.1 over([]) global");
}

/** 8. Multiple partition columns (.over(["dept", "role"])) */
{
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
}

/** 9. Nulls & undefined in partition keys */
{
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
}

/** 10. All-null value columns */
{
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
}

/** 11. String key traps ("__proto__", "constructor", "toString", "", " ") */
{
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
}

/** 12. Numeric key edge cases (-0 vs 0, NaN) */
{
    const numDf = $df.dataFrame([
        { k: -0, v: 10 },
        { k: 0, v: 20 },
        { k: NaN, v: 30 },
        { k: NaN, v: 40 }
    ]);
    const numRes = numDf.select([$df.col("v").sum().over("k").alias("s")]).toDicts() as any[];
    assert(numRes[0].s === 30 && numRes[1].s === 30, "12.1 -0 vs 0 grouped together");
    assert(numRes[2].s === 70 && numRes[3].s === 70, "12.2 NaN grouped together");
}

/** 13. Date, plain object, and array partition keys */
{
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
}

/** 14. Non-aggregating window expressions (cumSum, cumProd, cumMin, cumMax, cumCount, shift, lag, lead, rank, rowNumber) */
{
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
}

/** 15. Non-agg, non-window identity fallback with .over() */
{
    const df = $df.dataFrame([
        { g: "A", v: 10 },
        { g: "B", v: 20 }
    ]);
    const res = df.select([
        $df.col("v").over("g").alias("ident")
    ]).toDicts() as any[];
    assert(res[0].ident === 10 && res[1].ident === 20, "9.1 identity fallback");
}

/** 16. Compound arithmetic before and after .over() (sub, add, mul, etc.) */
{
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
}

/** 17. Multiple .over() with different partition keys in the same projection */
{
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
}

/** 18. Using .over() inside .filter(), .withColumns(), and .select() */
{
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
}

/** 19. Expression-based partition keys (.over($df.col("n").mod(2)), mixed [string, IExpr]), boolean & BigInt partition keys */
{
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
}

/** 20. TypedArray columns (Float64Array, Int32Array) & immutability */
{
    const f64 = new Float64Array([1.5, 2.5, 3.5]);
    const i32 = new Int32Array([1, 2, 1]);
    const df = $df.dataFrame({ g: i32, v: f64 });
    const res = df.select([
        $df.col("v").sum().over("g").alias("s")
    ]).toDicts() as any[];
    assert(res[0].s === 5 && res[1].s === 2.5 && res[2].s === 5, "14.1 TypedArray over");
    assert(f64[0] === 1.5 && f64[1] === 2.5 && f64[2] === 3.5, "14.2 original Float64Array immutable");
    assert(i32[0] === 1 && i32[1] === 2 && i32[2] === 1, "14.3 original Int32Array immutable");
}

/** 21. Missing partition column throws */
{
    const df = $df.dataFrame([{ a: 1, b: 2 }]);
    let threw = false;
    try {
        df.select([$df.col("b").sum().over("nonexistent")]);
    } catch {
        threw = true;
    }
    assert(threw, "15.1 missing partition column throws");
}

/** 22. Z-score & % of group total */
{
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
}

/** 23. Rolling window functions with .over("g") */
{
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
}

/** 24. EWM functions with .over("g") */
{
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
    assert(Math.abs(res[1].em - 50) < 1e-9, "18.2 ewmMean B0");
    assert(Math.abs(res[2].em - 45.10204081632653) < 1e-9, "18.3 ewmMean A1");
    assert(Math.abs(res[3].em - 88.24761904761905) < 1e-9, "18.4 ewmMean B1");

    assert(Math.abs(res[0].es - 10) < 1e-9, "18.5 ewmSum A0");
    assert(Math.abs(res[1].es - 110) < 1e-9, "18.6 ewmSum B0");
    assert(Math.abs(res[2].es - 127.5) < 1e-9, "18.7 ewmSum A1");
    assert(Math.abs(res[3].es - 300) < 1e-9, "18.8 ewmSum B1");
}

/** 25. $df.when().then().otherwise() with .over() */
{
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
}

/** 26. Large-scale stress test (5,000 rows, 50 interleaved groups) */
{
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
}
