import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

testType("Returns ColumnExpr", () => {
    const res = numCol.round(2);
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<any>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.round().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.round(2).alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: invalid decimals string argument", () => {
    // @ts-expect-error - decimals must be number
    numCol.round("2");
});

testType("Negative: invalid decimals boolean argument", () => {
    // @ts-expect-error - decimals must be number
    numCol.round(false);
});

testType("Returns ColumnExpr<number> explicitly", () => {
    const res = numCol.round();
    type _Test6_Default = Expect<Equal<typeof res, ColumnExpr<number>>>;
});
