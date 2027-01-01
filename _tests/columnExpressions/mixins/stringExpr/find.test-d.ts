import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

testType("Namespace method exists on str", () => {
    const fn = colExpr.str.find;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof colExpr.str.find>>;
});

testType("find() with string pattern returns ColumnExpr<number | null>", () => {
    const res = colExpr.str.find("hello");
    type _Test2_StringPat = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
});

testType("find() with RegExp pattern returns ColumnExpr<number | null>", () => {
    const res = colExpr.str.find(/hello/i);
    type _Test3_RegExpPat = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
});

testType("find() with options object returns ColumnExpr<number | null>", () => {
    const res = colExpr.str.find("hello", { literal: true, asciiCaseInsensitive: true });
    type _Test4_Options = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
});

testType("DataFrame select accepts find() ColumnExpr", () => {
    const selected = df.select(colExpr.str.find("hello").alias("out"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: invalid pattern argument type", () => {
    // @ts-expect-error - find() requires string | RegExp
    colExpr.str.find(123);
});

testType("Negative: invalid option property", () => {
    // @ts-expect-error - unknown option key on FindOptions
    colExpr.str.find("a", { invalidOption: true });
});
