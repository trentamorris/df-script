import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1.0, 2.0], b: [1.0, 3.0] });
const numCol = $df.col<number>("a");

testType("Method exists on ColumnExpr", () => {
    const fn = numCol.isClose;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof numCol.isClose>>;
});

testType("Returns ColumnExpr<boolean> with scalar argument", () => {
    const res = numCol.isClose(1.0);
    type _Test2_Return = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Accepts ColumnExpr argument", () => {
    const res = numCol.isClose($df.col("b"));
    type _Test3_ColArg = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Accepts array literal argument", () => {
    const res = numCol.isClose([1.0, 2.0]);
    type _Test4_ArrayArg = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Accepts full IsCloseOptions object", () => {
    const res = numCol.isClose(1.0, { absTol: 1e-6, relTol: 1e-5, nansEqual: true });
    type _Test5_Options = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Accepts empty options object", () => {
    const res = numCol.isClose(1.0, {});
    type _Test6_EmptyOptions = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.isClose(1.0).alias("out");
    type _Test7_Alias = Expect<Equal<typeof aliased, ColumnExpr<boolean>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.isClose($df.col("b")).alias("out"));
    type _Test8_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: missing required first argument", () => {
    // @ts-expect-error - isClose() requires at least 1 argument
    numCol.isClose();
});

testType("Negative: unknown option property", () => {
    // @ts-expect-error - invalid option key
    numCol.isClose(1.0, { unknownTol: 0.1 });
});

testType("Negative: wrong option value type", () => {
    // @ts-expect-error - absTol must be a number
    numCol.isClose(1.0, { absTol: "1e-6" });
});
