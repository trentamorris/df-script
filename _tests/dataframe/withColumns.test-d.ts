import type { DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";
import { $df } from "df-script";

// Setup base test DataFrame types
interface BaseUser {
    id: number;
    username: string;
    isActive: boolean;
}

declare const df: DataFrame<BaseUser>;

testType("Appending a single new typed column preserves original schema and adds the new column", () => {
    const dfSingleNew = df.withColumns<{ age: number }>($df.col("id").alias("age"));
    type _Test1_SingleNew = Expect<Equal<typeof dfSingleNew, DataFrame<BaseUser & { age: number }>>>;
});

testType("Appending multiple distinct columns in a single evaluation", () => {
    const dfMultiNew = df.withColumns<{ score: number; tags: string[] }>(
        $df.col("id").mul(10).alias("score"),
        $df.lit(["admin"]).alias("tags")
    );
    type _Test2_MultiNew = Expect<Equal<typeof dfMultiNew, DataFrame<BaseUser & { score: number; tags: string[] }>>>;
});

testType("Default withColumns (no generic specified) preserves original id type", () => {
    const dfDefault = df.withColumns($df.col("id").alias("extra"));
    type OriginalId = (typeof dfDefault extends DataFrame<infer R> ? R["id"] : never);
    type _Test3_OriginalIdPreserved = Expect<Equal<OriginalId, number>>;
});

testType("Default withColumns (no generic specified) preserves original username type", () => {
    const dfDefault = df.withColumns($df.col("id").alias("extra"));
    type OriginalUsername = (typeof dfDefault extends DataFrame<infer R> ? R["username"] : never);
    type _Test3_OriginalUsernamePreserved = Expect<Equal<OriginalUsername, string>>;
});

testType("Overriding existing column type: overriding a number column with a string column", () => {
    const dfOverridden = df.withColumns<{ id: string }>($df.col("id").cast($df.Utf8).alias("id"));
    type OverriddenIdType = (typeof dfOverridden extends DataFrame<infer R> ? R["id"] : never);
    type _Test4_OverriddenId = Expect<Equal<OverriddenIdType, number & string>>;
});

testType("Zero-argument withColumns preserves schema cleanly", () => {
    const dfNoArgs = df.withColumns();
    type _Test5_NoArgsPreserves = Expect<Equal<
        (typeof dfNoArgs extends DataFrame<infer R> ? R["username"] : never),
        string
    >>;
});

testType("Sequential chaining of withColumns accumulates schema fields cumulatively", () => {
    const dfChained = df
        .withColumns<{ step1: number }>($df.lit(1).alias("step1"))
        .withColumns<{ step2: string }>($df.lit("done").alias("step2"));
    type _Test6_Chained = Expect<Equal<
        typeof dfChained,
        DataFrame<BaseUser & { step1: number } & { step2: string }>
    >>;
});

testType("Adding complex nested structure and nullable union fields", () => {
    interface ComplexMeta {
        createdAt: Date;
        settings: { theme: "light" | "dark" } | null;
    }
    const dfComplex = df.withColumns<{ meta: ComplexMeta }>($df.lit({} as any).alias("meta"));
    type ExtractedMeta = (typeof dfComplex extends DataFrame<infer R> ? R["meta"] : never);
    type _Test7_ComplexNested = Expect<Equal<ExtractedMeta, ComplexMeta>>;
});

testType("Row extraction via toDicts() reflects original field type", () => {
    const rows = df.withColumns<{ rank: number }>($df.lit(1).alias("rank")).toDicts();
    type _Test8_RowFieldId = Expect<Equal<typeof rows[0]["id"], number>>;
});

testType("Row extraction via toDicts() reflects added field type", () => {
    const rows = df.withColumns<{ rank: number }>($df.lit(1).alias("rank")).toDicts();
    type _Test8_RowFieldRank = Expect<Equal<typeof rows[0]["rank"], number>>;
});

testType("withColumns on an untyped DataFrame<any> naturally preserves any-propagation", () => {
    const dfAny: DataFrame<any> = null!;
    const dfAnyExtended = dfAny.withColumns<{ total: number }>($df.lit(42).alias("total"));
    type AnyExtendedTotal = (typeof dfAnyExtended extends DataFrame<infer R> ? R["total"] : never);
    type _Test9_AnyPropagatesAny = Expect<Equal<AnyExtendedTotal, any>>;
});

testType("Columns getter reflects accumulated keys union on extended DataFrame", () => {
    const extendedCols = df.withColumns<{ score: number }>($df.lit(100).alias("score")).columns;
    type _Test10_ColumnsType = Expect<Equal<
        typeof extendedCols,
        Array<"id" | "username" | "isActive" | "score">
    >>;
});

testType("Negative type tests", () => {
    // @ts-expect-error - invalid argument type to withColumns
    df.withColumns(123);
});

testType("Object map argument with expression values", () => {
    const dfObj = df.withColumns<{ doubled: number; label: string }>({
        doubled: $df.col("id").mul(2),
        label: $df.col("username")
    });
    type _Test14_ObjMap = Expect<Equal<typeof dfObj, DataFrame<BaseUser & { doubled: number; label: string }>>>;
});

testType("Object map argument with literal values", () => {
    const dfObjLit = df.withColumns<{ flag: boolean; count: number }>({
        flag: true,
        count: 0
    });
    type _Test15_ObjLit = Expect<Equal<typeof dfObjLit, DataFrame<BaseUser & { flag: boolean; count: number }>>>;
});

testType("Array argument containing expressions", () => {
    const dfArr = df.withColumns<{ doubled: number; tripled: number }>([
        $df.col("id").mul(2).alias("doubled"),
        $df.col("id").mul(3).alias("tripled")
    ]);
    type _Test16_ArrExpr = Expect<Equal<typeof dfArr, DataFrame<BaseUser & { doubled: number; tripled: number }>>>;
});

testType("Mixed array argument with column name, expression, and object map", () => {
    const dfMixed = df.withColumns<{ extra: number; mapped: string }>([
        "id",
        $df.lit(1).alias("extra"),
        { mapped: $df.lit("ok") }
    ]);
    type _Test17_MixedArr = Expect<Equal<typeof dfMixed, DataFrame<BaseUser & { extra: number; mapped: string }>>>;
});

testType("String column name argument is accepted", () => {
    const dfStr = df.withColumns("id", "username");
    type _Test18_StrArg = Expect<Equal<
        (typeof dfStr extends DataFrame<infer R> ? R["id"] : never),
        number
    >>;
});

testType("Empty array argument preserves schema", () => {
    const dfEmptyArr = df.withColumns([]);
    type _Test19_EmptyArr = Expect<Equal<
        (typeof dfEmptyArr extends DataFrame<infer R> ? R["username"] : never),
        string
    >>;
});

testType("Empty object map argument preserves schema", () => {
    const dfEmptyObj = df.withColumns({});
    type _Test20_EmptyObj = Expect<Equal<
        (typeof dfEmptyObj extends DataFrame<infer R> ? R["isActive"] : never),
        boolean
    >>;
});

testType("Explicit empty generic <{}> preserves exact BaseUser schema", () => {
    const dfEmptyGen = df.withColumns<{}>($df.lit(1).alias("temp"));
    type _Test21_EmptyGen = Expect<Equal<typeof dfEmptyGen, DataFrame<BaseUser & {}>>>;
});

testType("Empty DataFrame DataFrame<{}> extended with new columns", () => {
    const dfEmpty: DataFrame<{}> = null!;
    const dfEmptyExt = dfEmpty.withColumns<{ a: number; b: string }>(
        $df.lit(1).alias("a"),
        $df.lit("x").alias("b")
    );
    type _Test22_EmptyDf = Expect<Equal<typeof dfEmptyExt, DataFrame<{} & { a: number; b: string }>>>;
});

testType("Untyped DataFrame<RowRecord> extended with typed column", () => {
    const dfRec: DataFrame<RowRecord> = null!;
    const dfRecExt = dfRec.withColumns<{ score: number }>($df.lit(10).alias("score"));
    type ScoreType = typeof dfRecExt extends DataFrame<infer R> ? R["score"] : never;
    type _Test23_RowRecord = Expect<Equal<ScoreType, number>>;
});

testType("Nullable and optional fields in NewCols", () => {
    const dfNullOpt = df.withColumns<{ note?: string; deletedAt: Date | null }>(
        $df.lit(null).alias("deletedAt")
    );
    type DeletedAtType = typeof dfNullOpt extends DataFrame<infer R> ? R["deletedAt"] : never;
    type NoteType = typeof dfNullOpt extends DataFrame<infer R> ? R["note"] : never;
    type _Test24_DeletedAt = Expect<Equal<DeletedAtType, Date | null>>;
    type _Test24_Note = Expect<Equal<NoteType, string | undefined>>;
});

testType("Base DataFrame with nullable/optional columns preserves them", () => {
    interface NullableUser {
        id: number;
        nickname?: string | null;
    }
    const dfNullable: DataFrame<NullableUser> = null!;
    const dfExt = dfNullable.withColumns<{ verified: boolean }>($df.lit(true).alias("verified"));
    type NickType = typeof dfExt extends DataFrame<infer R> ? R["nickname"] : never;
    type _Test25_BaseNullable = Expect<Equal<NickType, string | null | undefined>>;
});

testType("Invalid boolean argument type", () => {
    // @ts-expect-error - boolean is not a valid SelectArg
    df.withColumns(true);
});

testType("Invalid null argument type", () => {
    // @ts-expect-error - null is not a valid SelectArg
    df.withColumns(null);
});

testType("Invalid undefined argument type", () => {
    // @ts-expect-error - undefined is not a valid SelectArg
    df.withColumns(undefined);
});

testType("Invalid symbol argument type", () => {
    // @ts-expect-error - symbol is not a valid SelectArg
    df.withColumns(Symbol("col"));
});

testType("Array containing number element is accepted due to RowRecord compatibility", () => {
    const dfArrNum = df.withColumns([123]);
    type _Test30_ArrNum = Expect<Equal<
        (typeof dfArrNum extends DataFrame<infer R> ? R["id"] : never),
        number
    >>;
});

testType("Invalid generic constraint: primitive string does not satisfy RowRecord", () => {
    // @ts-expect-error - string does not satisfy RowRecord
    df.withColumns<string>($df.lit("a").alias("a"));
});

testType("Invalid generic constraint: number does not satisfy RowRecord", () => {
    // @ts-expect-error - number does not satisfy RowRecord
    df.withColumns<number>($df.lit(1).alias("a"));
});

testType("Invalid generic constraint: null does not satisfy RowRecord", () => {
    // @ts-expect-error - null does not satisfy RowRecord
    df.withColumns<null>($df.lit(null).alias("a"));
});

testType("Array type generic satisfies RowRecord in TypeScript", () => {
    const dfArrGen = df.withColumns<number[]>($df.lit([1]).alias("a"));
    type _Test34_ArrGen = Expect<Equal<typeof dfArrGen, DataFrame<BaseUser & number[]>>>;
});

testType("Triple sequential chaining accumulates all columns", () => {
    const dfTriple = df
        .withColumns<{ a: number }>($df.lit(1).alias("a"))
        .withColumns<{ b: string }>($df.lit("b").alias("b"))
        .withColumns<{ c: boolean }>($df.lit(true).alias("c"));
    type _Test35_TripleChain = Expect<Equal<
        typeof dfTriple,
        DataFrame<BaseUser & { a: number } & { b: string } & { c: boolean }>
    >>;
});

testType("Readonly array/tuple argument is accepted", () => {
    const ro = [$df.col("id").alias("x")] as const;
    const dfRo = df.withColumns(ro);
    type _Test36_Readonly = Expect<Equal<
        (typeof dfRo extends DataFrame<infer R> ? R["id"] : never),
        number
    >>;
});
