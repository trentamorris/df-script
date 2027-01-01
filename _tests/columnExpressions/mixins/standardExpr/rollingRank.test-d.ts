import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2, 3] });
const numCol = $df.col<number>("a");

testType("Method exists on ColumnExpr", () => {
    const fn = numCol.rollingRank;
    type _Test1_Exists = Expect<Equal<typeof fn, (windowSize: number) => ColumnExpr<number>>>;
});

testType("Return type is ColumnExpr<number>", () => {
    const expr = numCol.rollingRank(2);
    type _Test2_Return = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});

testType("Usable in select", () => {
    const res = df.select([numCol.rollingRank(2).alias("r")]);
    type _Test3_Select = Expect<Equal<typeof res, DataFrame<RowRecord>>>;
});

testType("Usable in withColumns", () => {
    const res = df.withColumns(numCol.rollingRank(3).alias("r"));
    type _Test4_WithColumns = Expect<Equal<typeof res, DataFrame<RowRecord>>>;
});

testType("Invalid windowSize type is rejected", () => {
    // @ts-expect-error windowSize must be a number
    numCol.rollingRank("2");
});
