import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

testType("Namespace method exists on str", () => {
    const fn = colExpr.str.containsAny;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof colExpr.str.containsAny>>;
});

testType("Return type with string array is ColumnExpr<boolean>", () => {
    const expr = colExpr.str.containsAny(["a", "b"]);
    type _Test2_ReturnBool = Expect<Equal<typeof expr, ColumnExpr<boolean>>>;
});

testType("Return type with RegExp array is ColumnExpr<boolean>", () => {
    const expr = colExpr.str.containsAny([/a/, /b/i]);
    type _Test3_ReturnBoolRegex = Expect<Equal<typeof expr, ColumnExpr<boolean>>>;
});

testType("Return type with mixed string and RegExp array is ColumnExpr<boolean>", () => {
    const expr = colExpr.str.containsAny(["a", /b/]);
    type _Test4_ReturnBoolMixed = Expect<Equal<typeof expr, ColumnExpr<boolean>>>;
});

testType("DataFrame select accepts containsAny expression", () => {
    const selected = df.select(colExpr.str.containsAny(["he"]).alias("out"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: non-array argument is rejected", () => {
    // @ts-expect-error - containsAny() requires an array of patterns
    colExpr.str.containsAny("hello");
});

testType("Negative: invalid alias argument", () => {
    // @ts-expect-error - alias() requires a string
    colExpr.str.containsAny(["a"]).alias(123);
});
