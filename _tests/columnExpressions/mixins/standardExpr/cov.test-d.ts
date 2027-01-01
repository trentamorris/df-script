import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2, 3], b: [2, 4, 6] });
const numCol = $df.col<number>("a");

testType("Returns ColumnExpr<number | null> with ColumnExpr arg", () => {
    const res = numCol.cov($df.col<number>("b"));
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
});

testType("Accepts numeric literal arg", () => {
    const res = numCol.cov(2);
    type _Test2_Literal = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
});

testType("Accepts numeric array arg", () => {
    const res = numCol.cov([1, 2, 3]);
    type _Test3_Array = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.cov($df.col<number>("b")).alias("out");
    type _Test4_Alias = Expect<Equal<typeof aliased, ColumnExpr<number | null>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.cov($df.col<number>("b")).alias("out"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: missing required argument", () => {
    // @ts-expect-error - cov() requires an argument
    numCol.cov();
});

testType("Negative: string argument is not valid", () => {
    // @ts-expect-error - cov() does not accept string
    numCol.cov("invalid");
});

testType("Negative: boolean argument is not valid", () => {
    // @ts-expect-error - cov() does not accept boolean
    numCol.cov(true);
});
