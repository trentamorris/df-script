import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({
    a: [1, 2],
    b: [true, false],
    c: ["x", "y"],
    g: ["g1", "g2"],
    d: [new Date(), new Date()],
    bi: [1n, 2n],
});
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");
const strCol = $df.col<string>("c");
const dateCol = $df.col<Date>("d");
const bigintCol = $df.col<bigint>("bi");
const groupCol = $df.col<string>("g");
const untypedCol = $df.col("a");

testType("Returns ColumnExpr<any> for numeric column", () => {
    const res = numCol.mode();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<any>>>;
});

testType("Returns ColumnExpr<any> for string, boolean, Date, bigint, and untyped columns", () => {
    const rStr = strCol.mode();
    const rBool = boolCol.mode();
    const rDate = dateCol.mode();
    const rBigInt = bigintCol.mode();
    const rUntyped = untypedCol.mode();
    type _Test2_Str = Expect<Equal<typeof rStr, ColumnExpr<any>>>;
    type _Test2_Bool = Expect<Equal<typeof rBool, ColumnExpr<any>>>;
    type _Test2_Date = Expect<Equal<typeof rDate, ColumnExpr<any>>>;
    type _Test2_BigInt = Expect<Equal<typeof rBigInt, ColumnExpr<any>>>;
    type _Test2_Untyped = Expect<Equal<typeof rUntyped, ColumnExpr<any>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.mode().alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
});

testType("Works inside df.select() (single and array)", () => {
    const selectedSingle = df.select(numCol.mode().alias("out"));
    const selectedArr = df.select([strCol.mode().alias("m")]);
    type _Test4_SelectSingle = Expect<Equal<typeof selectedSingle, DataFrame<RowRecord>>>;
    type _Test4_SelectArr = Expect<Equal<typeof selectedArr, DataFrame<RowRecord>>>;
});

testType("Works inside df.withColumns() (single and array)", () => {
    const wcSingle = df.withColumns(numCol.mode().alias("m"));
    const wcArr = df.withColumns([boolCol.mode().alias("bm")]);
    type _Test5_WithColumnsSingle = Expect<Equal<typeof wcSingle, DataFrame<RowRecord>>>;
    type _Test5_WithColumnsArr = Expect<Equal<typeof wcArr, DataFrame<RowRecord>>>;
});

testType("Works inside df.groupBy().agg() (single and array)", () => {
    const aggSingle = df.groupBy("g").agg(numCol.mode().alias("m"));
    const aggArr = df.groupBy("g").agg([strCol.mode().alias("sm")]);
    type _Test6_AggSingle = Expect<Equal<typeof aggSingle, DataFrame<RowRecord>>>;
    type _Test6_AggArr = Expect<Equal<typeof aggArr, DataFrame<RowRecord>>>;
});

testType("Supports .over() with string, string[], and ColumnExpr", () => {
    const overStr = numCol.mode().over("g");
    const overArr = numCol.mode().over(["g", "b"]);
    const overExpr = numCol.mode().over(groupCol);
    type _Test7_OverStr = Expect<Equal<typeof overStr, ColumnExpr<any>>>;
    type _Test7_OverArr = Expect<Equal<typeof overArr, ColumnExpr<any>>>;
    type _Test7_OverExpr = Expect<Equal<typeof overExpr, ColumnExpr<any>>>;
});

testType("Supports chaining before and after mode()", () => {
    const chainedBefore = numCol.add(1).mode().alias("m");
    const chainedOverAlias = numCol.mode().over("g").alias("gm");
    const chainedAfter = strCol.mode().isNull();
    type _Test8_Before = Expect<Equal<typeof chainedBefore, ColumnExpr<any>>>;
    type _Test8_OverAlias = Expect<Equal<typeof chainedOverAlias, ColumnExpr<any>>>;
    type _Test8_After = Expect<Equal<typeof chainedAfter, ColumnExpr<boolean>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - mode() takes 0 arguments
    numCol.mode("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - mode() takes 0 arguments
    numCol.mode(123);
});

testType("Negative: unexpected options object argument", () => {
    // @ts-expect-error - mode() takes 0 arguments
    numCol.mode({ ignoreNulls: true });
});

testType("Negative: unexpected boolean or null argument", () => {
    // @ts-expect-error - mode() takes 0 arguments
    strCol.mode(true);
    // @ts-expect-error - mode() takes 0 arguments
    boolCol.mode(null);
});
