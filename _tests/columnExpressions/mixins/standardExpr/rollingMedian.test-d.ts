import { $df } from "df-script";
import type { ColumnExpr, DataFrame } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [1, null] as (number | null)[] });
const numCol = $df.col<number>("a");
const nullableNumCol = $df.col<number | null>("b");

testType("Method exists on ColumnExpr", () => {
    const fn = numCol.rollingMedian;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof numCol.rollingMedian>>;
});

testType("Return type is ColumnExpr<number>", () => {
    const expr = numCol.rollingMedian(2);
    type _Test2_ReturnType = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});

testType("Nullable numeric column returns ColumnExpr<number>", () => {
    const expr = nullableNumCol.rollingMedian(2);
    type _Test3_Nullable = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});

testType("Aliasing preserves ColumnExpr<number>", () => {
    const expr = numCol.rollingMedian(3).alias("r_med");
    type _Test4_Alias = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});

testType("Usable inside df.select returning a DataFrame", () => {
    const res = df.select([$df.col("a").rollingMedian(2).alias("m")]);
    type _Test5_Select = Expect<Equal<typeof res extends DataFrame<any> ? true : false, true>>;
});
