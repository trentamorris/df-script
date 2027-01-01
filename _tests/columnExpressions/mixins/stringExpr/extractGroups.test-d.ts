import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

testType("Namespace method exists on str", () => {
    const fn = colExpr.str.extractGroups;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof colExpr.str.extractGroups>>;
});

testType("Namespace property is accessible on ColumnExpr", () => {
    const ns = colExpr.str;
    type _Test2_Namespace = Expect<Equal<typeof ns, typeof colExpr.str>>;
});

testType("extractGroups returns ColumnExpr<unknown> for RegExp pattern", () => {
    const out = colExpr.str.extractGroups(/(?<k>\w+)/);
    type _Test3_RegExp = Expect<Equal<typeof out, ColumnExpr<unknown>>>;
});

testType("extractGroups returns ColumnExpr<unknown> for string pattern", () => {
    const out = colExpr.str.extractGroups("(?<k>\\w+)");
    type _Test4_String = Expect<Equal<typeof out, ColumnExpr<unknown>>>;
});

testType("DataFrame select accepts extractGroups result", () => {
    const selected = df.select(colExpr.str.extractGroups(/(\w+)/).alias("out"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: invalid alias argument", () => {
    // @ts-expect-error - alias() requires a string
    colExpr.str.extractGroups(/(\w+)/).alias(123);
});

testType("options param accepts empty object", () => {
    const out = colExpr.str.extractGroups(/(\w+)/, {});
    type _Test7_EmptyOpts = Expect<Equal<typeof out, ColumnExpr<unknown>>>;
});

testType("options param accepts asciiCaseInsensitive", () => {
    const out = colExpr.str.extractGroups("(\\w+)", { asciiCaseInsensitive: true });
    type _Test8_AsciiCase = Expect<Equal<typeof out, ColumnExpr<unknown>>>;
});

testType("options param accepts global", () => {
    const out = colExpr.str.extractGroups("(\\w+)", { global: true });
    type _Test9_Global = Expect<Equal<typeof out, ColumnExpr<unknown>>>;
});

testType("Negative: invalid pattern argument", () => {
    // @ts-expect-error - pattern must be string or RegExp
    colExpr.str.extractGroups(123);
});

testType("Negative: invalid option value", () => {
    // @ts-expect-error - asciiCaseInsensitive must be boolean
    colExpr.str.extractGroups("(\\w+)", { asciiCaseInsensitive: "yes" });
});
