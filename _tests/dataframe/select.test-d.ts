import type { DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";
import { $df } from "df-script";

interface TestUser {
    id: number;
    username: string;
    isActive: boolean;
}

declare const df: DataFrame<TestUser>;

testType("Explicit generic parameter defines projected single-column DataFrame schema", () => {
    const dfSingle = df.select<{ id: number }>("id");
    type _Test1_SingleCol = Expect<Equal<typeof dfSingle, DataFrame<{ id: number }>>>;
});

testType("Explicit multi-column generic parameter defines projected multi-column schema", () => {
    const dfMulti = df.select<{ id: number; username: string }>("id", "username");
    type _Test2_MultiCol = Expect<Equal<typeof dfMulti, DataFrame<{ id: number; username: string }>>>;
});

testType("Selection with column expression aliases preserving custom output types", () => {
    const dfAliased = df.select<{ user_id: number; status: string }>(
        $df.col("id").alias("user_id"),
        $df.col("isActive").cast($df.Utf8).alias("status")
    );
    type _Test3_Aliased = Expect<Equal<typeof dfAliased, DataFrame<{ user_id: number; status: string }>>>;
});

testType("Default / untyped select falls back to DataFrame<RowRecord>", () => {
    const dfDefault = df.select("id", "username");
    type _Test4_DefaultRowRecord = Expect<Equal<typeof dfDefault, DataFrame<RowRecord>>>;
});

testType("Zero-argument select() falls back to DataFrame<RowRecord>", () => {
    const dfEmpty = df.select();
    type _Test5_EmptySelect = Expect<Equal<typeof dfEmpty, DataFrame<RowRecord>>>;
});

testType("Array argument form select([\"id\", \"username\"]) defaults to DataFrame<RowRecord>", () => {
    const dfArrayArg = df.select(["id", "username"]);
    type _Test6_ArrayArg = Expect<Equal<typeof dfArrayArg, DataFrame<RowRecord>>>;
});

testType("Extracting rows via toDicts() on a typed select preserves projected record types", () => {
    const rows = df.select<{ id: number }>("id").toDicts();
    type _Test7_ToDicts = Expect<Equal<typeof rows, Array<{ id: number }>>>;
});

testType("Columns getter on typed select reflects projected keys union", () => {
    const cols = df.select<{ id: number; username: string }>("id", "username").columns;
    type _Test8_Columns = Expect<Equal<typeof cols, Array<"id" | "username">>>;
});

testType("Select on an untyped DataFrame<any> allows projecting into a strictly typed schema", () => {
    const dfAny: DataFrame<any> = null!;
    const dfProjected = dfAny.select<{ count: number }>("count");
    type _Test9_ProjectAny = Expect<Equal<typeof dfProjected, DataFrame<{ count: number }>>>;
});

testType("Chaining select after withColumns cleanly transitions schema", () => {
    const dfChained = df
        .withColumns<{ score: number }>($df.lit(100).alias("score"))
        .select<{ username: string; score: number }>("username", "score");
    type _Test10_ChainedSelect = Expect<Equal<typeof dfChained, DataFrame<{ username: string; score: number }>>>;
});

testType("Record-mapping syntax with explicit generic preserves projected schema", () => {
    const dfRecord = df.select<{ person_name: string; doubled: number }>({
        person_name: $df.col("name"),
        doubled: $df.col("id").mul(2)
    });
    type _Test11_RecordMapping = Expect<Equal<typeof dfRecord, DataFrame<{ person_name: string; doubled: number }>>>;
});

testType("Pick<T, K> utility type works seamlessly with select", () => {
    const dfPicked = df.select<Pick<TestUser, "id" | "isActive">>("id", "isActive");
    type _Test12_PickUtility = Expect<Equal<typeof dfPicked, DataFrame<Pick<TestUser, "id" | "isActive">>>>;
});

testType("Negative type tests", () => {
    // @ts-expect-error - invalid argument type to select
    df.select(123);
});
