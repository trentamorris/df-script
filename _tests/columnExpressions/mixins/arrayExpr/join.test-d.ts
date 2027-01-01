import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2]] });
const colExpr = $df.col<number[]>("a");

testType("Exact signature of arr.join", () => {
    const fn = colExpr.arr.join;
    type _Test1_Ret = Expect<Equal<ReturnType<typeof fn>, ColumnExpr<string>>>;
    type _Test1_Sep = Expect<Equal<Parameters<typeof fn>[0], string | undefined>>;
});

testType("Valid calls with default, separator, and full JoinArrayOptions", () => {
    const defaultCall = colExpr.arr.join();
    type _Test2a_Default = Expect<Equal<typeof defaultCall, ColumnExpr<string>>>;

    const sepOnly = colExpr.arr.join(" | ");
    type _Test2b_Sep = Expect<Equal<typeof sepOnly, ColumnExpr<string>>>;

    const fullOpts = colExpr.arr.join(", ", {
        ignoreNulls: true,
        nullValue: "N/A",
        prefix: "[",
        suffix: "]",
        limit: 5,
        truncationMarker: "…",
        valueFormatter: (val: unknown, idx: number) => `${idx}:${String(val)}`
    });
    type _Test2c_FullOpts = Expect<Equal<typeof fullOpts, ColumnExpr<string>>>;
});

testType("DataFrame select and withColumns accept arr.join()", () => {
    const selected = df.select(colExpr.arr.join(",").alias("out"));
    type _Test3a_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;

    const withCol = df.withColumns(colExpr.arr.join("-", { ignoreNulls: true }).alias("out"));
    type _Test3b_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Negative: non-string separator", () => {
    // @ts-expect-error - separator must be a string
    colExpr.arr.join(123);
});

testType("Negative: extra positional arguments", () => {
    // @ts-expect-error - join accepts at most 2 arguments
    colExpr.arr.join(",", { ignoreNulls: true }, "extra");
});
