import type { DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";

interface UserRow {
    id: number;
    name: string;
    score: number;
}

declare const df: DataFrame<UserRow>;
declare const dfGeneric: DataFrame<RowRecord>;

testType("sort({ by: \"id\" }) preserves exact schema T", () => {
    const sortedOne = df.sort({ by: "id" });
    type _Test1_SortOne = Expect<Equal<typeof sortedOne, DataFrame<UserRow>>>;
});

testType("sort({ by: [\"id\", \"score\"], descending: [false, true] }) preserves T", () => {
    const sortedMulti = df.sort({ by: ["id", "score"], descending: [false, true] });
    type _Test2_SortMulti = Expect<Equal<typeof sortedMulti, DataFrame<UserRow>>>;
});

testType("Chaining sort -> item preserves exact scalar type", () => {
    const topName = df.sort({ by: "score", descending: true }).item(0, "name");
    type _Test3_ChainedItem = Expect<Equal<typeof topName, string>>;
});

testType("DataFrame<RowRecord> preserves RowRecord", () => {
    const genericSorted = dfGeneric.sort({ by: "a" });
    type _Test4_RowRecord = Expect<Equal<typeof genericSorted, DataFrame<RowRecord>>>;
});

testType("Negative type test: invalid descending type", () => {
    // @ts-expect-error - invalid descending type
    df.sort({ by: "id", descending: "yes" });
});

testType("Negative type test: \"missing\" is not a key of UserRow", () => {
    // @ts-expect-error - "missing" is not a key of UserRow
    df.sort({ by: "missing" });
});
