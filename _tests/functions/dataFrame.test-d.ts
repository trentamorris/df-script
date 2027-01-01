import { $df, DataTypeRegistry } from "df-script";
import type { DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";

interface UserRow {
    id: number;
    name: string;
}

testType("Inferred from row array", () => {
    const fromRows = $df.dataFrame([{ id: 1, name: "Alice" }]);
    type _Test = Expect<Equal<typeof fromRows, DataFrame<{ id: number; name: string }>>>;
});

testType("Column dictionary without explicit generic falls back to RowRecord", () => {
    const fromCols = $df.dataFrame({ id: [1, 2], name: ["A", "B"] });
    type _Test = Expect<Equal<typeof fromCols, DataFrame<RowRecord>>>;
});

testType("Explicit generic T", () => {
    const explicit = $df.dataFrame<UserRow>([{ id: 1, name: "Alice" }]);
    type _Test = Expect<Equal<typeof explicit, DataFrame<UserRow>>>;
});

testType("Empty row array infers DataFrame<never>", () => {
    const emptyRows = $df.dataFrame([]);
    type _Test = Expect<Equal<typeof emptyRows, DataFrame<never>>>;
});

testType("With explicit schema", () => {
    const withSchema = $df.dataFrame<UserRow>({ id: [1], name: ["Alice"] }, { id: DataTypeRegistry.Int32 });
    type _Test = Expect<Equal<typeof withSchema, DataFrame<UserRow>>>;
});

testType("Negative: primitive is not valid DataFrameDataArg", () => {
    // @ts-expect-error - primitive is not valid DataFrameDataArg
    $df.dataFrame(123);
});

testType("Negative: string is not valid DataFrameDataArg", () => {
    // @ts-expect-error - string is not valid DataFrameDataArg
    $df.dataFrame("invalid");
});

testType("Negative: invalid schema type", () => {
    // @ts-expect-error - invalid schema type
    $df.dataFrame([{ id: 1 }], { id: "not_a_datatype" });
});
