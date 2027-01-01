import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");
const bigintCol = $df.col<bigint>("b");

testType("Method exists on ColumnExpr", () => {
    const fn = numCol.rollingMax;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof numCol.rollingMax>>;
});

testType("Return type preserves ColumnExpr<number>", () => {
    const expr = numCol.rollingMax(2);
    type _Test2 = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});

testType("Return type preserves ColumnExpr<bigint>", () => {
    const expr = bigintCol.rollingMax(3);
    type _Test3 = Expect<Equal<typeof expr, ColumnExpr<bigint>>>;
});

testType("Parameter type is number", () => {
    type _Test4 = Expect<Equal<Parameters<typeof numCol.rollingMax>, [windowSize: number]>>;
});
