import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");

testType("Signature returns ColumnExpr<number> for number literal", () => {
    const res = numCol.hypot(2);
    type _Test1 = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Accepts ColumnExpr<number>", () => {
    const res = numCol.hypot($df.col<number>("b"));
    type _Test2 = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Accepts bigint", () => {
    const res = numCol.hypot(10n);
    type _Test3 = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Accepts null", () => {
    const res = numCol.hypot(null);
    type _Test4 = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Accepts $df.lit()", () => {
    const res = numCol.hypot($df.lit(5));
    type _Test5 = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.hypot(2).alias("out");
    type _Test6 = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
});

testType("Supports chaining with over()", () => {
    const windowed = numCol.hypot(2).max().over("g");
    type _Test7 = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
});

testType("Supports chaining with another hypot()", () => {
    const chained = numCol.hypot(3).hypot(4);
    type _Test8 = Expect<Equal<typeof chained, ColumnExpr<number>>>;
});

testType("Negative: missing required argument", () => {
    // @ts-expect-error - hypot() requires an argument
    numCol.hypot();
});

testType("Negative: invalid boolean argument", () => {
    // @ts-expect-error - hypot() does not accept boolean
    numCol.hypot(true);
});

testType("Negative: invalid string argument", () => {
    // @ts-expect-error - hypot() does not accept string
    numCol.hypot("2");
});

testType("Negative: invalid undefined argument", () => {
    // @ts-expect-error - hypot() does not accept undefined
    numCol.hypot(undefined);
});

testType("Negative: invalid Date argument", () => {
    // @ts-expect-error - hypot() does not accept Date
    numCol.hypot(new Date());
});

testType("Negative: invalid plain object argument", () => {
    // @ts-expect-error - hypot() does not accept plain object
    numCol.hypot({});
});

testType("Negative: invalid raw array argument", () => {
    // @ts-expect-error - hypot() does not accept raw array
    numCol.hypot([1, 2]);
});

testType("Negative: too many arguments", () => {
    // @ts-expect-error - hypot() accepts exactly one argument
    numCol.hypot(1, 2);
});

testType("Current typing: hypot() accepts ColumnExpr<string> (widened IExpr)", () => {
    numCol.hypot($df.col<string>("s"));
});

testType("Current typing: hypot() accepts ColumnExpr<boolean> (widened IExpr)", () => {
    numCol.hypot($df.col<boolean>("flag"));
});
