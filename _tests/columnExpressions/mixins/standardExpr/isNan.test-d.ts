import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

testType("Returns ColumnExpr<boolean>", () => {
    const res = numCol.isNan();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Works on boolean ColumnExpr", () => {
    const res = boolCol.isNan();
    type _Test2_BoolReturn = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.isNan().alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<boolean>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.isNan().alias("out"));
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - isNan() takes 0 arguments
    numCol.isNan("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - isNan() takes 0 arguments
    numCol.isNan(123);
});
