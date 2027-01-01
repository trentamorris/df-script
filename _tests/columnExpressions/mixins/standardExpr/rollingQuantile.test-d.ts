import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");
const strCol = $df.col<string>("s");

testType("Method exists on ColumnExpr with expected signature", () => {
    const fn = numCol.rollingQuantile;
    type _Test1_Exists = Expect<Equal<typeof fn, (quantile: number, windowSize: number) => ColumnExpr<number>>>;
});

testType("Returns ColumnExpr<number> for number column", () => {
    const expr = numCol.rollingQuantile(0.5, 2);
    type _Test2_Number = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});

testType("Returns ColumnExpr<number> regardless of source generic type", () => {
    const expr = strCol.rollingQuantile(0.25, 3);
    type _Test3_AlwaysNumber = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});

testType("Chainable with alias and over", () => {
    const expr = numCol.rollingQuantile(0.9, 4).over("grp").alias("r_q");
    type _Test4_Chain = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});
