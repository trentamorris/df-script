import type { DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";

interface BaseRow {
    a: number;
}

declare const df: DataFrame<BaseRow>;

testType("Default unstack without generic falls back to DataFrame<RowRecord> (no any leak)", () => {
    const unstackedDefault = df.unstack("a", { step: 2 });
    type _Test1_DefaultRowRecord = Expect<Equal<typeof unstackedDefault, DataFrame<RowRecord>>>;
});

testType("Default unstack .columns is string[]", () => {
    const unstackedDefault = df.unstack("a", { step: 2 });
    const colsDefault = unstackedDefault.columns;
    type _Test2_DefaultColumns = Expect<Equal<typeof colsDefault, string[]>>;
});

testType("Explicit generic U preserves unstacked schema", () => {
    const unstackedTyped = df.unstack<{ a_0: number; a_1: number | null }>("a", {
        step: 2,
        how: "vertical",
        fillValues: null
    });
    type _Test3_ExplicitSchema = Expect<Equal<
        typeof unstackedTyped,
        DataFrame<{ a_0: number; a_1: number | null }>
    >>;
});

testType("Negative type test: options with step is required", () => {
    // @ts-expect-error - options with step is required
    df.unstack("a");
});

testType("Negative type test: invalid \"how\" option", () => {
    // @ts-expect-error - invalid "how" option
    df.unstack("a", { step: 2, how: "diagonal" });
});
