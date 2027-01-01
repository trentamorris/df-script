import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

testType("Namespace method exists on str", () => {
    const fn = colExpr.str.lenBytes;
    type _Test1_Exists = Expect<Equal<typeof fn, () => ColumnExpr<number>>>;
});

testType("Return type of lenBytes() is ColumnExpr<number>", () => {
    const expr = colExpr.str.lenBytes();
    type _Test2_Return = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});

testType("Namespace property is accessible on ColumnExpr", () => {
    const ns = colExpr.str;
    type _Test3_Namespace = Expect<Equal<typeof ns, typeof colExpr.str>>;
});

testType("DataFrame select accepts lenBytes() expression", () => {
    const selected = df.select(colExpr.str.lenBytes().alias("out"));
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Chaining arithmetic on lenBytes() preserves ColumnExpr<number>", () => {
    const chained = colExpr.str.lenBytes().add(1);
    type _Test5_Chain = Expect<Equal<typeof chained, ColumnExpr<number>>>;
});

testType("Negative: lenBytes() takes no arguments", () => {
    // @ts-expect-error - lenBytes() accepts 0 arguments
    colExpr.str.lenBytes("invalid");
});

testType("Negative: invalid alias argument", () => {
    // @ts-expect-error - alias() requires a string
    colExpr.str.lenBytes().alias(123);
});
