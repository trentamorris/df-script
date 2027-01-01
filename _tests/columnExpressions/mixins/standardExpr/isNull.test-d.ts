import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false], c: ["x", "y"] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");
const strCol = $df.col<string>("c");

testType("Return type is ColumnExpr<boolean>", () => {
    const res = numCol.isNull();
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Return type on boolean column", () => {
    const res = boolCol.isNull();
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Return type on string column", () => {
    const res = strCol.isNull();
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.isNull().alias("out");
    type _Test = Expect<Equal<typeof aliased, ColumnExpr<boolean>>>;
});

testType("Supports chaining with over()", () => {
    const win = numCol.isNull().over("g");
    type _Test = Expect<Equal<typeof win, ColumnExpr<boolean>>>;
});

testType("Supports chaining with not()", () => {
    const negated = numCol.isNull().not();
    type _Test = Expect<Equal<typeof negated, ColumnExpr<boolean>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.isNull().alias("out"));
    type _Test = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works inside df.withColumns()", () => {
    const withCol = df.withColumns(numCol.isNull().alias("out"));
    type _Test = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Works inside df.filter()", () => {
    const filtered = df.filter(numCol.isNull());
    type _Test = Expect<Equal<typeof filtered, DataFrame<RowRecord>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - isNull() takes 0 arguments
    boolCol.isNull("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - isNull() takes 0 arguments
    numCol.isNull(123);
});

testType("Negative: unexpected object argument", () => {
    // @ts-expect-error - isNull() takes 0 arguments
    strCol.isNull({});
});
