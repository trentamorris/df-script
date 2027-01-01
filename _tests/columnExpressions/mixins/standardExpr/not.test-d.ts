import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false], g: ["x", "y"] });
const boolCol = $df.col<boolean>("b");

testType("Returns ColumnExpr", () => {
    const res = boolCol.not();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = boolCol.not().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<boolean>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(boolCol.not().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works inside df.withColumns()", () => {
    const withCol = df.withColumns(boolCol.not().alias("out"));
    type _Test4_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Works inside df.filter()", () => {
    const filtered = df.filter(boolCol.not());
    type _Test5_Filter = Expect<Equal<typeof filtered, DataFrame<RowRecord>>>;
});

testType("Supports chaining with over()", () => {
    const windowed = boolCol.not().over("g");
    type _Test6_Over = Expect<Equal<typeof windowed, ColumnExpr<boolean>>>;
});

testType("Supports chaining with not(), and(), or()", () => {
    const chained = boolCol.not().not().and(boolCol).or(boolCol.not());
    type _Test7_Chain = Expect<Equal<typeof chained, ColumnExpr<boolean>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - not() takes 0 arguments
    boolCol.not("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - not() takes 0 arguments
    boolCol.not(123);
});

testType("Negative: unexpected boolean argument", () => {
    // @ts-expect-error - not() takes 0 arguments
    boolCol.not(true);
});

testType("Non-boolean column returns ColumnExpr<boolean>", () => {
    const res = $df.col<number>("a").not();
    type _Test11_NumCol = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("$df.lit(true).not() returns ColumnExpr<boolean>", () => {
    const res = $df.lit(true).not();
    type _Test12_Lit = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Untyped $df.col(\"val\").not() returns ColumnExpr<boolean>", () => {
    const res = $df.col("val").not();
    type _Test13_Untyped = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});
