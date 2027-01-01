import { $df } from "df-script";
import type { ColumnExpr, FillOptions, FillTarget } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");
const strCol = $df.col<string>("s");
const boolCol = $df.col<boolean>("b");
const dateCol = $df.col<Date>("d");
const bigintCol = $df.col<bigint>("bi");

testType("Method exists on ColumnExpr", () => {
    const fn = numCol.fill;
    type _Test1 = Expect<Equal<typeof fn, typeof numCol.fill>>;
});

testType("Return type preserves ColumnExpr<T> for number", () => {
    const res = numCol.fill("null", { value: 0 });
    type _Test2 = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Return type preserves ColumnExpr<T> for string", () => {
    const res = strCol.fill("null", { value: "fallback" });
    type _Test3 = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("Return type preserves ColumnExpr<T> for boolean", () => {
    const res = boolCol.fill("null", { value: false });
    type _Test4 = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Return type preserves ColumnExpr<T> for Date", () => {
    const res = dateCol.fill("null", { value: new Date() });
    type _Test5 = Expect<Equal<typeof res, ColumnExpr<Date>>>;
});

testType("Return type preserves ColumnExpr<T> for bigint", () => {
    const res = bigintCol.fill("null", { value: 0n });
    type _Test6 = Expect<Equal<typeof res, ColumnExpr<bigint>>>;
});

testType("Target \"nan\" and \"all\" are valid FillTarget values", () => {
    const r1 = numCol.fill("nan", { strategy: "zero" });
    const r2 = numCol.fill("all", { strategy: "one" });
    type _Test7a = Expect<Equal<typeof r1, ColumnExpr<number>>>;
    type _Test7b = Expect<Equal<typeof r2, ColumnExpr<number>>>;
});

testType("Strategy options \"forward\", \"backward\", \"min\", \"max\", \"mean\" with limit", () => {
    const r1 = numCol.fill("null", { strategy: "forward", limit: 2 });
    const r2 = numCol.fill("null", { strategy: "backward", limit: 1 });
    const r3 = numCol.fill("null", { strategy: "min" });
    const r4 = numCol.fill("null", { strategy: "max" });
    const r5 = numCol.fill("null", { strategy: "mean" });
    type _Test8 = Expect<Equal<typeof r1, ColumnExpr<number>>>;
    type _Test8b = Expect<Equal<typeof r2, ColumnExpr<number>>>;
    type _Test8c = Expect<Equal<typeof r3, ColumnExpr<number>>>;
    type _Test8d = Expect<Equal<typeof r4, ColumnExpr<number>>>;
    type _Test8e = Expect<Equal<typeof r5, ColumnExpr<number>>>;
});

testType("Expression target and expression value are accepted", () => {
    const res = numCol.fill(numCol.lt(0), { value: $df.col("other") });
    type _Test9 = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Optional options argument can be omitted", () => {
    const res = numCol.fill("null");
    type _Test10 = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("FillTarget accepts primitive sentinel values", () => {
    const t: FillTarget = -999;
    const res = numCol.fill(t, { value: 0 });
    type _Test11 = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Negative: invalid strategy string is rejected", () => {
    // @ts-expect-error invalid fill strategy
    const _opts: FillOptions = { strategy: "median" };
    void _opts;
});

testType("Negative: limit must be a number", () => {
    // @ts-expect-error limit must be a number
    numCol.fill("null", { strategy: "forward", limit: "2" });
});
