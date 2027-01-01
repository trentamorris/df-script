import { $df } from "df-script";
import type { ColumnExpr, DataFrame } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2, 3], t: [0, 1, 2], g: ["x", "x", "y"] });
const numCol = $df.col<number>("a");

testType("Method signature accepts options and returns ColumnExpr<number | null>", () => {
    type _Test1_Sig = Expect<Equal<ReturnType<typeof numCol.ewmSum>, ColumnExpr<number | null>>>;
});

testType("Return type is ColumnExpr<number | null>", () => {
    const expr = numCol.ewmSum({ alpha: 0.5 });
    type _Test2_Return = Expect<Equal<typeof expr, ColumnExpr<number | null>>>;
});

testType("Accepts span, com, halfLife (numeric & string with by), minSamples, ignoreNulls", () => {
    const e1 = numCol.ewmSum({ span: 3, minSamples: 2, ignoreNulls: true });
    const e2 = numCol.ewmSum({ com: 1 });
    const e3 = numCol.ewmSum({ halfLife: 2 });
    const e4 = numCol.ewmSum({ halfLife: "1h", by: "t" });
    type _T1 = Expect<Equal<typeof e1, ColumnExpr<number | null>>>;
    type _T2 = Expect<Equal<typeof e2, ColumnExpr<number | null>>>;
    type _T3 = Expect<Equal<typeof e3, ColumnExpr<number | null>>>;
    type _T4 = Expect<Equal<typeof e4, ColumnExpr<number | null>>>;
});

testType("Rejects omitted options or invalid option keys like adjust/bias/fisher", () => {
    // @ts-expect-error options argument is required
    numCol.ewmSum();
    // @ts-expect-error adjust is omitted from EwmSumOptions
    numCol.ewmSum({ alpha: 0.5, adjust: false });
    // @ts-expect-error bias is omitted from EwmSumOptions
    numCol.ewmSum({ alpha: 0.5, bias: true });
    // @ts-expect-error fisher is omitted from EwmSumOptions
    numCol.ewmSum({ alpha: 0.5, fisher: true });
    // @ts-expect-error unknown option key
    numCol.ewmSum({ alpha: 0.5, unknownOption: 1 });
    // @ts-expect-error alpha must be a number
    numCol.ewmSum({ alpha: "0.5" });
});

testType("Works with select, withColumns, alias, and over", () => {
    const r1 = df.select(numCol.ewmSum({ alpha: 0.5 }).alias("s"));
    const r2 = df.withColumns(numCol.ewmSum({ alpha: 0.5 }).over("g").alias("s"));
    type _R1 = Expect<Equal<typeof r1, DataFrame<Record<string, any>>>>;
    type _R2 = Expect<Equal<typeof r2, DataFrame<Record<string, any>>>>;
});
