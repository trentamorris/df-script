import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const nullableNumCol = $df.col<number | null>("a");

testType("Returns ColumnExpr<number>", () => {
    const res = numCol.radians();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.radians().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.radians().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works inside df.withColumns()", () => {
    const updated = df.withColumns(numCol.radians().alias("out"));
    type _Test4_WithColumns = Expect<Equal<typeof updated, DataFrame<RowRecord>>>;
});

testType("Works with nullable numeric column", () => {
    const res = nullableNumCol.radians();
    type _Test5_Nullable = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - radians() takes 0 arguments
    numCol.radians("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - radians() takes 0 arguments
    numCol.radians(123);
});

testType("Negative: unexpected object argument", () => {
    // @ts-expect-error - radians() takes 0 arguments
    numCol.radians({});
});
