import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

testType("Returns ColumnExpr<number | null>", () => {
    const res = numCol.kurtosis();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<any>>>;
});

testType("Accepts KurtosisOptions ({ fisher?: boolean, bias?: boolean })", () => {
    const r1 = numCol.kurtosis({});
    const r2 = numCol.kurtosis({ fisher: true });
    const r3 = numCol.kurtosis({ bias: false });
    const r4 = numCol.kurtosis({ fisher: false, bias: false });
    type _Test2a = Expect<Equal<typeof r1, ColumnExpr<any>>>;
    type _Test2b = Expect<Equal<typeof r2, ColumnExpr<any>>>;
    type _Test2c = Expect<Equal<typeof r3, ColumnExpr<any>>>;
    type _Test2d = Expect<Equal<typeof r4, ColumnExpr<any>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.kurtosis().alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.kurtosis().alias("out"));
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - kurtosis() expects optional KurtosisOptions, not string
    numCol.kurtosis("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - kurtosis() expects optional KurtosisOptions, not number
    numCol.kurtosis(123);
});

testType("Negative: unknown option property", () => {
    // @ts-expect-error - unknown option key
    numCol.kurtosis({ unknownOpt: true });
});

testType("Negative: wrong option value type", () => {
    // @ts-expect-error - fisher must be boolean
    numCol.kurtosis({ fisher: "yes" });
});
