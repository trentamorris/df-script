import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], s: ["x", "y"] });
const numCol = $df.col<number>("a");
const strCol = $df.col<string>("s");

testType("Method exists on ColumnExpr", () => {
    const fn = numCol.isIn;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof numCol.isIn>>;
});

testType("Returns ColumnExpr<boolean> for numeric array", () => {
    const res = numCol.isIn([1, 2, 3]);
    type _Test2_Return = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Returns ColumnExpr<boolean> for string array", () => {
    const res = strCol.isIn(["x", "y"]);
    type _Test3_ReturnStr = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Accepts ColumnExpr as values argument", () => {
    const res = numCol.isIn($df.col("a"));
    type _Test4_ExprArg = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.isIn([1]).alias("in_list");
    type _Test5_Alias = Expect<Equal<typeof aliased, ColumnExpr<boolean>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.isIn([1]).alias("in_list"));
    type _Test6_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: missing argument", () => {
    // @ts-expect-error - isIn() requires 1 argument
    numCol.isIn();
});

testType("Negative: too many arguments", () => {
    // @ts-expect-error - isIn() accepts only 1 argument
    numCol.isIn([1, 2], true);
});
