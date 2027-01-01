import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["pre-hello"] });
const colExpr = $df.col<string>("s");

testType("Namespace method exists on str with exact signature", () => {
    const fn = colExpr.str.stripPrefix;
    type _Test1_Sig = Expect<Equal<typeof fn, (prefix: string) => ColumnExpr<string>>>;
});

testType("Return type of stripPrefix is ColumnExpr<string>", () => {
    const res = colExpr.str.stripPrefix("pre-");
    type _Test2_Return = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("DataFrame select accepts stripPrefix expression", () => {
    const selected = df.select(colExpr.str.stripPrefix("pre-").alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("DataFrame withColumns accepts stripPrefix expression", () => {
    const added = df.withColumns(colExpr.str.stripPrefix("pre-").alias("out"));
    type _Test4_WithColumns = Expect<Equal<typeof added, DataFrame<RowRecord>>>;
});

testType("Negative: missing prefix argument", () => {
    // @ts-expect-error - stripPrefix() requires a prefix string
    colExpr.str.stripPrefix();
});

testType("Negative: non-string prefix argument", () => {
    // @ts-expect-error - stripPrefix() requires a string
    colExpr.str.stripPrefix(123);
});
