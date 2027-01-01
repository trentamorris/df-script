import type { DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";

interface UserRow {
    id: number;
    name: string;
}

declare const df: DataFrame<UserRow>;
declare const dfGeneric: DataFrame<RowRecord>;

testType("limit(n) preserves exact schema T", () => {
    const limited = df.limit(5);
    type _Test1_PreservesT = Expect<Equal<typeof limited, DataFrame<UserRow>>>;
});

testType("limit(n, options) with offset and from: \"end\" preserves T", () => {
    const limitedOpts = df.limit(3, { offset: 1, from: "end" });
    type _Test2_WithOptions = Expect<Equal<typeof limitedOpts, DataFrame<UserRow>>>;
});

testType("Chaining limit -> item preserves exact scalar type", () => {
    const firstId = df.limit(1).item(0, "id");
    type _Test3_ChainedItem = Expect<Equal<typeof firstId, number>>;
});

testType("DataFrame<RowRecord> preserves RowRecord", () => {
    const genericLimited = dfGeneric.limit(2);
    type _Test4_RowRecord = Expect<Equal<typeof genericLimited, DataFrame<RowRecord>>>;
});

testType("Negative type test: n must be a number", () => {
    // @ts-expect-error - n must be a number
    df.limit("5");
});

testType("Negative type test: invalid \"from\" option", () => {
    // @ts-expect-error - invalid "from" option
    df.limit(5, { from: "middle" });
});
