import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ st: [{ x: 1 }] });
const colExpr = $df.col<{ x: number }>("st");

testType("Namespace method exists on struct", () => {
    const fn = colExpr.struct.renameFields;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof colExpr.struct.renameFields>>;
});

testType("Namespace property is accessible on ColumnExpr", () => {
    const ns = colExpr.struct;
    type _Test2_Namespace = Expect<Equal<typeof ns, typeof colExpr.struct>>;
});

testType("DataFrame select accepts ColumnExpr", () => {
    const selected = df.select(colExpr.alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: invalid alias argument", () => {
    // @ts-expect-error - alias() requires a string
    colExpr.alias(123);
});
