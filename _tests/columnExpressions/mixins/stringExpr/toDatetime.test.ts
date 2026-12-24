import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/toDatetime.test.ts...");

/** 1. toDatetime basic ISO datetime, null, & undefined */
{
    const df = $df.dataFrame([
        { iso_datetime: "2026-05-25T14:30:15.123Z" },
        { iso_datetime: null },
        { iso_datetime: undefined }
    ]);

    const res = df.select([$df.col("iso_datetime").str.toDatetime().alias("dt")]).toDicts() as any[];
    if (res[0].dt.toISOString() !== "2026-05-25T14:30:15.123Z") throw new Error("toDatetime failed");
    if (res[1].dt !== null || res[2].dt !== null) throw new Error("toDatetime null/undefined failed");
}

/** 2. Timezone offsets, Z suffix, & date-only strings */
{
    const df = $df.dataFrame([
        { s: "2026-05-25T14:30:00+02:00" },
        { s: "2026-05-25T14:30:00-05:00" },
        { s: "2026-05-25" }
    ]);

    const res = df.select([$df.col("s").str.toDatetime().alias("dt")]).toDicts() as any[];
    if (res[0].dt.toISOString() !== "2026-05-25T12:30:00.000Z") throw new Error("Positive offset failed");
    if (res[1].dt.toISOString() !== "2026-05-25T19:30:00.000Z") throw new Error("Negative offset failed");
    if (res[2].dt.toISOString() !== "2026-05-25T00:00:00.000Z") throw new Error("Date-only failed");
}

/** 3. Leap years & sub-millisecond / epoch boundaries */
{
    const df = $df.dataFrame([
        { s: "2024-02-29T23:59:59.999Z" },
        { s: "2023-02-29T12:00:00Z" },
        { s: "1970-01-01T00:00:00.000Z" }
    ]);

    const res = df.select([$df.col("s").str.toDatetime().alias("dt")]).toDicts() as any[];
    if (res[0].dt.toISOString() !== "2024-02-29T23:59:59.999Z") throw new Error("Leap datetime failed");
    if (res[1].dt !== null && res[1].dt.toISOString() !== "2023-03-01T12:00:00.000Z") throw new Error("JS Date rollover for 2023-02-29 failed");
    if (res[2].dt.getTime() !== 0) throw new Error("Epoch datetime failed");
}

/** 4. Empty, whitespace, & invalid datetime strings return null */
{
    const df = $df.dataFrame([
        { s: "" },
        { s: "   " },
        { s: "not-a-datetime" },
        { s: "2026-05-25T25:00:00Z" },
        { s: "2026-05-25T12:60:00Z" }
    ]);

    const res = df.select([$df.col("s").str.toDatetime().alias("dt")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        if (res[i].dt !== null) throw new Error(`Invalid datetime row ${i} should be null, got: ${res[i].dt}`);
    }
}

/** 5. Empty DataFrame, arr.eval(), & .over("g") */
{
    const emptyDf = $df.dataFrame({ s: [] as string[] });
    const emptyRes = emptyDf.select([$df.col("s").str.toDatetime().alias("dt")]);
    if (emptyRes.height !== 0) throw new Error("Empty DataFrame failed");

    const arrDf = $df.dataFrame([
        { items: ["2026-01-01T10:00:00Z", null, "bad"] },
        { items: [] }
    ]);
    const arrRes = arrDf.select([
        $df.col("items").arr.eval($df.element().str.toDatetime()).alias("dts")
    ]).toDicts() as any[];
    if (arrRes[0].dts[0].toISOString() !== "2026-01-01T10:00:00.000Z" || arrRes[0].dts[1] !== null || arrRes[0].dts[2] !== null) {
        throw new Error("arr.eval toDatetime failed");
    }
    if (arrRes[1].dts.length !== 0) throw new Error("arr.eval empty failed");

    const winDf = $df.dataFrame([
        { g: "A", s: "2026-05-25T14:30:00Z" },
        { g: "B", s: null }
    ]);
    const winRes = winDf.select([$df.col("s").str.toDatetime().over("g").alias("dt")]).toDicts() as any[];
    if (winRes.length !== 2 || winRes[1].dt !== null) throw new Error("Window .over('g') failed");
}
