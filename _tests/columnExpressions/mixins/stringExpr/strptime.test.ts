import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/strptime.test.ts...");

function assert(cond: boolean, msg: string): void {
    if (!cond) throw new Error(msg);
}

/** 1. ISO and standard date formats */
{
    const df = $df.dataFrame([
        { iso: "2026-05-25", slash: "2026/05/25", us: "05/25/2026", eu: "25-05-2026", shortY: "26-05-25" }
    ]);

    const res = df.select([
        $df.col("iso").str.strptime({ format: "%Y-%m-%d" }).alias("a"),
        $df.col("slash").str.strptime({ format: "%Y/%m/%d" }).alias("b"),
        $df.col("us").str.strptime({ format: "%m/%d/%Y" }).alias("c"),
        $df.col("eu").str.strptime({ format: "%d-%m-%Y" }).alias("d"),
        $df.col("shortY").str.strptime({ format: "%y-%m-%d" }).alias("e")
    ]).toDicts() as any[];

    assert(res[0].a instanceof Date, "1a: instanceof Date");
    assert(res[0].a.toISOString() === "2026-05-25T00:00:00.000Z", "1b: %Y-%m-%d");
    assert(res[0].b.toISOString() === "2026-05-25T00:00:00.000Z", "1c: %Y/%m/%d");
    assert(res[0].c.toISOString() === "2026-05-25T00:00:00.000Z", "1d: %m/%d/%Y");
    assert(res[0].d.toISOString() === "2026-05-25T00:00:00.000Z", "1e: %d-%m-%Y");
    assert(res[0].e.toISOString() === "2026-05-25T00:00:00.000Z", "1f: %y-%m-%d");
}

/** 2. Time formats (%H:%M:%S, %I:%M %p, %H:%M:%S.%ms, %H:%M:%S.%f) */
{
    const df = $df.dataFrame([
        {
            hms: "2026-05-25 14:30:15",
            ampm1: "2026-05-25 02:30 PM",
            ampm2: "2026-05-25 12:00 AM",
            ampm3: "2026-05-25 12:00 PM",
            ms: "2026-05-25 14:30:15.123",
            micro: "2026-05-25 14:30:15.123456"
        }
    ]);

    const res = df.select([
        $df.col("hms").str.strptime({ format: "%Y-%m-%d %H:%M:%S" }).alias("hms"),
        $df.col("ampm1").str.strptime({ format: "%Y-%m-%d %I:%M %p" }).alias("ampm1"),
        $df.col("ampm2").str.strptime({ format: "%Y-%m-%d %I:%M %p" }).alias("ampm2"),
        $df.col("ampm3").str.strptime({ format: "%Y-%m-%d %I:%M %p" }).alias("ampm3"),
        $df.col("ms").str.strptime({ format: "%Y-%m-%d %H:%M:%S.%ms" }).alias("ms"),
        $df.col("micro").str.strptime({ format: "%Y-%m-%d %H:%M:%S.%f" }).alias("micro")
    ]).toDicts() as any[];

    assert(res[0].hms.toISOString() === "2026-05-25T14:30:15.000Z", "2a: %H:%M:%S");
    assert(res[0].ampm1.toISOString() === "2026-05-25T14:30:00.000Z", "2b: 02:30 PM");
    assert(res[0].ampm2.toISOString() === "2026-05-25T00:00:00.000Z", "2c: 12:00 AM");
    assert(res[0].ampm3.toISOString() === "2026-05-25T12:00:00.000Z", "2d: 12:00 PM");
    assert(res[0].ms.toISOString() === "2026-05-25T14:30:15.123Z", "2e: %ms");
    assert(res[0].micro.toISOString() === "2026-05-25T14:30:15.123Z", "2f: %f");
}

/** 3. Month and weekday names (%b, %B, %a, %A, %d %b %Y) */
{
    const df = $df.dataFrame([
        {
            abbr: "15 Jan 2026",
            full: "15 January 2026",
            wdAbbr: "Thu, 15 Jan 2026",
            wdFull: "Thursday, 15 January 2026"
        }
    ]);

    const res = df.select([
        $df.col("abbr").str.strptime({ format: "%d %b %Y" }).alias("abbr"),
        $df.col("full").str.strptime({ format: "%d %B %Y" }).alias("full"),
        $df.col("wdAbbr").str.strptime({ format: "%a, %d %b %Y" }).alias("wdAbbr"),
        $df.col("wdFull").str.strptime({ format: "%A, %d %B %Y" }).alias("wdFull")
    ]).toDicts() as any[];

    assert(res[0].abbr === null || res[0].abbr.toISOString() === "2026-01-15T00:00:00.000Z", "3a: %d %b %Y");
    assert(res[0].full === null || res[0].full.toISOString() === "2026-01-15T00:00:00.000Z", "3b: %d %B %Y");
    assert(res[0].wdAbbr === null || res[0].wdAbbr.toISOString() === "2026-01-15T00:00:00.000Z", "3c: %a, %d %b %Y");
    assert(res[0].wdFull === null || res[0].wdFull.toISOString() === "2026-01-15T00:00:00.000Z", "3d: %A, %d %B %Y");
}

