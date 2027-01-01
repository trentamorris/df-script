import { $df } from "df-script";
import type { ColumnExpr, DataFrame, EwmKurtOptions, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");

testType("Method signature accepts EwmKurtOptions and returns ColumnExpr<number | null>", () => {
    type _Test1_Sig = Expect<Equal<typeof numCol.ewmKurt, (options: EwmKurtOptions) => ColumnExpr<number | null>>>;
});

testType("Return type with alpha is ColumnExpr<number | null>", () => {
    const expr = numCol.ewmKurt({ alpha: 0.5 });
    type _Test2_Ret = Expect<Equal<typeof expr, ColumnExpr<number | null>>>;
});

testType("Return type with span, com, halfLife options", () => {
    const eSpan = numCol.ewmKurt({ span: 3 });
    const eCom = numCol.ewmKurt({ com: 1 });
    const eHl = numCol.ewmKurt({ halfLife: "2s", by: "a" });
    type _Test3_Span = Expect<Equal<typeof eSpan, ColumnExpr<number | null>>>;
    type _Test3_Com = Expect<Equal<typeof eCom, ColumnExpr<number | null>>>;
    type _Test3_Hl = Expect<Equal<typeof eHl, ColumnExpr<number | null>>>;
});

testType("Alias preserves type and df.select returns DataFrame", () => {
    const out = df.select(numCol.ewmKurt({ alpha: 0.5, adjust: false, ignoreNulls: true, minSamples: 2 }).alias("kt"));
    type _Test4_DF = Expect<Equal<typeof out, DataFrame<RowRecord>>>;
});

testType("Window .over() returns ColumnExpr<number | null>", () => {
    const w = numCol.ewmKurt({ alpha: 0.5 }).over("b");
    type _Test5_Over = Expect<Equal<typeof w, ColumnExpr<number | null>>>;
});

testType("Negative type checks", () => {
    // @ts-expect-error options argument is required
    numCol.ewmKurt();
    // @ts-expect-error unknown option property
    numCol.ewmKurt({ alpha: 0.5, bogus: true });
    // @ts-expect-error invalid alpha type
    numCol.ewmKurt({ alpha: "0.5" });
});
