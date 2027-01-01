import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");

testType("Method signature accepts zero arguments and returns ColumnExpr<number>", () => {
    type _Sig = Expect<Equal<typeof numCol.cosh, () => ColumnExpr<number>>>;
});

testType("Return type is ColumnExpr<number>", () => {
    const res = numCol.cosh();
    type _Ret = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.cosh().alias("out");
    type _Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.cosh().alias("out"));
    type _Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works inside df.withColumns()", () => {
    const withCol = df.withColumns(numCol.cosh().alias("out"));
    type _With = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - cosh() takes 0 arguments
    numCol.cosh("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - cosh() takes 0 arguments
    numCol.cosh(123);
});

testType("Negative: unexpected options object argument", () => {
    // @ts-expect-error - cosh() takes 0 arguments
    numCol.cosh({});
});
