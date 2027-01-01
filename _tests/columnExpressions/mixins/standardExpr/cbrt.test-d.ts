import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], arr: [[8, -27]] });
const numCol = $df.col<number>("a");
const arrCol = $df.col<number[]>("arr");

testType("Real method signature takes 0 arguments and returns ColumnExpr", () => {
    type CbrtSig = typeof numCol.cbrt;
    type _Test1_Sig = Expect<Equal<CbrtSig, () => ColumnExpr<any>>>;
});

testType("Returns ColumnExpr<any>", () => {
    const res = numCol.cbrt();
    type _Test2_Return = Expect<Equal<typeof res, ColumnExpr<any>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.cbrt().alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
});

testType("Supports chaining with abs() and round()", () => {
    const chained = numCol.cbrt().abs().round(2);
    type _Test4_Chain = Expect<Equal<typeof chained, ColumnExpr<any>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.cbrt().alias("out"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works inside df.withColumns()", () => {
    const withCol = df.withColumns(numCol.cbrt().alias("out"));
    type _Test6_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Works inside arr.eval()", () => {
    const evaled = arrCol.arr.eval($df.element().cbrt());
    type _Test7_ArrEval = Expect<Equal<typeof evaled, ColumnExpr<any>>>;
});

testType("Works with $df.lit()", () => {
    const litCbrt = $df.lit(27).cbrt();
    type _Test8_Lit = Expect<Equal<typeof litCbrt, ColumnExpr<any>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - cbrt() takes 0 arguments
    numCol.cbrt("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - cbrt() takes 0 arguments
    numCol.cbrt(123);
});

testType("Negative: unexpected boolean argument", () => {
    // @ts-expect-error - cbrt() takes 0 arguments
    numCol.cbrt(true);
});

testType("Negative: unexpected object argument", () => {
    // @ts-expect-error - cbrt() takes 0 arguments
    numCol.cbrt({});
});
