import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");
const strCol = $df.col<string>("s");
const boolCol = $df.col<boolean>("b");
const nullableCol = $df.col<number | null>("n");
const dateCol = $df.col<Date>("d");
const bigIntCol = $df.col<bigint>("bi");
const unknownCol = $df.col<unknown>("u");

testType("Method exists on ColumnExpr with expected signature", () => {
    const fn = numCol.cumCount;
    type _Test1_Sig = Expect<Equal<typeof fn, (reverse?: boolean) => ColumnExpr<number>>>;
});

testType("Default call returns ColumnExpr<number>", () => {
    const res = numCol.cumCount();
    type _Test2_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Explicit reverse: true returns ColumnExpr<number>", () => {
    const res = numCol.cumCount(true);
    type _Test3_ReverseTrue = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Explicit reverse: false returns ColumnExpr<number>", () => {
    const res = numCol.cumCount(false);
    type _Test4_ReverseFalse = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("String column cumCount returns ColumnExpr<number>", () => {
    const res = strCol.cumCount();
    type _Test5_Str = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Boolean column cumCount returns ColumnExpr<number>", () => {
    const res = boolCol.cumCount();
    type _Test6_Bool = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Nullable column cumCount returns ColumnExpr<number>", () => {
    const res = nullableCol.cumCount();
    type _Test7_Nullable = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Rejects non-boolean reverse argument", () => {
    // @ts-expect-error reverse must be boolean | undefined
    numCol.cumCount("true");
});

testType("Rejects options object instead of boolean", () => {
    // @ts-expect-error cumCount accepts a boolean reverse flag, not an options object
    numCol.cumCount({ reverse: true });
});

testType("Rejects extra positional arguments", () => {
    // @ts-expect-error cumCount accepts at most 1 argument
    numCol.cumCount(true, false);
});

testType("Date, BigInt, and unknown columns return ColumnExpr<number>", () => {
    const dRes = dateCol.cumCount();
    const biRes = bigIntCol.cumCount();
    const uRes = unknownCol.cumCount();
    type _Test11_Date = Expect<Equal<typeof dRes, ColumnExpr<number>>>;
    type _Test11_BigInt = Expect<Equal<typeof biRes, ColumnExpr<number>>>;
    type _Test11_Unknown = Expect<Equal<typeof uRes, ColumnExpr<number>>>;
});

testType("Explicit undefined returns ColumnExpr<number>", () => {
    const res = numCol.cumCount(undefined);
    type _Test12_Undefined = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Chaining alias, over, and add preserves ColumnExpr<number>", () => {
    const aliased = numCol.cumCount().alias("c");
    const windowed = numCol.cumCount().over("g");
    const added = numCol.cumCount().add(1);
    type _Test13_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
    type _Test13_Over = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
    type _Test13_Add = Expect<Equal<typeof added, ColumnExpr<number>>>;
});

testType("Rejects null, 1, and 0 as reverse argument", () => {
    // @ts-expect-error reverse must be boolean | undefined
    numCol.cumCount(null);
    // @ts-expect-error reverse must be boolean | undefined
    numCol.cumCount(1);
    // @ts-expect-error reverse must be boolean | undefined
    numCol.cumCount(0);
});
