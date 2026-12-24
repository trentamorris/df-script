import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/toDate.test.ts...");

/** 1. toDate basic ISO date, null, & undefined */
{
    const df = $df.dataFrame([
        { iso_date: "2026-05-25" },
        { iso_date: null },
        { iso_date: undefined }
    ]);

    const res = df.select([$df.col("iso_date").str.toDate().alias("d")]).toDicts() as any[];
    if (res[0].d.toISOString() !== "2026-05-25T00:00:00.000Z") throw new Error("toDate failed");
    if (res[1].d !== null || res[2].d !== null) throw new Error("toDate null/undefined failed");
}

/** 2. Datetime strings are truncated to UTC midnight (dateOnly: true) */
{
    const df = $df.dataFrame([
        { s: "2026-05-25T14:30:15.123Z" },
        { s: "2026-05-25 12:00:00Z" }
    ]);

    const res = df.select([$df.col("s").str.toDate().alias("d")]).toDicts() as any[];
    if (res[0].d.toISOString() !== "2026-05-25T00:00:00.000Z") throw new Error("toDate truncation failed");
    if (res[1].d !== null && res[1].d.toISOString() !== "2026-05-25T00:00:00.000Z") throw new Error("toDate space-datetime truncation failed");
}

/** 3. Leap years & month/year boundaries */
{
    const df = $df.dataFrame([
        { s: "2024-02-29" }, // valid leap day
        { s: "2023-02-29" }, // invalid non-leap day
        { s: "1970-01-01" }, // Unix epoch
        { s: "1999-12-31" },
        { s: "2000-02-29" }  // century leap year
    ]);

    const res = df.select([$df.col("s").str.toDate().alias("d")]).toDicts() as any[];
    if (res[0].d.toISOString() !== "2024-02-29T00:00:00.000Z") throw new Error("Leap day 2024 failed");
    if (res[1].d !== null && res[1].d.toISOString() !== "2023-03-01T00:00:00.000Z") throw new Error("JS Date rollover for 2023-02-29 failed");
    if (res[2].d.toISOString() !== "1970-01-01T00:00:00.000Z") throw new Error("Epoch failed");
    if (res[3].d.toISOString() !== "1999-12-31T00:00:00.000Z") throw new Error("1999-12-31 failed");
    if (res[4].d.toISOString() !== "2000-02-29T00:00:00.000Z") throw new Error("Century leap day 2000 failed");
}

/** 4. Empty, whitespace, & invalid date strings return null */
{
    const df = $df.dataFrame([
        { s: "" },
        { s: "   " },
        { s: "not-a-date" },
        { s: "2026-13-01" },
        { s: "2026-02-32" }
    ]);

    const res = df.select([$df.col("s").str.toDate().alias("d")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        if (res[i].d !== null) throw new Error(`Invalid date row ${i} should be null, got: ${res[i].d}`);
    }
}

/** 5. Empty DataFrame, arr.eval(), & .over("g") */
{
    const emptyDf = $df.dataFrame({ s: [] as string[] });
    const emptyRes = emptyDf.select([$df.col("s").str.toDate().alias("d")]);
    if (emptyRes.height !== 0) throw new Error("Empty DataFrame failed");

    const arrDf = $df.dataFrame([
        { items: ["2026-01-01", null, "bad"] },
        { items: [] }
    ]);
    const arrRes = arrDf.select([
        $df.col("items").arr.eval($df.element().str.toDate()).alias("dates")
    ]).toDicts() as any[];
    if (arrRes[0].dates[0].toISOString() !== "2026-01-01T00:00:00.000Z" || arrRes[0].dates[1] !== null || arrRes[0].dates[2] !== null) {
        throw new Error("arr.eval toDate failed");
    }
    if (arrRes[1].dates.length !== 0) throw new Error("arr.eval empty failed");

    const winDf = $df.dataFrame([
        { g: "A", s: "2026-05-25" },
        { g: "B", s: null }
    ]);
    const winRes = winDf.select([$df.col("s").str.toDate().over("g").alias("d")]).toDicts() as any[];
    if (winRes.length !== 2 || winRes[1].d !== null) throw new Error("Window .over('g') failed");
}