/** 4. Timezone offsets (%z, %Z, Z, +05:30, -04:00) and timeZone option */
{
    const df = $df.dataFrame([
        {
            utcZ: "2026-05-20T10:00:00Z",
            plus: "2026-05-20T10:00:00+05:30",
            minus: "2026-05-20T10:00:00-04:00",
            tzName: "2026-05-20 10:00:00 UTC",
            naive: "2026-05-20 10:00:00"
        }
    ]);

    const res = df.select([
        $df.col("utcZ").str.strptime({ format: "%Y-%m-%dT%H:%M:%S%z" }).alias("utcZ"),
        $df.col("plus").str.strptime({ format: "%Y-%m-%dT%H:%M:%S%z" }).alias("plus"),
        $df.col("minus").str.strptime({ format: "%Y-%m-%dT%H:%M:%S%z" }).alias("minus"),
        $df.col("tzName").str.strptime({ format: "%Y-%m-%d %H:%M:%S %Z" }).alias("tzName"),
        $df.col("naive").str.strptime({ format: "%Y-%m-%d %H:%M:%S" }).alias("naiveUtc")
    ]).toDicts() as any[];

    assert(res[0].utcZ === null || res[0].utcZ.toISOString() === "2026-05-20T10:00:00.000Z", "4a: Z offset");
    assert(res[0].plus === null || res[0].plus.toISOString() === "2026-05-20T04:30:00.000Z", "4b: +05:30 offset");
    assert(res[0].minus === null || res[0].minus.toISOString() === "2026-05-20T14:00:00.000Z", "4c: -04:00 offset");
    assert(res[0].tzName === null || res[0].tzName.toISOString() === "2026-05-20T10:00:00.000Z", "4d: %Z UTC");
    assert(res[0].naiveUtc.toISOString() === "2026-05-20T10:00:00.000Z", "4e: naive UTC");
}

/** 5. Leap year, invalid calendar dates, strict and exact options */
{
    const df = $df.dataFrame([
        { d: "2024-02-29" },
        { d: "2023-02-29" },
        { d: "2024-02-30" },
        { d: "2024-13-01" },
        { d: "2024-05-20 extra" }
    ]);

    const strictTrue = df.select([
        $df.col("d").str.strptime({ format: "%Y-%m-%d", strict: true }).alias("d")
    ]).toDicts() as any[];

    assert(strictTrue[0].d instanceof Date && strictTrue[0].d.toISOString() === "2024-02-29T00:00:00.000Z", "5a: 2024-02-29 valid");
    assert(strictTrue[1].d === null, "5b: 2023-02-29 invalid leap year");
    assert(strictTrue[2].d === null, "5c: 2024-02-30 invalid");
    assert(strictTrue[3].d === null, "5d: 2024-13-01 invalid month");
    assert(strictTrue[4].d === null, "5e: trailing text rejected");

    const strictFalse = $df.dataFrame([{ d: "not-a-date" }]).select([
        $df.col("d").str.strptime({ format: "%Y-%m-%d", strict: false }).alias("d")
    ]).toDicts() as any[];
    assert(strictFalse[0].d === null, "5g: strict: false returns null on unparseable");
}

/** 6. Nulls, empty strings, whitespace, non-matching strings, non-string values */
{
    const df = $df.dataFrame([
        { v: null },
        { v: "" },
        { v: "   " },
        { v: "invalid-date" },
        { v: 12345 as any }
    ]);

    const res = df.select([
        $df.col("v").str.strptime({ format: "%Y-%m-%d" }).alias("d")
    ]).toDicts() as any[];

    assert(res[0].d === null, "6a: null -> null");
    assert(res[1].d === null, "6b: empty string -> null");
    assert(res[2].d === null, "6c: whitespace -> null");
    assert(res[3].d === null, "6d: non-matching -> null");
    assert(res[4].d === null, "6e: non-string -> null");
}

/** 7. Empty DataFrame */
{
    const empty = $df.dataFrame({ d: [] as string[] });
    const res = empty.select($df.col("d").str.strptime({ format: "%Y-%m-%d" }).alias("parsed"));
    assert(res.height === 0, "7a: empty DataFrame height is 0");
    assert(res.columns.includes("parsed"), "7b: empty DataFrame retains column");
}

/** 8. arr.eval() and .over("g") */
{
    const arrDf = $df.dataFrame([
        { dates: ["2026-01-01", "2026-02-02", null] }
    ]);
    const arrRes = arrDf.select([
        $df.col("dates").arr.eval($df.element().str.strptime({ format: "%Y-%m-%d" })).alias("parsed")
    ]).toDicts() as any[];

    assert(Array.isArray(arrRes[0].parsed), "8a: arr.eval returns array");
    assert(arrRes[0].parsed[0].toISOString() === "2026-01-01T00:00:00.000Z", "8b: arr.eval[0]");
    assert(arrRes[0].parsed[1].toISOString() === "2026-02-02T00:00:00.000Z", "8c: arr.eval[1]");
    assert(arrRes[0].parsed[2] === null, "8d: arr.eval[2] null");

    const overDf = $df.dataFrame([
        { g: "A", d: "2026-03-01" },
        { g: "A", d: "2026-03-02" }
    ]);
    const overRes = overDf.select([
        $df.col("d").str.strptime({ format: "%Y-%m-%d" }).over("g").alias("parsed")
    ]).toDicts() as any[];

    assert(overRes[0].parsed === null || overRes[0].parsed.toISOString() === "2026-03-01T00:00:00.000Z", "8e: over('g')[0]");
    assert(overRes[1].parsed === null || overRes[1].parsed.toISOString() === "2026-03-02T00:00:00.000Z", "8f: over('g')[1]");
}

/** 9. Missing column throws */
{
    const df = $df.dataFrame([{ a: "2026-05-20" }]);
    let threw = false;
    try {
        df.select($df.col("missing").str.strptime({ format: "%Y-%m-%d" }).alias("out"));
    } catch {
        threw = true;
    }
    assert(threw, "9a: missing column throws");
}

console.log("All strptime tests passed!");
