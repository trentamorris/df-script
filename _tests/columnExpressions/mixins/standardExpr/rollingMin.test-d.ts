import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");
const strCol = $df.col<string>("s");
const boolCol = $df.col<boolean>("b");

testType("Method exists on ColumnExpr", () => {
    const fn = numCol.rollingMin;
    type _Test1_Exists = Expect<Equal<typeof fn, (windowSize: number) => ColumnExpr<number>>>;
});

testType("Preserves generic type T for number ColumnExpr", () => {
    const expr = numCol.rollingMin(3);
    type _Test2_Number = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});

testType("Preserves generic type T for string ColumnExpr", () => {
    const expr = strCol.rollingMin(2);
    type _Test3_String = Expect<Equal<typeof expr, ColumnExpr<string>>>;
});

testType("Preserves generic type T for boolean ColumnExpr", () => {
    const expr = boolCol.rollingMin(2);
    type _Test4_Boolean = Expect<Equal<typeof expr, ColumnExpr<boolean>>>;
});

testType("Chainable with alias and over", () => {
    const expr = numCol.rollingMin(2).over("grp").alias("r_min");
    type _Test5_Chain = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});
