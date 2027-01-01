import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ d: [new Date()] });
const colExpr = $df.col<Date>("d");

testType("Namespace method exists on dt", () => {
    const fn = colExpr.dt.totalMicroseconds;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof colExpr.dt.totalMicroseconds>>;
});

testType("Namespace property is accessible on ColumnExpr", () => {
    const ns = colExpr.dt;
    type _Test2_Namespace = Expect<Equal<typeof ns, typeof colExpr.dt>>;
});

testType("DataFrame select accepts ColumnExpr", () => {
    const selected = df.select(colExpr.alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: invalid alias argument", () => {
    // @ts-expect-error - alias() requires a string
    colExpr.alias(123);
});
