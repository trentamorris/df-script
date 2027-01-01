import { $df } from "df-script";
import type { ColumnExpr, DataFrame, NumericArg, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [3, 4] });
const numCol = $df.col<number>("a");
const otherCol = $df.col<number>("b");

testType("Exact method signature", () => {
    type _Test1_Sig = Expect<Equal<typeof numCol.arctan2, (val: NumericArg) => ColumnExpr<number>>>;
});

testType("Accepts number scalar and returns ColumnExpr<number>", () => {
    const res = numCol.arctan2(2);
    type _Test2_Number = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Accepts ColumnExpr<number> RHS", () => {
    const res = numCol.arctan2(otherCol);
    type _Test3_Expr = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Accepts bigint scalar", () => {
    const res = numCol.arctan2(10n);
    type _Test4_Bi = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Accepts null scalar", () => {
    const res = numCol.arctan2(null);
    type _Test5_Null = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Accepts lit() expression", () => {
    const res = numCol.arctan2($df.lit(5));
    type _Test6_Lit = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.arctan2(2).alias("out");
    type _Test7_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
});

testType("Supports chaining with add()", () => {
    const added = numCol.arctan2(2).add(1);
    type _Test8_Add = Expect<Equal<typeof added, ColumnExpr<number>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.arctan2(otherCol).alias("out"));
    type _Test9_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works inside df.withColumns()", () => {
    const withCol = df.withColumns(numCol.arctan2(2).alias("out"));
    type _Test10_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Works inside df.filter() via comparison", () => {
    const filtered = df.filter(numCol.arctan2(otherCol).gt(0));
    type _Test11_Filter = Expect<Equal<typeof filtered, DataFrame<RowRecord>>>;
});

testType("Negative: missing required argument", () => {
    // @ts-expect-error - arctan2() requires an argument
    numCol.arctan2();
});

testType("Negative: extra unexpected argument", () => {
    // @ts-expect-error - arctan2() takes 1 argument
    numCol.arctan2(1, 2);
});

testType("Negative: invalid boolean argument", () => {
    // @ts-expect-error - arctan2() does not accept boolean
    numCol.arctan2(true);
});

testType("Negative: invalid string argument", () => {
    // @ts-expect-error - arctan2() does not accept string
    numCol.arctan2("2");
});

testType("Negative: invalid undefined argument", () => {
    // @ts-expect-error - arctan2() does not accept undefined
    numCol.arctan2(undefined);
});

testType("Negative: invalid Date argument", () => {
    // @ts-expect-error - arctan2() does not accept Date
    numCol.arctan2(new Date());
});

testType("Negative: invalid plain object argument", () => {
    // @ts-expect-error - arctan2() does not accept plain object
    numCol.arctan2({});
});

testType("Negative: invalid raw array argument", () => {
    // @ts-expect-error - arctan2() does not accept raw array
    numCol.arctan2([1, 2]);
});
