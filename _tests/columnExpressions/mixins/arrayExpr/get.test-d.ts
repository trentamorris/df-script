import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2]] });
const colExpr = $df.col<number[]>("a");
const numIdx = $df.col<number>("idx");
const bigIntIdx = $df.col<bigint>("bidx");

testType("Exact method signature", () => {
    type _Test1_Ret = Expect<Equal<ReturnType<typeof colExpr.arr.get>, ColumnExpr<unknown>>>;
    type _Test1_Opt = Expect<Equal<Parameters<typeof colExpr.arr.get>[1], boolean | undefined>>;
});

testType("Return type with number, bigint, ColumnExpr<number>, ColumnExpr<bigint>", () => {
    const r1 = colExpr.arr.get(0);
    const r2 = colExpr.arr.get(1n);
    const r3 = colExpr.arr.get(numIdx);
    const r4 = colExpr.arr.get(bigIntIdx);

    type _Test2a = Expect<Equal<typeof r1, ColumnExpr<unknown>>>;
    type _Test2b = Expect<Equal<typeof r2, ColumnExpr<unknown>>>;
    type _Test2c = Expect<Equal<typeof r3, ColumnExpr<unknown>>>;
    type _Test2d = Expect<Equal<typeof r4, ColumnExpr<unknown>>>;
});

testType("Optional nullOnOob boolean parameter", () => {
    const rTrue = colExpr.arr.get(0, true);
    const rFalse = colExpr.arr.get(-1, false);

    type _Test3a = Expect<Equal<typeof rTrue, ColumnExpr<unknown>>>;
    type _Test3b = Expect<Equal<typeof rFalse, ColumnExpr<unknown>>>;
});

testType("DataFrame select and withColumns accept .arr.get()", () => {
    const selected = df.select(colExpr.arr.get(0).alias("out"));
    const withCol = df.withColumns(colExpr.arr.get(1, false).alias("out2"));

    type _Test4a = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
    type _Test4b = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Negative: invalid index types", () => {
    // @ts-expect-error - string is not a valid NumericArg
    colExpr.arr.get("0");
    // @ts-expect-error - boolean is not a valid NumericArg
    colExpr.arr.get(true);
    // @ts-expect-error - object is not a valid NumericArg
    colExpr.arr.get({});
});

testType("Negative: non-boolean nullOnOob", () => {
    // @ts-expect-error - nullOnOob must be boolean
    colExpr.arr.get(0, "true");
    // @ts-expect-error - nullOnOob must be boolean
    colExpr.arr.get(0, 1);
});

testType("Negative: missing argument and extra 3rd argument", () => {
    // @ts-expect-error - index argument is required
    colExpr.arr.get();
    // @ts-expect-error - at most 2 arguments accepted
    colExpr.arr.get(0, true, "extra");
});
