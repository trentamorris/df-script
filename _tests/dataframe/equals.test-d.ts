import type { DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";

interface UserA {
    id: number;
    name: string;
}

interface UserB {
    id: number;
    score: number;
}

declare const dfA: DataFrame<UserA>;
declare const dfB: DataFrame<UserB>;
declare const dfGeneric: DataFrame<RowRecord>;

testType("Comparing two typed DataFrames returns boolean", () => {
    const eq1 = dfA.equals(dfA);
    type _Test1_SameSchema = Expect<Equal<typeof eq1, boolean>>;
});

testType("Comparing DataFrames with different schemas returns boolean", () => {
    const eq2 = dfA.equals(dfB, { nullsEqual: false });
    type _Test2_DiffSchema = Expect<Equal<typeof eq2, boolean>>;
});

testType("Comparing against DataFrame<RowRecord> returns boolean", () => {
    const eq3 = dfA.equals(dfGeneric);
    type _Test3_RowRecord = Expect<Equal<typeof eq3, boolean>>;
});

testType("Comparing against Pick<UserA, \"id\"> returns boolean", () => {
    const eq4 = dfA.equals(dfA.select<Pick<UserA, "id">>("id"));
    type _Test4_PickAndAny = Expect<Equal<typeof eq4, boolean>>;
});

testType("Comparing against DataFrame<any> returns boolean", () => {
    const dfAny = null as unknown as DataFrame<any>;
    const eq5 = dfA.equals(dfAny);
    type _Test5_Any = Expect<Equal<typeof eq5, boolean>>;
});

testType("Negative type test: equals requires a DataFrame", () => {
    // @ts-expect-error - equals requires a DataFrame
    dfA.equals({ id: 1 });
});
