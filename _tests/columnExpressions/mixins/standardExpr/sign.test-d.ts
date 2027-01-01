import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

testType("Returns ColumnExpr<number>", () => {
    const res = numCol.sign();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Supports chaining with alias() and arithmetic", () => {
    const aliased = numCol.sign().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
    const chained = numCol.sign().add(1);
    type _Test2_Chained = Expect<Equal<typeof chained, ColumnExpr<number>>>;
});

testType("Works inside df.select() and df.withColumns()", () => {
    const selected = df.select(numCol.sign().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
    const added = df.withColumns({ out: numCol.sign() });
    type _Test3_WithColumns = Expect<Equal<typeof added, DataFrame<RowRecord>>>;
});

testType("Available on boolean column expression (returns ColumnExpr<number>)", () => {
    const res = boolCol.sign();
    type _Test4_Bool = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - sign() takes 0 arguments
    numCol.sign("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - sign() takes 0 arguments
    numCol.sign(123);
});
