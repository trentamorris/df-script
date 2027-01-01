import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2] });
const numCol = $df.col<number>("a");

testType("Returns ColumnExpr", () => {
    const res = numCol.abs();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<any>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.abs().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.abs().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - abs() takes 0 arguments
    numCol.abs("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - abs() takes 0 arguments
    numCol.abs(123);
});

testType("Works on bigint ColumnExpr", () => {
    const biCol = $df.col<bigint>("bi");
    const res = biCol.abs();
    type _Test6_BigInt = Expect<Equal<typeof res, ColumnExpr<any>>>;
});

testType("Works on $df.lit()", () => {
    const litRes = $df.lit(-5).abs();
    type _Test7_Lit = Expect<Equal<typeof litRes, ColumnExpr<any>>>;
});

testType("Works with withColumns(), over(), and chaining", () => {
    const withCol = df.withColumns(numCol.abs().alias("abs_a"));
    type _Test8_WithCol = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
    const windowed = numCol.abs().over("a");
    type _Test8_Over = Expect<Equal<typeof windowed, ColumnExpr<any>>>;
    const chained = numCol.abs().abs().alias("double_abs");
    type _Test8_Chain = Expect<Equal<typeof chained, ColumnExpr<any>>>;
});

testType("Negative: unexpected boolean / object arguments", () => {
    // @ts-expect-error - abs() takes 0 arguments
    numCol.abs(true);
    // @ts-expect-error - abs() takes 0 arguments
    numCol.abs({});
});
