import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello%20world"], g: ["a"] });
const colExpr = $df.col<string>("s");

testType("Namespace method exists on str", () => {
    const fn = colExpr.str.decodeUriComponent;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof colExpr.str.decodeUriComponent>>;
});

testType("Return type is ColumnExpr<string>", () => {
    const dec = colExpr.str.decodeUriComponent();
    type _Test2_Return = Expect<Equal<typeof dec, ColumnExpr<string>>>;
});

testType("Zero-arg signature check", () => {
    const fn = colExpr.str.decodeUriComponent;
    type _Test3_Sig = Expect<Equal<typeof fn, () => ColumnExpr<string>>>;
});

testType("DataFrame select accepts decodeUriComponent()", () => {
    const selected = df.select(colExpr.str.decodeUriComponent().alias("dec"));
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("DataFrame withColumns accepts decodeUriComponent()", () => {
    const updated = df.withColumns(colExpr.str.decodeUriComponent().alias("dec"));
    type _Test5_WithColumns = Expect<Equal<typeof updated, DataFrame<RowRecord>>>;
});

testType("over() returns ColumnExpr<string>", () => {
    const win = colExpr.str.decodeUriComponent().over("g");
    type _Test6_Over = Expect<Equal<typeof win, ColumnExpr<string>>>;
});

testType("Round-trip chaining returns ColumnExpr<string>", () => {
    const rt = colExpr.str.encodeUriComponent().str.decodeUriComponent();
    type _Test7_Chain = Expect<Equal<typeof rt, ColumnExpr<string>>>;
});

testType("Negative: decodeUriComponent takes no arguments", () => {
    // @ts-expect-error - decodeUriComponent() expects 0 arguments
    colExpr.str.decodeUriComponent(true);
});

testType("Negative: invalid alias argument", () => {
    // @ts-expect-error - alias() requires a string
    colExpr.str.decodeUriComponent().alias(123);
});
