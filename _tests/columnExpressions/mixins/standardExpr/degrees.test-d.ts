import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");

testType("Returns ColumnExpr<number>", () => {
    const res = numCol.degrees();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.degrees().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.degrees().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Supports chaining with other numeric methods", () => {
    const chained = numCol.degrees().round(2).abs();
    type _Test4_Chain = Expect<Equal<typeof chained, ColumnExpr<number>>>;
});

testType("Works on $df.lit()", () => {
    const litDeg = $df.lit(Math.PI).degrees();
    type _Test5_Lit = Expect<Equal<typeof litDeg, ColumnExpr<number>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - degrees() takes 0 arguments
    numCol.degrees("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - degrees() takes 0 arguments
    numCol.degrees(123);
});

testType("Negative: unexpected boolean argument", () => {
    // @ts-expect-error - degrees() takes 0 arguments
    numCol.degrees(true);
});

testType("Negative: unexpected object argument", () => {
    // @ts-expect-error - degrees() takes 0 arguments
    numCol.degrees({});
});

testType("Works inside withColumns()", () => {
    const wc = df.withColumns({ deg: numCol.degrees() });
    type _Test10_WithColumns = Expect<Equal<typeof wc, DataFrame<RowRecord>>>;
});

testType("Works inside groupBy().agg()", () => {
    const agged = df.groupBy("b").agg(numCol.degrees().sum().alias("deg_sum"));
    type _Test11_GroupByAgg = Expect<Equal<typeof agged, DataFrame<RowRecord>>>;
});

testType("Works inside arr.eval()", () => {
    const arrEval = $df.col<number[]>("a").arr.eval($df.element<number>().degrees());
    type _Test12_ArrEval = Expect<Equal<typeof arrEval, ColumnExpr<number[]>>>;
});

testType("Works with .over()", () => {
    const windowed = numCol.degrees().sum().over("b");
    type _Test13_Over = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
});

testType("Current typing: degrees() is available on ColumnExpr<string>", () => {
    const strCol = $df.col<string>("s");
    strCol.degrees();
});
