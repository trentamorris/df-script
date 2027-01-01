import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [2, 4], g: ["x", "y"] });
const numCol = $df.col<number>("a");

testType("Accepts number, array, or ColumnExpr and returns ColumnExpr<number | null>", () => {
    const resNum = numCol.spearmanCorr(2);
    const resCol = numCol.spearmanCorr($df.col<number>("b"));
    const resArr = numCol.spearmanCorr([10, 20]);
    type _Test1_Num = Expect<Equal<typeof resNum, ColumnExpr<number | null>>>;
    type _Test1_Col = Expect<Equal<typeof resCol, ColumnExpr<number | null>>>;
    type _Test1_Arr = Expect<Equal<typeof resArr, ColumnExpr<number | null>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.spearmanCorr($df.col("b")).alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<number | null>>>;
});

testType("Works inside df.select() and over()", () => {
    const selected = df.select(numCol.spearmanCorr($df.col("b")).alias("out"));
    const windowed = numCol.spearmanCorr($df.col("b")).over("g");
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
    type _Test3_Over = Expect<Equal<typeof windowed, ColumnExpr<number | null>>>;
});

testType("Negative: missing required argument", () => {
    // @ts-expect-error - spearmanCorr() requires an argument
    numCol.spearmanCorr();
});

testType("Negative: invalid argument type (boolean)", () => {
    // @ts-expect-error - spearmanCorr() expects NumericSeriesArg
    numCol.spearmanCorr(true);
});
