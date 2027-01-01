import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");

testType("Method signature check", () => {
    type _Test1_Sig = Expect<Equal<typeof numCol.clip, (lower?: number | null, upper?: number | null) => ColumnExpr<number>>>;
});

testType("Returns ColumnExpr<number> with both bounds", () => {
    const res = numCol.clip(0, 10);
    type _Test2_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Returns ColumnExpr<number> with lower-only bound", () => {
    const res = numCol.clip(0, null);
    type _Test3_LowerOnly = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Returns ColumnExpr<number> with upper-only bound", () => {
    const res = numCol.clip(null, 10);
    type _Test4_UpperOnly = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Returns ColumnExpr<number> with no arguments", () => {
    const res = numCol.clip();
    type _Test5_NoArgs = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.clip(0, 10).alias("out");
    type _Test6_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.clip(0, 10).alias("out"));
    type _Test7_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: invalid lower bound string", () => {
    // @ts-expect-error - lower must be number | null | undefined
    numCol.clip("0", 10);
});

testType("Negative: invalid upper bound string", () => {
    // @ts-expect-error - upper must be number | null | undefined
    numCol.clip(0, "10");
});

testType("Negative: invalid lower bound boolean", () => {
    // @ts-expect-error - lower must be number | null | undefined
    numCol.clip(false, 10);
});

testType("Negative: invalid upper bound ColumnExpr", () => {
    // @ts-expect-error - upper must be number | null | undefined
    numCol.clip(0, numCol);
});

testType("Negative: too many arguments", () => {
    // @ts-expect-error - clip accepts at most 2 arguments
    numCol.clip(0, 10, 20);
});
