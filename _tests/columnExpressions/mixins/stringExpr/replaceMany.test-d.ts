import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

testType("replaceMany returns ColumnExpr<string> with array args", () => {
    const expr = colExpr.str.replaceMany(["a", /b/], ["1", "2"]);
    type _Test1_Array = Expect<Equal<typeof expr, ColumnExpr<string>>>;
});

testType("replaceMany accepts dictionary mapping", () => {
    const expr = colExpr.str.replaceMany({ a: "1", b: "2" });
    type _Test2_Dict = Expect<Equal<typeof expr, ColumnExpr<string>>>;
});

testType("replaceMany accepts options object", () => {
    const expr = colExpr.str.replaceMany(["a"], ["b"], { literal: true, asciiCaseInsensitive: true });
    type _Test3_Options = Expect<Equal<typeof expr, ColumnExpr<string>>>;
});

testType("DataFrame select accepts replaceMany result", () => {
    const selected = df.select(colExpr.str.replaceMany(["a"], ["b"]).alias("out"));
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: invalid patterns argument", () => {
    // @ts-expect-error - patterns must be array or record
    colExpr.str.replaceMany(123);
});
