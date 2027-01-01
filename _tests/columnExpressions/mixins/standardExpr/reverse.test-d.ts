import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");
const strCol = $df.col<string>("s");
const boolCol = $df.col<boolean>("b");

testType("Method exists on ColumnExpr", () => {
    const fn = numCol.reverse;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof numCol.reverse>>;
});

testType("Reverse on number column preserves ColumnExpr<number>", () => {
    const res = numCol.reverse();
    type _Test2_Number = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Reverse on string column preserves ColumnExpr<string>", () => {
    const res = strCol.reverse();
    type _Test3_String = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("Reverse on boolean column preserves ColumnExpr<boolean>", () => {
    const res = boolCol.reverse();
    type _Test4_Boolean = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});
