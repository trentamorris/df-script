import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [3, 4] });
const numCol = $df.col<number>("a");

const res1 = numCol.add(2);

testType("Accepts number literal", () => {
    type _Test1_Number = Expect<Equal<typeof res1, ColumnExpr<any>>>;
});

testType("Accepts ColumnExpr", () => {
    const res2 = numCol.add($df.col<number>("b"));
    type _Test2_Expr = Expect<Equal<typeof res1, typeof res2>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.add(2).alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
});

testType("Negative: missing required argument", () => {
    // @ts-expect-error - add() requires an argument
    numCol.add();
});

testType("Negative: invalid boolean argument", () => {
    // @ts-expect-error - add() does not accept boolean
    numCol.add(true);
});

testType("Accepts bigint", () => {
    const resBi = numCol.add(1n);
    type _Test6_Bi = Expect<Equal<typeof resBi, ColumnExpr<any>>>;
});

testType("Accepts null", () => {
    const resNull = numCol.add(null);
    type _Test7_Null = Expect<Equal<typeof resNull, ColumnExpr<any>>>;
});

testType("Accepts lit", () => {
    const resLit = numCol.add($df.lit(5));
    type _Test8_Lit = Expect<Equal<typeof resLit, ColumnExpr<any>>>;
});

testType("Negative: invalid string argument", () => {
    // @ts-expect-error - add() does not accept string
    numCol.add("5");
});

testType("Negative: invalid undefined argument", () => {
    // @ts-expect-error - add() does not accept undefined
    numCol.add(undefined);
});

testType("Negative: invalid Date argument", () => {
    // @ts-expect-error - add() does not accept Date
    numCol.add(new Date());
});

testType("Negative: invalid plain object argument", () => {
    // @ts-expect-error - add() does not accept plain object
    numCol.add({});
});

testType("Negative: invalid raw array argument", () => {
    // @ts-expect-error - add() does not accept raw array
    numCol.add([1, 2]);
});

testType("Works in df.select(), withColumns(), and over()", () => {
    const selected = df.select(numCol.add(1).alias("out"));
    type _Test14_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
    const withCol = df.withColumns(numCol.add($df.col<number>("b")).alias("sum"));
    type _Test14_WithCol = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
    const windowed = numCol.add(1).over("a");
    type _Test14_Over = Expect<Equal<typeof windowed, ColumnExpr<any>>>;
});

testType("Works on $df.lit() and bigint ColumnExpr", () => {
    const litAdd = $df.lit(10).add(5);
    type _Test15_Lit = Expect<Equal<typeof litAdd, ColumnExpr<any>>>;
    const biAdd = $df.col<bigint>("bi").add(2n);
    type _Test15_BigInt = Expect<Equal<typeof biAdd, ColumnExpr<any>>>;
});

testType("Negative: extra second argument", () => {
    // @ts-expect-error - add() accepts only 1 argument
    numCol.add(1, 2);
});
