import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");
const strCol = $df.col<string>("s");

testType("Method exists on ColumnExpr", () => {
    const fn = numCol.rank;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof numCol.rank>>;
});

testType("Default rank returns ColumnExpr<number>", () => {
    const res = numCol.rank();
    type _Test2_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Dense rank option returns ColumnExpr<number>", () => {
    const res = numCol.rank({ dense: true });
    type _Test3_Dense = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Rank on string column returns ColumnExpr<number>", () => {
    const res = strCol.rank({ dense: false });
    type _Test4_String = Expect<Equal<typeof res, ColumnExpr<number>>>;
});
