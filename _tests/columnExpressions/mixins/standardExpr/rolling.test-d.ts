import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");
const strCol = $df.col<string>("s");

testType("Method exists on ColumnExpr", () => {
    const fn = numCol.rolling;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof numCol.rolling>>;
});

testType("Default return type is ColumnExpr<unknown>", () => {
    const expr = numCol.rolling(2, numCol.sum());
    type _Test2 = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
});

testType("Explicit generic return type R is preserved", () => {
    const expr = numCol.rolling<number>(2, (vals) => vals.length);
    type _Test3 = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});

testType("Accepts RollingOptions object", () => {
    const expr = numCol.rolling<number>({ windowSize: 3 }, numCol.mean());
    type _Test4 = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});

testType("Accepts callback reducer on non-numeric ColumnExpr", () => {
    const expr = strCol.rolling<string>(2, (vals) => vals.join("-"));
    type _Test5 = Expect<Equal<typeof expr, ColumnExpr<string>>>;
});
