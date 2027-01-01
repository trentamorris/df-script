import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

testType("Namespace method exists on str", () => {
    const fn = colExpr.str.normalize;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof colExpr.str.normalize>>;
});

testType("Default call returns ColumnExpr<string>", () => {
    const res = colExpr.str.normalize();
    type _Test2_Default = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("Explicit NFC form returns ColumnExpr<string>", () => {
    const res = colExpr.str.normalize("NFC");
    type _Test3_NFC = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("Explicit NFD form returns ColumnExpr<string>", () => {
    const res = colExpr.str.normalize("NFD");
    type _Test4_NFD = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("Explicit NFKC form returns ColumnExpr<string>", () => {
    const res = colExpr.str.normalize("NFKC");
    type _Test5_NFKC = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("Explicit NFKD form returns ColumnExpr<string>", () => {
    const res = colExpr.str.normalize("NFKD");
    type _Test6_NFKD = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("DataFrame select accepts normalized ColumnExpr", () => {
    const selected = df.select(colExpr.str.normalize("NFC").alias("out"));
    type _Test7_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: invalid normalization form string", () => {
    // @ts-expect-error - invalid UnicodeNormalizeForm
    colExpr.str.normalize("INVALID");
});

testType("Negative: non-string normalization form argument", () => {
    // @ts-expect-error - form must be a UnicodeNormalizeForm string
    colExpr.str.normalize(123);
});
