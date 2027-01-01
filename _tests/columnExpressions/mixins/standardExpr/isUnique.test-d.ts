import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false], c: ["x", "y"] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");
const strCol = $df.col<string>("c");

testType("Return type is ColumnExpr<boolean>", () => {
    const res = numCol.isUnique();
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Return type on boolean column", () => {
    const res = boolCol.isUnique();
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Return type on string column", () => {
    const res = strCol.isUnique();
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.isUnique().alias("out");
    type _Test = Expect<Equal<typeof aliased, ColumnExpr<boolean>>>;
});

testType("Supports chaining with over()", () => {
    const win = numCol.isUnique().over("g");
    type _Test = Expect<Equal<typeof win, ColumnExpr<boolean>>>;
});

testType("Supports chaining with not()", () => {
    const negated = numCol.isUnique().not();
    type _Test = Expect<Equal<typeof negated, ColumnExpr<boolean>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.isUnique().alias("out"));
    type _Test = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works inside df.withColumns()", () => {
    const withCol = df.withColumns(numCol.isUnique().alias("out"));
    type _Test = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Works inside df.filter()", () => {
    const filtered = df.filter(numCol.isUnique());
    type _Test = Expect<Equal<typeof filtered, DataFrame<RowRecord>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - isUnique() takes 0 arguments
    boolCol.isUnique("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - isUnique() takes 0 arguments
    numCol.isUnique(123);
});

testType("Negative: unexpected object argument", () => {
    // @ts-expect-error - isUnique() takes 0 arguments
    strCol.isUnique({});
});
