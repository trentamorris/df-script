import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

testType("Namespace method exists on str", () => {
    const fn = colExpr.str.extractAll;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof colExpr.str.extractAll>>;
});

testType("Namespace property is accessible on ColumnExpr", () => {
    const ns = colExpr.str;
    type _Test2_Namespace = Expect<Equal<typeof ns, typeof colExpr.str>>;
});

testType("extractAll with RegExp returns ColumnExpr<string[]>", () => {
    const expr = colExpr.str.extractAll(/\d+/);
    type _Test3_RegExp = Expect<Equal<typeof expr, ColumnExpr<string[]>>>;
});

testType("extractAll with string pattern returns ColumnExpr<string[]>", () => {
    const expr = colExpr.str.extractAll("\\d+");
    type _Test4_String = Expect<Equal<typeof expr, ColumnExpr<string[]>>>;
});

testType("extractAll with groupIndex option returns ColumnExpr<string[]>", () => {
    const expr = colExpr.str.extractAll(/(\d+)/, { groupIndex: 1 });
    type _Test5_GroupIndex = Expect<Equal<typeof expr, ColumnExpr<string[]>>>;
});

testType("DataFrame select accepts extractAll expression", () => {
    const selected = df.select(colExpr.str.extractAll(/\d+/).alias("out"));
    type _Test6_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: invalid alias argument", () => {
    // @ts-expect-error - alias() requires a string
    colExpr.str.extractAll(/\d+/).alias(123);
});

testType("extractAll with string groupIndex option", () => {
    const expr = colExpr.str.extractAll(/(?<num>\d+)/, { groupIndex: "num" });
    type _Test8_StringGroupIndex = Expect<Equal<typeof expr, ColumnExpr<string[]>>>;
});

testType("Negative: ColumnExpr<string | RegExp> is not assignable to RegexPatternArg", () => {
    const patExpr = $df.col<string | RegExp>("p");
    // @ts-expect-error - RegexPatternArg does not accept ColumnExpr<string | RegExp>
    colExpr.str.extractAll(patExpr);
});

testType("Negative: invalid pattern argument", () => {
    // @ts-expect-error - pattern must be string, RegExp, or ColumnExpr<string | RegExp>
    colExpr.str.extractAll(123);
});

testType("Negative: invalid groupIndex option", () => {
    // @ts-expect-error - groupIndex must be number or string
    colExpr.str.extractAll(/(\d+)/, { groupIndex: true });
});
