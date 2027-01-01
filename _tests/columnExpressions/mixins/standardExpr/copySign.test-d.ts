import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");

testType("Accepts number literal and returns ColumnExpr<any>", () => {
    const res = numCol.copySign(2);
    type _Test = Expect<Equal<typeof res, ColumnExpr<any>>>;
});

testType("Accepts ColumnExpr<number>", () => {
    const res = numCol.copySign($df.col<number>("b"));
    type _Test = Expect<Equal<typeof res, ColumnExpr<any>>>;
});

testType("Accepts bigint", () => {
    const res = numCol.copySign(10n);
    type _Test = Expect<Equal<typeof res, ColumnExpr<any>>>;
});

testType("Accepts null", () => {
    const res = numCol.copySign(null);
    type _Test = Expect<Equal<typeof res, ColumnExpr<any>>>;
});

testType("Accepts $df.lit(number)", () => {
    const res = numCol.copySign($df.lit(5));
    type _Test = Expect<Equal<typeof res, ColumnExpr<any>>>;
});

testType("Supports chaining with alias()", () => {
    const res = numCol.copySign(2).alias("out");
    type _Test = Expect<Equal<typeof res, ColumnExpr<any>>>;
});

testType("Supports chaining with over()", () => {
    const res = numCol.copySign(2).over("g");
    type _Test = Expect<Equal<typeof res, ColumnExpr<any>>>;
});

testType("Signature check on copySign method", () => {
    type _Sig = typeof numCol.copySign;
    type _Ret = ReturnType<_Sig>;
    type _Test = Expect<Equal<_Ret, ColumnExpr<any>>>;
});

testType("Negative: missing required argument", () => {
    // @ts-expect-error - copySign() requires an argument
    numCol.copySign();
});

testType("Negative: invalid boolean argument", () => {
    // @ts-expect-error - copySign() does not accept boolean
    numCol.copySign(true);
});

testType("Negative: invalid string argument", () => {
    // @ts-expect-error - copySign() does not accept string
    numCol.copySign("2");
});

testType("Negative: invalid undefined argument", () => {
    // @ts-expect-error - copySign() does not accept undefined
    numCol.copySign(undefined);
});

testType("Negative: invalid Date argument", () => {
    // @ts-expect-error - copySign() does not accept Date
    numCol.copySign(new Date());
});

testType("Negative: invalid plain object argument", () => {
    // @ts-expect-error - copySign() does not accept plain object
    numCol.copySign({});
});

testType("Negative: invalid raw array argument", () => {
    // @ts-expect-error - copySign() does not accept raw array
    numCol.copySign([1, 2]);
});
