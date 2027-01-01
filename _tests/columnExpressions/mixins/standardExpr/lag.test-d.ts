import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

testType("Method exists on ColumnExpr", () => {
    const fn = numCol.lag;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof numCol.lag>>;
});

testType("Return type preserves column type", () => {
    const numLag = numCol.lag();
    const boolLag = boolCol.lag(2, { fillValue: false });
    type _Test2_Num = Expect<Equal<typeof numLag, ColumnExpr<number>>>;
    type _Test2_Bool = Expect<Equal<typeof boolLag, ColumnExpr<boolean>>>;
});

testType("Chaining with alias and over", () => {
    const chained = numCol.lag(1, { fillValue: 0 }).over("a").alias("prev");
    type _Test3_Chain = Expect<Equal<typeof chained, ColumnExpr<number>>>;
});
