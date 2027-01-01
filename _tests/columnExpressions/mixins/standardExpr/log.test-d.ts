import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

testType("Returns ColumnExpr", () => {
    const res = numCol.log(10);
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<any>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.log().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.log(2).alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: invalid base string argument", () => {
    // @ts-expect-error - base must be number
    numCol.log("10");
});

testType("Negative: invalid base boolean argument", () => {
    // @ts-expect-error - base must be number
    numCol.log(true);
});

testType("Default base via undefined", () => {
    const res = numCol.log(undefined);
    type _Test6_Default = Expect<Equal<typeof res, ColumnExpr<any>>>;
});

testType("Works inside df.withColumns()", () => {
    const out = df.withColumns(numCol.log().alias("out"));
    type _Test7_WithColumns = Expect<Equal<typeof out, DataFrame<RowRecord>>>;
});

testType("Negative: too many arguments", () => {
    // @ts-expect-error - log accepts at most 1 argument
    numCol.log(10, 2);
});

testType("Negative: invalid base null argument", () => {
    // @ts-expect-error - base must be number
    numCol.log(null);
});

testType("Negative: invalid base object argument", () => {
    // @ts-expect-error - base must be number
    numCol.log({});
});
