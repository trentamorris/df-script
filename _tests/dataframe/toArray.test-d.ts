import type { DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";
import { $df } from "df-script";

interface RichRow {
    id: number;
    name: string;
    active: boolean;
    score: number | null;
    createdAt: Date;
    bigId: bigint;
    tags: string[];
}

declare const df: DataFrame<RichRow>;
declare const dfGeneric: DataFrame<RowRecord>;

testType("Number column infers number[]", () => {
    const ids = df.toArray("id");
    type _Test1_NumberArr = Expect<Equal<typeof ids, number[]>>;
});

testType("String column infers string[]", () => {
    const names = df.toArray("name");
    type _Test2_StringArr = Expect<Equal<typeof names, string[]>>;
});

testType("Boolean column infers boolean[]", () => {
    const actives = df.toArray("active");
    type _Test3_BooleanArr = Expect<Equal<typeof actives, boolean[]>>;
});

testType("Nullable column infers Array<number | null>", () => {
    const scores = df.toArray("score");
    type _Test4_NullableArr = Expect<Equal<typeof scores, Array<number | null>>>;
});

testType("Date column infers Date[]", () => {
    const dates = df.toArray("createdAt");
    type _Test5_DateArr = Expect<Equal<typeof dates, Date[]>>;
});

testType("BigInt column infers bigint[]", () => {
    const bigIds = df.toArray("bigId");
    type _Test6_BigIntArr = Expect<Equal<typeof bigIds, bigint[]>>;
});

testType("Nested array column infers string[][]", () => {
    const tags = df.toArray("tags");
    type _Test7_NestedArr = Expect<Equal<typeof tags, string[][]>>;
});

testType("Expression argument with explicit R override", () => {
    const doubled = df.toArray<keyof RichRow, number>($df.col("id").mul(2));
    type _Test8_ExprOverride = Expect<Equal<typeof doubled, number[]>>;
});

testType("DataFrame<RowRecord> falls back to any[]", () => {
    const genericArr = dfGeneric.toArray("anything");
    type _Test9_RowRecordFallback = Expect<Equal<typeof genericArr, any[]>>;
});

testType("Negative type test: invalid column name must fail to compile", () => {
    // @ts-expect-error - "missing" is not a key of RichRow
    df.toArray("missing");
});

testType("Negative type test: mismatched assigned array type must fail to compile", () => {
    // @ts-expect-error - return type of "id" is number[], not string[]
    const wrongArrType: string[] = df.toArray<"id">("id");
});
