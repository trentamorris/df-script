import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/toTime.test.ts...");

/** 1. toTime basic behavior */
{
    const df = $df.dataFrame([
        { time_str: "14:30:15.123" },
        { time_str: null }
    ]);

    const res = df.select([$df.col("time_str").str.toTime().alias("t")]).toDicts() as any[];
    if (res[0].t !== "14:30:15.123") throw new Error("toTime failed");
    if (res[1].t !== null) throw new Error("toTime null failed");
}
