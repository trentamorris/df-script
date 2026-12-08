import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/mean.test.ts...");

/** 1. mean basic behavior */
{
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }]);
    const res = df.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    if (res[0].m !== 20) throw new Error("mean failed");
}

/** 2. mean skips NaN and null when valid values exist */
{
    // NaN edge cases: NaN values are skipped like missing values in mean
    const dfNaN = $df.dataFrame([{ val: 10 }, { val: NaN }, { val: 20 }, { val: null }, { val: 30 }]);
    const resNaN = dfNaN.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    if (resNaN[0].m !== 20) throw new Error("mean with NaN failed: " + resNaN[0].m);
}

/** 3. mean with all NaNs returns null */
{
    const dfAllNaN = $df.dataFrame([{ val: NaN }, { val: NaN }]);
    const resAllNaN = dfAllNaN.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    if (resAllNaN[0].m !== null) throw new Error("mean with all NaNs should be null: " + resAllNaN[0].m);
}

/** 4. mean with NaN and null returns null */
{
    const dfNaNAndNull = $df.dataFrame([{ val: NaN }, { val: null }]);
    const resNaNAndNull = dfNaNAndNull.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    if (resNaNAndNull[0].m !== null) throw new Error("mean with NaN and null should be null: " + resNaNAndNull[0].m);
}

/** 5. Grouped mean with NaNs */
{
    const dfGroupNaN = $df.dataFrame([
        { group: "A", val: 10 },
        { group: "A", val: NaN },
        { group: "A", val: 30 },
        { group: "B", val: NaN },
        { group: "B", val: null },
    ]);
    const resGroupNaN = dfGroupNaN.groupBy("group").agg($df.col("val").mean().alias("m")).toDicts() as any[];
    const aRow = resGroupNaN.find(r => r.group === "A");
    const bRow = resGroupNaN.find(r => r.group === "B");
    if (aRow.m !== 20) throw new Error("grouped mean with NaN failed: " + aRow.m);
    if (bRow.m !== null) throw new Error("grouped mean with all NaN/null failed: " + bRow.m);
}
