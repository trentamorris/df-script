import { $df, ColumnExpr, DataFrame, type RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");
const strCol = $df.col<string>("name");

const res1 = numCol.minBy(2);

testType("Return type is ColumnExpr", () => {
    type _Test1_IsColumnExpr = Expect<Equal<typeof res1, ColumnExpr<any>>>;
});

testType("Accepts number, array literal, or ColumnExpr", () => {
    const res2 = numCol.minBy($df.col<number>("b"));
    const res3 = numCol.minBy([10, 20, 5]);
    const res4 = strCol.minBy($df.col<number>("score"));
    type _Test2a_SameReturn = Expect<Equal<typeof res1, typeof res2>>;
    type _Test2b_ArrayReturn = Expect<Equal<typeof res1, typeof res3>>;
    type _Test2c_StrReturn = Expect<Equal<typeof res1, typeof res4>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.minBy(2).alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
});

testType("Works in df.select()", () => {
    const df = $df.dataFrame([
        { name: "Alice", score: 80 },
        { name: "Bob", score: 95 }
    ]);
    const selected = df.select([$df.col("name").minBy($df.col("score")).alias("lowest")]);
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works in df.withColumns()", () => {
    const df = $df.dataFrame([
        { name: "Alice", score: 80 },
        { name: "Bob", score: 95 }
    ]);
    const withCol = df.withColumns($df.col("name").minBy($df.col("score")).alias("lowest"));
    type _Test5_WithColumns = Expect<Equal<typeof withCol extends DataFrame<RowRecord> ? true : false, true>>;
});

testType("Works in df.groupBy().agg()", () => {
    const df = $df.dataFrame([
        { dept: "Eng", name: "Alice", score: 80 },
        { dept: "Eng", name: "Bob", score: 95 }
    ]);
    const grouped = df.groupBy("dept").agg([
        $df.col("name").minBy($df.col("score")).alias("lowest")
    ]);
    type _Test6_GroupByAgg = Expect<Equal<typeof grouped, DataFrame<RowRecord>>>;
});

testType("Supports .over() windowing (single and multiple partition columns)", () => {
    const winSingle = strCol.minBy($df.col("score")).over("dept").alias("win_min");
    const winMulti = strCol.minBy($df.col("score")).over(["dept", "team"]).alias("win_min_multi");
    type _Test7a_OverSingle = Expect<Equal<typeof winSingle, ColumnExpr<any>>>;
    type _Test7b_OverMulti = Expect<Equal<typeof winMulti, ColumnExpr<any>>>;
});

testType("Supports chaining with downstream ColumnExpr methods", () => {
    const chained = strCol
        .minBy($df.col("score"))
        .alias("lowest_non_null");
    type _Test8_Chained = Expect<Equal<typeof chained, ColumnExpr<any>>>;
});

testType("Negative: missing required argument", () => {
    // @ts-expect-error - minBy() requires an argument
    numCol.minBy();
});

testType("Negative: too many arguments", () => {
    // @ts-expect-error - minBy() accepts only one argument
    numCol.minBy($df.col("b"), $df.col("c"));
});

testType("Negative: alias() requires a string name", () => {
    // @ts-expect-error - alias() expects a string
    numCol.minBy($df.col("b")).alias(123);
});
