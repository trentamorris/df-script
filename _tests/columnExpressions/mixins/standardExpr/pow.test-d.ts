import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [3, 4], g: ["x", "y"] });
const numCol = $df.col<number>("a");

const res1 = numCol.pow(2);

testType("Accepts number literal and returns ColumnExpr<number>", () => {
    type _Test1_Number = Expect<Equal<typeof res1, ColumnExpr<number>>>;
});

testType("Accepts ColumnExpr exponent", () => {
    const res2 = numCol.pow($df.col<number>("b"));
    type _Test2_Expr = Expect<Equal<typeof res2, ColumnExpr<number>>>;
});

testType("Accepts bigint exponent", () => {
    const resBi = numCol.pow(10n);
    type _Test3_Bi = Expect<Equal<typeof resBi, ColumnExpr<number>>>;
});

testType("Accepts null exponent", () => {
    const resNull = numCol.pow(null);
    type _Test4_Null = Expect<Equal<typeof resNull, ColumnExpr<number>>>;
});

testType("Accepts lit() exponent", () => {
    const resLit = numCol.pow($df.lit(5));
    type _Test5_Lit = Expect<Equal<typeof resLit, ColumnExpr<number>>>;
});

testType("Supports alias() chaining", () => {
    const aliased = numCol.pow(2).alias("out");
    type _Test6_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
});

testType("Works inside select()", () => {
    const selected = df.select([numCol.pow(2).alias("p")]);
    type _Test7_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works inside withColumns()", () => {
    const updated = df.withColumns([numCol.pow(2).alias("p")]);
    type _Test8_WithColumns = Expect<Equal<typeof updated, DataFrame<RowRecord>>>;
});

testType("Works inside filter()", () => {
    const filtered = df.filter(numCol.pow(2).gt(1));
    type _Test9_Filter = Expect<Equal<typeof filtered, DataFrame<RowRecord>>>;
});

testType("Supports .over() windowing", () => {
    const windowed = numCol.pow(2).over("g");
    type _Test10_Over = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
});

testType("Supports arithmetic chaining", () => {
    const chained = numCol.pow(2).add(1).round(2);
    type _Test11_Chain = Expect<Equal<typeof chained, ColumnExpr<number>>>;
});

testType("Negative: missing required argument", () => {
    // @ts-expect-error - pow() requires an argument
    numCol.pow();
});

testType("Negative: invalid boolean argument", () => {
    // @ts-expect-error - pow() does not accept boolean
    numCol.pow(true);
});

testType("Negative: invalid string argument", () => {
    // @ts-expect-error - pow() does not accept string
    numCol.pow("2");
});

testType("Negative: invalid undefined argument", () => {
    // @ts-expect-error - pow() does not accept undefined
    numCol.pow(undefined);
});

testType("Negative: invalid Date argument", () => {
    // @ts-expect-error - pow() does not accept Date
    numCol.pow(new Date());
});

testType("Negative: invalid plain object argument", () => {
    // @ts-expect-error - pow() does not accept plain object
    numCol.pow({});
});

testType("Negative: invalid raw array argument", () => {
    // @ts-expect-error - pow() does not accept raw array
    numCol.pow([1, 2]);
});
