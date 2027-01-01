import type { DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";

interface WideRow {
    id: number;
    q1: number;
    q2: number;
}

declare const df: DataFrame<WideRow>;

testType("Default unpivot without generic falls back to DataFrame<RowRecord> (no any leak)", () => {
    const unpivotedDefault = df.unpivot({ idVars: "id", valueVars: ["q1", "q2"] });
    type _Test1_DefaultRowRecord = Expect<Equal<typeof unpivotedDefault, DataFrame<RowRecord>>>;
});

testType("Default unpivot .columns is string[]", () => {
    const unpivotedDefault = df.unpivot({ idVars: "id", valueVars: ["q1", "q2"] });
    const colsDefault = unpivotedDefault.columns;
    type _Test2_DefaultColumns = Expect<Equal<typeof colsDefault, string[]>>;
});

testType("Explicit generic U preserves unpivoted schema", () => {
    const unpivotedTyped = df.unpivot<{ id: number; quarter: string; revenue: number }>({
        idVars: "id",
        valueVars: ["q1", "q2"],
        varName: "quarter",
        valueName: "revenue"
    });
    type _Test3_ExplicitSchema = Expect<Equal<
        typeof unpivotedTyped,
        DataFrame<{ id: number; quarter: string; revenue: number }>
    >>;
});

testType("Negative type test: invalid idVars key", () => {
    // @ts-expect-error - invalid idVars key
    df.unpivot({ idVars: "missing", valueVars: ["q1"] });
});

testType("Negative type test: invalid valueVars key", () => {
    // @ts-expect-error - invalid valueVars key
    df.unpivot({ idVars: "id", valueVars: ["missing"] });
});
