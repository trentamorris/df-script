import type { DataFrame, GroupedData, RowRecord } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { $df } from "df-script";

interface TimeRow {
    ts: Date;
    group: string;
    val: number;
}

declare const df: DataFrame<TimeRow>;

/** 1. groupByDynamic returns GroupedData<TimeRow, "ts"> */
{
    const grouped = df.groupByDynamic("ts", { every: "1d" });
    type _Test1_GroupedType = Expect<Equal<typeof grouped, GroupedData<TimeRow, "ts">>>;
}

/** 2. groupByDynamic with groupBy option preserves T and K */
{
    const groupedBy = df.groupByDynamic("ts", { every: "1h", groupBy: "group" });
    type _Test2_GroupedWithGroupBy = Expect<Equal<typeof groupedBy, GroupedData<TimeRow, "ts">>>;
}

/** 3. Chaining groupByDynamic -> agg returns DataFrame<RowRecord> by default */
{
    const grouped = df.groupByDynamic("ts", { every: "1d" });
    const agged = grouped.agg($df.col("val").sum().alias("total"));
    type _Test3_AggResult = Expect<Equal<typeof agged, DataFrame<RowRecord>>>;
}

/** 4. Explicit generic U on agg preserves full output schema */
{
    const grouped = df.groupByDynamic("ts", { every: "1d" });
    const aggedTyped = grouped.agg<{ ts: Date; total: number }>($df.col("val").sum().alias("total"));
    type _Test4_AggTyped = Expect<Equal<typeof aggedTyped, DataFrame<{ ts: Date; total: number }>>>;
}

/** 5. Delegated aggregation method sum() returns DataFrame */
{
    const grouped = df.groupByDynamic("ts", { every: "1d" });
    const summed = grouped.sum();
    type _Test5_DelegatedSum = Expect<Equal<typeof summed, DataFrame<TimeRow>>>;
}

/** 6. Delegated aggregation method count() returns DataFrame */
{
    const grouped = df.groupByDynamic("ts", { every: "1d" });
    const counted = grouped.count();
    type _Test6_DelegatedCount = Expect<Equal<typeof counted, DataFrame<TimeRow>>>;
}

/** 7. Negative type tests */
{
    // @ts-expect-error - options with "every" is required
    df.groupByDynamic("ts");
}
