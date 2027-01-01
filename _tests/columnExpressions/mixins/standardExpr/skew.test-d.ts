import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");

testType("Returns ColumnExpr<number | null>", () => {
    const res = numCol.skew();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
});

testType("Accepts optional SkewOptions ({ bias?: boolean })", () => {
    const biased = numCol.skew({ bias: true });
    const unbiased = numCol.skew({ bias: false });
    const empty = numCol.skew({});
    type _Test2_Biased = Expect<Equal<typeof biased, ColumnExpr<number | null>>>;
    type _Test2_Unbiased = Expect<Equal<typeof unbiased, ColumnExpr<number | null>>>;
    type _Test2_Empty = Expect<Equal<typeof empty, ColumnExpr<number | null>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.skew().alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<number | null>>>;
});

testType("Works inside df.select() and over()", () => {
    const selected = df.select(numCol.skew().alias("out"));
    const windowed = numCol.skew({ bias: false }).over("b");
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
    type _Test4_Over = Expect<Equal<typeof windowed, ColumnExpr<number | null>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - skew() expects SkewOptions, not string
    numCol.skew("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - skew() expects SkewOptions, not number
    numCol.skew(123);
});

testType("Negative: invalid option type", () => {
    // @ts-expect-error - bias must be boolean
    numCol.skew({ bias: "true" });
});
