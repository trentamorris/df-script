import type { DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";

interface UserRow {
    id: number;
    name: string;
    role: string;
}

declare const df: DataFrame<UserRow>;
declare const dfGeneric: DataFrame<RowRecord>;

testType("unique() without arguments preserves exact schema T", () => {
    const uniqAll = df.unique();
    type _Test1_NoArgsPreservesT = Expect<Equal<typeof uniqAll, DataFrame<UserRow>>>;
});

testType("unique(\"role\") with single column key preserves T", () => {
    const uniqOne = df.unique("role");
    type _Test2_SingleKeyPreservesT = Expect<Equal<typeof uniqOne, DataFrame<UserRow>>>;
});

testType("unique([\"id\", \"role\"]) with array of keys preserves T", () => {
    const uniqMulti = df.unique(["id", "role"]);
    type _Test3_MultiKeyPreservesT = Expect<Equal<typeof uniqMulti, DataFrame<UserRow>>>;
});

testType("DataFrame<RowRecord> preserves RowRecord", () => {
    const uniqGeneric = dfGeneric.unique("a");
    type _Test4_RowRecord = Expect<Equal<typeof uniqGeneric, DataFrame<RowRecord>>>;
});

testType("Negative type test: \"missing\" is not a key of UserRow", () => {
    // @ts-expect-error - "missing" is not a key of UserRow
    df.unique("missing");
});

testType("Negative type test: numeric index is not a valid column key", () => {
    // @ts-expect-error - numeric index is not a valid column key
    df.unique(0);
});
