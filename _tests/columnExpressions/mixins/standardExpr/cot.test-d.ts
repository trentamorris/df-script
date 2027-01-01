import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], g: ["x", "y"] });
const numCol = $df.col<number>("a");

testType("Signature returns ColumnExpr<number>", () => {
    const res = numCol.cot();
    type _Test1 = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.cot().alias("out");
    type _Test2 = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
});

testType("Supports chaining arithmetic methods", () => {
    const chained = numCol.cot().add(1);
    type _Test3 = Expect<Equal<typeof chained, ColumnExpr<number>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.cot().alias("out"));
    type _Test4 = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works inside df.withColumns()", () => {
    const withCol = df.withColumns(numCol.cot().alias("out"));
    type _Test5 = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Works inside .over()", () => {
    const windowed = numCol.cot().over("g").alias("out");
    type _Test6 = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
});

testType("Works with $df.lit()", () => {
    const litCot = $df.lit(1).cot();
    type _Test7 = Expect<Equal<typeof litCot, ColumnExpr<number>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - cot() takes 0 arguments
    numCol.cot("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - cot() takes 0 arguments
    numCol.cot(123);
});

testType("Negative: unexpected options object argument", () => {
    // @ts-expect-error - cot() takes 0 arguments
    numCol.cot({});
});
