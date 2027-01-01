import type { DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";

interface MatrixRow {
    a: number;
    b: number;
}

declare const df: DataFrame<MatrixRow>;

testType("Default transpose without generic falls back to DataFrame<RowRecord> (no any leak)", () => {
    const transposedDefault = df.transpose();
    type _Test1_DefaultRowRecord = Expect<Equal<typeof transposedDefault, DataFrame<RowRecord>>>;
});

testType("Default transpose .columns is string[]", () => {
    const transposedDefault = df.transpose();
    const colsDefault = transposedDefault.columns;
    type _Test2_DefaultColumns = Expect<Equal<typeof colsDefault, string[]>>;
});

testType("Explicit generic U preserves transposed schema", () => {
    const transposedTyped = df.transpose<{ column: string; row_0: number; row_1: number }>({
        includeHeader: true,
        headerName: "column",
        columnNames: ["row_0", "row_1"]
    });
    type _Test3_ExplicitSchema = Expect<Equal<
        typeof transposedTyped,
        DataFrame<{ column: string; row_0: number; row_1: number }>
    >>;
});

testType("Negative type tests", () => {
    // @ts-expect-error - includeHeader must be a boolean
    df.transpose({ includeHeader: "yes" });
});
