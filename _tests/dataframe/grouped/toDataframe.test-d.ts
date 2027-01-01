import type { DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../testTypeHelper";
import { testType } from "../../testTypeHelper";

interface SalesRow {
    region: string;
    product: string;
    amount: number;
}

declare const df: DataFrame<SalesRow>;

testType("Default toDataframe() without generic falls back to DataFrame<RowRecord>", () => {
    const keysDefault = df.groupBy("region").toDataframe();
    type _Test1_DefaultRowRecord = Expect<Equal<typeof keysDefault, DataFrame<RowRecord>>>;
});

testType("Explicit generic U on toDataframe() preserves group key schema", () => {
    const keysTyped = df.groupBy(["region", "product"]).toDataframe<{ region: string; product: string }>();
    type _Test2_ExplicitSchema = Expect<Equal<typeof keysTyped, DataFrame<{ region: string; product: string }>>>;
});

testType("Chaining toDataframe() -> item() preserves exact scalar type", () => {
    const keysTyped = df.groupBy(["region", "product"]).toDataframe<{ region: string; product: string }>();
    const regionVal = keysTyped.item(0, "region");
    type _Test3_ChainedItem = Expect<Equal<typeof regionVal, string>>;
});

testType("Negative type tests", () => {
    // @ts-expect-error - toDataframe() takes no arguments
    df.groupBy("region").toDataframe("unexpected");
});
