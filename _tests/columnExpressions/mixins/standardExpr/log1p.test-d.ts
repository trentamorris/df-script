import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

testType("Returns ColumnExpr", () => {
    const res = numCol.log1p();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<any>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.log1p().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.log1p().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - log1p() takes 0 arguments
    numCol.log1p("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - log1p() takes 0 arguments
    numCol.log1p(123);
});

testType("Works inside df.withColumns(), filter(), and over()", () => {
    const wc = df.withColumns(numCol.log1p().alias("out"));
    type _Test6_WithColumns = Expect<Equal<typeof wc, DataFrame<RowRecord>>>;

    const flt = df.filter(numCol.log1p().gt(0));
    type _Test6_Filter = Expect<Equal<typeof flt, DataFrame<RowRecord>>>;

    const ov = numCol.log1p().over("a");
    type _Test6_Over = Expect<Equal<typeof ov, ColumnExpr<any>>>;
});

testType("Chaining with expm1() and sum()", () => {
    const chained = numCol.log1p().expm1().sum();
    type _Test7_Chain = Expect<Equal<typeof chained, ColumnExpr<any>>>;
});
