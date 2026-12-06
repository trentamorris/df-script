import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/strptime.test.ts...");

/** 1. strptime basic behavior */
{
    const df = $df.dataFrame([
        { date_str: "2026-05-25 14:30:15" },
        { date_str: null }
    ]);

    const res = df.select([
        $df.col("date_str").str.strptime({ format: "%Y-%m-%d %H:%M:%S" }).alias("d")
    ]).toDicts() as any[];

    if (res[0].d.toISOString() !== "2026-05-25T14:30:15.000Z") throw new Error("strptime failed");
    if (res[1].d !== null) throw new Error("strptime null failed");
}
