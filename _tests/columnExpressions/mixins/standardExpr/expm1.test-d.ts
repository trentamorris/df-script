import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");

testType("Signature takes zero arguments", () => {
    type _Test1_Sig = Expect<Equal<Parameters<typeof numCol.expm1>, []>>;
});

testType("Returns ColumnExpr<number>", () => {
    const res = numCol.expm1();
    type _Test2_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.expm1().alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
});

testType("Supports chaining with arithmetic methods", () => {
    const chained = numCol.expm1().add(1);
    type _Test4_Chained = Expect<Equal<typeof chained, ColumnExpr<number>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.expm1().alias("out"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works inside df.withColumns()", () => {
    const updated = df.withColumns(numCol.expm1().alias("out"));
    type _Test6_WithColumns = Expect<Equal<typeof updated, DataFrame<RowRecord>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - expm1() takes 0 arguments
    numCol.expm1("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - expm1() takes 0 arguments
    numCol.expm1(123);
});

testType("Negative: unexpected options object", () => {
    // @ts-expect-error - expm1() takes 0 arguments
    numCol.expm1({});
});
