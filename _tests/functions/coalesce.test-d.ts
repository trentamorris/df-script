import type { ColumnExpr, RowRecord } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";
import { $df } from "df-script";

testType("$df.coalesce() returns ColumnExpr<RowRecord> by default", () => {
    const coalDefault = $df.coalesce($df.col("a"), $df.col("b"), $df.lit(0));
    type _Test = Expect<Equal<typeof coalDefault, ColumnExpr<RowRecord>>>;
});

testType("$df.coalesce<T>() preserves explicit schema T", () => {
    interface UserRow {
        a: number | null;
        b: number | null;
    }
    const coalTyped = $df.coalesce<UserRow>($df.col("a"), $df.col("b"));
    type _Test = Expect<Equal<typeof coalTyped, ColumnExpr<UserRow>>>;
});

testType("Negative type tests", () => {
    // @ts-expect-error - invalid argument type to coalesce
    $df.coalesce({});
});
