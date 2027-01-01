import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

testType("Namespace method exists on str", () => {
    const fn = colExpr.str.encode;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof colExpr.str.encode>>;
});

testType("encode({ encoding: \"hex\" }) returns ColumnExpr<string>", () => {
    const expr = colExpr.str.encode({ encoding: "hex" });
    type _Test2_Hex = Expect<Equal<typeof expr, ColumnExpr<string>>>;
});

testType("encode({ encoding: \"base64\" }) returns ColumnExpr<string>", () => {
    const expr = colExpr.str.encode({ encoding: "base64" });
    type _Test3_Base64 = Expect<Equal<typeof expr, ColumnExpr<string>>>;
});

testType("Chaining encode -> decode returns ColumnExpr<string>", () => {
    const expr = colExpr.str.encode({ encoding: "hex" }).str.decode({ encoding: "hex" });
    type _Test4_Chain = Expect<Equal<typeof expr, ColumnExpr<string>>>;
});

testType("DataFrame select accepts encode expression", () => {
    const selected = df.select(colExpr.str.encode({ encoding: "hex" }).alias("out"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: invalid encoding option", () => {
    // @ts-expect-error - base64url is not a supported encoding
    colExpr.str.encode({ encoding: "base64url" });
});

testType("Negative: missing options argument", () => {
    // @ts-expect-error - encode() requires options argument
    colExpr.str.encode();
});

testType("Negative: invalid alias argument", () => {
    // @ts-expect-error - alias() requires a string
    colExpr.str.encode({ encoding: "hex" }).alias(123);
});
