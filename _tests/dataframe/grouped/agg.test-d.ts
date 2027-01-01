import type { DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../testTypeHelper";
import { testType } from "../../testTypeHelper";
import { $df } from "df-script";

interface SalesRow {
    region: string;
    product: string;
    amount: number;
}

declare const df: DataFrame<SalesRow>;

testType("Default groupBy().agg() without generic falls back to DataFrame<RowRecord>", () => {
    const aggDefault = df.groupBy("region").agg($df.col("amount").sum().alias("total"));
    type _Test1_DefaultRowRecord = Expect<Equal<typeof aggDefault, DataFrame<RowRecord>>>;
});

testType("Explicit generic U on agg() preserves full aggregated schema", () => {
    const aggTyped = df.groupBy("region").agg<{ region: string; total: number }>(
        $df.col("amount").sum().alias("total")
    );
    type _Test2_ExplicitSchema = Expect<Equal<typeof aggTyped, DataFrame<{ region: string; total: number }>>>;
});

testType("Chaining agg() -> item() preserves exact scalar type", () => {
    const aggTyped = df.groupBy("region").agg<{ region: string; total: number }>(
        $df.col("amount").sum().alias("total")
    );
    const totalVal = aggTyped.item(0, "total");
    type _Test3_ChainedItem = Expect<Equal<typeof totalVal, number>>;
});

testType("Negative type test: invalid grouping key", () => {
    // @ts-expect-error - invalid grouping key
    df.groupBy("missing");
});

testType("Negative type test: invalid argument to agg()", () => {
    // @ts-expect-error - invalid argument to agg()
    df.groupBy("region").agg(123);
});
