import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

const res1 = numCol.mod(2);

testType("Accepts number literal", () => {
    type _Test1_Number = Expect<Equal<typeof res1, ColumnExpr<any>>>;
});

testType("Accepts ColumnExpr", () => {
    const res2 = numCol.mod($df.col<number>("b"));
    type _Test2_Expr = Expect<Equal<typeof res1, typeof res2>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.mod(2).alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
});

testType("Negative: missing required argument", () => {
    // @ts-expect-error - mod() requires an argument
    numCol.mod();
});

testType("Negative: invalid boolean argument", () => {
    // @ts-expect-error - mod() does not accept boolean
    numCol.mod(true);
});

testType("Accepts bigint", () => {
    const resBi = numCol.mod(10n);
    type _Test6_Bi = Expect<Equal<typeof resBi, ColumnExpr<any>>>;
});

testType("Accepts null", () => {
    const resNull = numCol.mod(null);
    type _Test7_Null = Expect<Equal<typeof resNull, ColumnExpr<any>>>;
});

testType("Accepts lit", () => {
    const resLit = numCol.mod($df.lit(5));
    type _Test8_Lit = Expect<Equal<typeof resLit, ColumnExpr<any>>>;
});

testType("Negative: invalid string argument", () => {
    // @ts-expect-error - mod() does not accept string
    numCol.mod("2");
});

testType("Negative: invalid undefined argument", () => {
    // @ts-expect-error - mod() does not accept undefined
    numCol.mod(undefined);
});

testType("Negative: invalid Date argument", () => {
    // @ts-expect-error - mod() does not accept Date
    numCol.mod(new Date());
});

testType("Negative: invalid plain object argument", () => {
    // @ts-expect-error - mod() does not accept plain object
    numCol.mod({});
});

testType("Negative: invalid raw array argument", () => {
    // @ts-expect-error - mod() does not accept raw array
    numCol.mod([1, 2]);
});

testType("Works in select()", () => {
    const selected = df.select([numCol.mod(2).alias("m")]);
    type _Test14_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works in withColumns()", () => {
    const withCol = df.withColumns([numCol.mod(2).alias("m")]);
    type _Test15_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Works in filter()", () => {
    const filtered = df.filter(numCol.mod(2).eq(0));
    type _Test16_Filter = Expect<Equal<typeof filtered, DataFrame<RowRecord>>>;
});

testType("Supports .over()", () => {
    const windowed = numCol.mod(2).over("b").alias("m");
    type _Test17_Over = Expect<Equal<typeof windowed, ColumnExpr<any>>>;
});

testType("Supports chaining with arithmetic and comparison expressions", () => {
    const chained = numCol.mod(3).add(1).eq(2);
    type _Test18_Chaining = Expect<Equal<typeof chained, ColumnExpr<any>>>;
});

testType("Boolean column passed as mod() argument (allowed by runtime coercion)", () => {
    const res = numCol.mod(boolCol);
    type _Test19_BoolCol = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Negative: symbol argument", () => {
    // @ts-expect-error - mod() does not accept symbol
    numCol.mod(Symbol("x"));
});
