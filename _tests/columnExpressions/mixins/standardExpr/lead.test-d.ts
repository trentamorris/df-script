import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

testType("Method exists on ColumnExpr", () => {
    const fn = numCol.lead;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof numCol.lead>>;
});

testType("Return type preserves column generic T", () => {
    const numLead = numCol.lead();
    const boolLead = boolCol.lead(2);
    type _Test2a = Expect<Equal<typeof numLead, ColumnExpr<number>>>;
    type _Test2b = Expect<Equal<typeof boolLead, ColumnExpr<boolean>>>;
});

testType("Accepts optional fillValue in options object", () => {
    const r1 = numCol.lead(1, { fillValue: 0 });
    const r2 = numCol.lead(1, { fillValue: null });
    const r3 = numCol.lead(1, {});
    type _Test3a = Expect<Equal<typeof r1, ColumnExpr<number>>>;
    type _Test3b = Expect<Equal<typeof r2, ColumnExpr<number>>>;
    type _Test3c = Expect<Equal<typeof r3, ColumnExpr<number>>>;
});
