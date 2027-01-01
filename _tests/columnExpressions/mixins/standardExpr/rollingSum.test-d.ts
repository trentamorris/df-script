import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

testType("Method exists on ColumnExpr", () => {
    const fn = numCol.rollingSum;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof numCol.rollingSum>>;
});

testType("Returns ColumnExpr<number>", () => {
    const res = numCol.rollingSum(2);
    type _Test2_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.rollingSum(3).alias("r_sum");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.rollingSum(2).alias("r_sum"));
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: invalid windowSize string argument", () => {
    // @ts-expect-error - windowSize must be number
    numCol.rollingSum("2");
});

testType("Negative: missing required windowSize argument", () => {
    // @ts-expect-error - windowSize is required
    numCol.rollingSum();
});
