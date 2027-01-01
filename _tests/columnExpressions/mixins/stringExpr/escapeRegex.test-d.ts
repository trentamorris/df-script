import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

testType("escapeRegex() returns ColumnExpr<string>", () => {
    const expr = colExpr.str.escapeRegex();
    type _Test1 = Expect<Equal<typeof expr, ColumnExpr<string>>>;
});

testType("escapeRegex({}) accepts empty options", () => {
    const expr = colExpr.str.escapeRegex({});
    type _Test2 = Expect<Equal<typeof expr, ColumnExpr<string>>>;
});

testType("escapeRegex({ mode: \"tc39\" }) returns ColumnExpr<string>", () => {
    const expr = colExpr.str.escapeRegex({ mode: "tc39" });
    type _Test3 = Expect<Equal<typeof expr, ColumnExpr<string>>>;
});

testType("escapeRegex({ mode: \"nonAlphanumericAscii\" }) returns ColumnExpr<string>", () => {
    const expr = colExpr.str.escapeRegex({ mode: "nonAlphanumericAscii" });
    type _Test4 = Expect<Equal<typeof expr, ColumnExpr<string>>>;
});

testType("DataFrame select accepts escapeRegex() expression", () => {
    const selected = df.select(colExpr.str.escapeRegex().alias("out"));
    type _Test5 = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: invalid mode option", () => {
    // @ts-expect-error - invalid escapeRegex mode
    colExpr.str.escapeRegex({ mode: "invalid" });
});
