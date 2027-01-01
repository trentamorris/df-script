import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ tags: [["a", "b"]] });
const colExpr = $df.col<string[]>("tags");

testType("Namespace method exists on str", () => {
    const fn = colExpr.str.join;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof colExpr.str.join>>;
});

testType("join() with no arguments returns ColumnExpr<string>", () => {
    const out = colExpr.str.join();
    type _Test2_NoArgs = Expect<Equal<typeof out, ColumnExpr<string>>>;
});

testType("join() with delimiter string returns ColumnExpr<string>", () => {
    const out = colExpr.str.join("-");
    type _Test3_Delimiter = Expect<Equal<typeof out, ColumnExpr<string>>>;
});

testType("join() with delimiter and options returns ColumnExpr<string>", () => {
    const out = colExpr.str.join(",", {
        ignoreNulls: true,
        nullValue: "",
        prefix: "[",
        suffix: "]",
        limit: 5,
        truncationMarker: "...",
        valueFormatter: (v, i) => `${i}:${String(v)}`
    });
    type _Test4_Options = Expect<Equal<typeof out, ColumnExpr<string>>>;
});

testType("DataFrame select accepts join() expression", () => {
    const selected = df.select(colExpr.str.join("-").alias("out"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: invalid delimiter type", () => {
    // @ts-expect-error - delimiter must be a string
    colExpr.str.join(123);
});

testType("Negative: invalid ignoreNulls option type", () => {
    // @ts-expect-error - ignoreNulls must be a boolean
    colExpr.str.join(",", { ignoreNulls: "yes" });
});

testType("Negative: invalid nullValue option type", () => {
    // @ts-expect-error - nullValue must be a string
    colExpr.str.join(",", { nullValue: 123 });
});

testType("Negative: invalid limit option type", () => {
    // @ts-expect-error - limit must be a number
    colExpr.str.join(",", { limit: "2" });
});

testType("Negative: invalid prefix option type", () => {
    // @ts-expect-error - prefix must be a string
    colExpr.str.join(",", { prefix: 42 });
});

testType("Negative: invalid suffix option type", () => {
    // @ts-expect-error - suffix must be a string
    colExpr.str.join(",", { suffix: false });
});

testType("Negative: invalid truncationMarker option type", () => {
    // @ts-expect-error - truncationMarker must be a string
    colExpr.str.join(",", { truncationMarker: 99 });
});

testType("Negative: invalid valueFormatter option type", () => {
    // @ts-expect-error - valueFormatter must be a function
    colExpr.str.join(",", { valueFormatter: "not-a-fn" });
});
