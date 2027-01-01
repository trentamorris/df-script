import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");
const strCol = $df.col<string>("b");
const boolCol = $df.col<boolean>("c");

testType("Method exists on ColumnExpr", () => {
    const fn = numCol.alias;
    type _Test1_Exists = Expect<Equal<typeof fn, (name: string) => ColumnExpr<number>>>;
});

testType("Preserves generic type parameter on ColumnExpr<number>", () => {
    const res = numCol.alias("num_alias");
    type _Test2_Number = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Preserves generic type parameter on ColumnExpr<string>", () => {
    const res = strCol.alias("str_alias");
    type _Test3_String = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("Preserves generic type parameter on ColumnExpr<boolean>", () => {
    const res = boolCol.alias("bool_alias");
    type _Test4_Bool = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Chained alias preserves type", () => {
    const res = numCol.alias("first").alias("second");
    type _Test5_Chain = Expect<Equal<typeof res, ColumnExpr<number>>>;
});
