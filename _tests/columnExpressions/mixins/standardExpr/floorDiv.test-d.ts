import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");

const res1 = numCol.floorDiv(2);

testType("Signature returns ColumnExpr<number> for number literal", () => {
    type _Test1_Number = Expect<Equal<typeof res1, ColumnExpr<number>>>;
});

testType("Accepts ColumnExpr<number>", () => {
    const res2 = numCol.floorDiv($df.col<number>("b"));
    type _Test2_Expr = Expect<Equal<typeof res2, ColumnExpr<number>>>;
});

testType("Accepts bigint literal", () => {
    const res3 = numCol.floorDiv(10n);
    type _Test3_BigInt = Expect<Equal<typeof res3, ColumnExpr<number>>>;
});

testType("Accepts null literal", () => {
    const res4 = numCol.floorDiv(null);
    type _Test4_Null = Expect<Equal<typeof res4, ColumnExpr<number>>>;
});

testType("Accepts $df.lit()", () => {
    const res5 = numCol.floorDiv($df.lit(5));
    type _Test5_Lit = Expect<Equal<typeof res5, ColumnExpr<number>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.floorDiv(2).alias("out");
    type _Test6_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
});

testType("Supports chaining with sum() and over()", () => {
    const windowed = numCol.floorDiv(2).sum().over("g");
    type _Test7_Window = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
});

testType("Negative: missing required argument", () => {
    // @ts-expect-error - floorDiv() requires an argument
    numCol.floorDiv();
});

testType("Negative: invalid boolean argument", () => {
    // @ts-expect-error - floorDiv() does not accept boolean
    numCol.floorDiv(true);
});

testType("Negative: invalid string argument", () => {
    // @ts-expect-error - floorDiv() does not accept string
    numCol.floorDiv("2");
});

testType("Negative: invalid undefined argument", () => {
    // @ts-expect-error - floorDiv() does not accept undefined
    numCol.floorDiv(undefined);
});

testType("Negative: invalid Date argument", () => {
    // @ts-expect-error - floorDiv() does not accept Date
    numCol.floorDiv(new Date());
});

testType("Negative: invalid plain object argument", () => {
    // @ts-expect-error - floorDiv() does not accept plain object
    numCol.floorDiv({});
});

testType("Negative: invalid raw array argument", () => {
    // @ts-expect-error - floorDiv() does not accept raw array
    numCol.floorDiv([1, 2]);
});

testType("Nullable ColumnExpr<number | null> returns ColumnExpr<number | null> or ColumnExpr<number>", () => {
    const nullableCol = $df.col<number | null>("a");
    const res15 = nullableCol.floorDiv(2);
    type _Test15_Nullable = Expect<Equal<typeof res15, ColumnExpr<number | null>>>;
});

testType("Chaining with comparison predicate gt() returns ColumnExpr<boolean>", () => {
    const pred = numCol.floorDiv(2).gt(1);
    type _Test16_Gt = Expect<Equal<typeof pred, ColumnExpr<boolean>>>;
});

testType("Accepts literal 0", () => {
    const res17 = numCol.floorDiv(0);
    type _Test17_Zero = Expect<Equal<typeof res17, ColumnExpr<number>>>;
});

testType("Chaining with negative scalar literal", () => {
    const res18 = numCol.floorDiv(-2);
    type _Test18_Neg = Expect<Equal<typeof res18, ColumnExpr<number>>>;
});
