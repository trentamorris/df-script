import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/toDate.test.ts...");

/** 1. toDate basic behavior */
{
    const df = $df.dataFrame([
        { iso_date: "2026-05-25" },
        { iso_date: null }
    ]);

    const res = df.select([$df.col("iso_date").str.toDate().alias("d")]).toDicts() as any[];
    if (res[0].d.toISOString() !== "2026-05-25T00:00:00.000Z") throw new Error("toDate failed");
    if (res[1].d !== null) throw new Error("toDate null failed");
}
