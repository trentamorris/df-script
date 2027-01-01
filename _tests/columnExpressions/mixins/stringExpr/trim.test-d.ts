import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["  hello  "] });
const colExpr = $df.col<string>("s");

testType("trim() returns ColumnExpr<string>", () => {
    const res = colExpr.str.trim();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("trim(characters) with string returns ColumnExpr<string>", () => {
    const res = colExpr.str.trim("x");
    type _Test2_Char = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("trim(characters) with RegExp returns ColumnExpr<string>", () => {
    const res = colExpr.str.trim(/\s+/);
    type _Test3_Regex = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("trim(characters, options) accepts TrimOptions", () => {
    const res = colExpr.str.trim("x", { mode: "start", returnStringOnNull: true });
    type _Test4_Options = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("Chaining trim().alias() stays ColumnExpr<string>", () => {
    const aliased = colExpr.str.trim().alias("clean");
    type _Test5_Alias = Expect<Equal<typeof aliased, ColumnExpr<string>>>;
});

testType("DataFrame select accepts trim() expression", () => {
    const selected = df.select(colExpr.str.trim().alias("out"));
    type _Test6_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: invalid mode rejected", () => {
    // @ts-expect-error - invalid trim mode
    colExpr.str.trim(null, { mode: "middle" });
});
