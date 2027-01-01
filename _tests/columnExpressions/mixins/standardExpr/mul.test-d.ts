import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

const res1 = numCol.mul(2);

testType("Accepts number literal", () => {
    type _Test1_Number = Expect<Equal<typeof res1, ColumnExpr<any>>>;
});

testType("Accepts ColumnExpr", () => {
    const res2 = numCol.mul($df.col<number>("b"));
    type _Test2_Expr = Expect<Equal<typeof res1, typeof res2>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.mul(2).alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
});

testType("Negative: missing required argument", () => {
    // @ts-expect-error - mul() requires an argument
    numCol.mul();
});

testType("Negative: invalid boolean argument", () => {
    // @ts-expect-error - mul() does not accept boolean
    numCol.mul(true);
});

testType("Accepts bigint", () => {
    const resBi = numCol.mul(10n);
    type _Test6_Bi = Expect<Equal<typeof resBi, ColumnExpr<any>>>;
});

testType("Accepts null", () => {
    const resNull = numCol.mul(null);
    type _Test7_Null = Expect<Equal<typeof resNull, ColumnExpr<any>>>;
});

testType("Accepts lit", () => {
    const resLit = numCol.mul($df.lit(5));
    type _Test8_Lit = Expect<Equal<typeof resLit, ColumnExpr<any>>>;
});

testType("Negative: invalid string argument", () => {
    // @ts-expect-error - mul() does not accept string
    numCol.mul("2");
});

testType("Negative: invalid undefined argument", () => {
    // @ts-expect-error - mul() does not accept undefined
    numCol.mul(undefined);
});

testType("Negative: invalid Date argument", () => {
    // @ts-expect-error - mul() does not accept Date
    numCol.mul(new Date());
});

testType("Negative: invalid plain object argument", () => {
    // @ts-expect-error - mul() does not accept plain object
    numCol.mul({});
});

testType("Negative: invalid raw array argument", () => {
    // @ts-expect-error - mul() does not accept raw array
    numCol.mul([1, 2]);
});

testType("Usable inside df.select()", () => {
    const selected = df.select([numCol.mul(2).alias("doubled")]);
    type _Test14_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Usable inside df.withColumns()", () => {
    const withCol = df.withColumns(numCol.mul(2).alias("doubled"));
    type _Test15_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Usable inside df.filter() when chained with comparison", () => {
    const filtered = df.filter(numCol.mul(2).gt(2));
    type _Test16_Filter = Expect<Equal<typeof filtered, DataFrame<RowRecord>>>;
});

testType("Supports .over() window context", () => {
    const windowed = numCol.mul(2).over("b");
    type _Test17_Over = Expect<Equal<typeof windowed, ColumnExpr<any>>>;
});

testType("Supports chaining multiple arithmetic operations", () => {
    const chained = numCol.mul(2).add(1).sub(3).mul($df.lit(4)).alias("calc");
    type _Test18_Chained = Expect<Equal<typeof chained, ColumnExpr<any>>>;
});

testType("Supports bigint column with bigint literal", () => {
    const biCol = $df.col<bigint>("a");
    const biRes = biCol.mul(3n);
    type _Test19_BigIntCol = Expect<Equal<typeof biRes, ColumnExpr<any>>>;
});

testType("Supports lit(null) RHS", () => {
    const litNullRes = numCol.mul($df.lit(null));
    type _Test20_LitNull = Expect<Equal<typeof litNullRes, ColumnExpr<any>>>;
});

testType("Negative: too many arguments", () => {
    // @ts-expect-error - mul() accepts only one argument
    numCol.mul(2, 3);
});

testType("Negative: invalid symbol argument", () => {
    // @ts-expect-error - mul() does not accept symbol
    numCol.mul(Symbol("x"));
});

testType("Negative: invalid function argument", () => {
    // @ts-expect-error - mul() does not accept function
    numCol.mul(() => 2);
});

testType("Boolean column still returns ColumnExpr<any> if called with number", () => {
    const boolMul = boolCol.mul(2);
    type _Test24_BoolMul = Expect<Equal<typeof boolMul, ColumnExpr<any>>>;
});
