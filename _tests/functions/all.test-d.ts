import type { ColumnExpr, RowRecord } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";
import { $df } from "df-script";

testType("$df.all() returns ColumnExpr<RowRecord> by default", () => {
    const allDefault = $df.all();
    type _Test = Expect<Equal<typeof allDefault, ColumnExpr<RowRecord>>>;
});

testType("$df.all<T>() preserves explicit schema T", () => {
    interface UserRow {
        id: number;
        name: string;
    }
    const allTyped = $df.all<UserRow>();
    type _Test = Expect<Equal<typeof allTyped, ColumnExpr<UserRow>>>;
});

testType("Negative type tests", () => {
    // @ts-expect-error - all() takes no arguments
    $df.all("id");
});
