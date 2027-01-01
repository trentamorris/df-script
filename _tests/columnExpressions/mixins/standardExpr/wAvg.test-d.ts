import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [3, 4], g: ["x", "y"] });
const numCol = $df.col<number>("a");

const res1 = numCol.wAvg(2);

testType("Return type is ColumnExpr<number | null>", () => {
    type _Test1_Return = Expect<Equal<typeof res1, ColumnExpr<number | null>>>;
});

testType("Accepts number, array, or ColumnExpr", () => {
    const resCol = numCol.wAvg($df.col<number>("b"));
    const resArr = numCol.wAvg([1, 2]);
    type _Test2_Col = Expect<Equal<typeof res1, typeof resCol>>;
    type _Test2_Arr = Expect<Equal<typeof res1, typeof resArr>>;
});

testType("Supports chaining with alias() and .over()", () => {
    const aliased = numCol.wAvg(2).alias("out");
    const windowed = numCol.wAvg($df.col<number>("b")).over("g");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<number | null>>>;
    type _Test3_Over = Expect<Equal<typeof windowed, ColumnExpr<number | null>>>;
});

testType("Works inside select() and groupBy().agg()", () => {
    const selected = df.select([numCol.wAvg($df.col<number>("b")).alias("w")]);
    const grouped = df.groupBy("g").agg(numCol.wAvg($df.col<number>("b")).alias("w"));
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
    type _Test4_Group = Expect<Equal<typeof grouped, DataFrame<RowRecord>>>;
});

testType("Negative: missing required argument", () => {
    // @ts-expect-error - wAvg() requires a weights argument
    numCol.wAvg();
});

testType("Negative: invalid weight argument types", () => {
    // @ts-expect-error - string is not a valid NumericSeriesArg
    numCol.wAvg("bad");
    // @ts-expect-error - boolean is not a valid NumericSeriesArg
    numCol.wAvg(true);
});
