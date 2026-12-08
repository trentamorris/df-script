import type { DataFrame } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { $df } from "df-script";

interface BaseRow {
    id: number;
    name: string;
}

declare const df: DataFrame<BaseRow>;

/** 1. Default insertColumn without generic infers inserted key K with unknown value */ {
    const dfDefault = df.insertColumn(0, "score", $df.lit(10));
    type _Test1_InfersKeyK = Expect<Equal<typeof dfDefault, DataFrame<BaseRow & Record<"score", unknown>>>>;
}

/** 2. Explicit generic U extends T with the inserted column type */ {
    const dfTyped = df.insertColumn<"score", { score: number }>(1, "score", $df.lit(100));
    type _Test2_ExplicitInserted = Expect<Equal<typeof dfTyped, DataFrame<BaseRow & { score: number }>>>;
}

/** 3. .columns reflects original + inserted column keys */ {
    const dfTyped = df.insertColumn<"score", { score: number }>(1, "score", $df.lit(100));
    const colsTyped = dfTyped.columns;
    type _Test3_Columns = Expect<Equal<typeof colsTyped, Array<"id" | "name" | "score">>>;
}

/** 4. Chaining insertColumn -> item() preserves exact scalar type for inserted column */ {
    const dfTyped = df.insertColumn<"score", { score: number }>(1, "score", $df.lit(100));
    const scoreVal = dfTyped.item(0, "score");
    type _Test4_ChainedItemScore = Expect<Equal<typeof scoreVal, number>>;
}

/** 5. Chaining insertColumn -> item() preserves exact scalar type for original column */ {
    const dfTyped = df.insertColumn<"score", { score: number }>(1, "score", $df.lit(100));
    const nameVal = dfTyped.item(0, "name");
    type _Test5_ChainedItemName = Expect<Equal<typeof nameVal, string>>;
}

/** 6. Sequential insertColumn calls accumulate schema fields */ {
    const dfChained = df
        .insertColumn<"step1", { step1: boolean }>(0, "step1", $df.lit(true))
        .insertColumn<"step2", { step2: string }>(2, "step2", $df.lit("ok"));
    type _Test6_ChainedAccumulates = Expect<Equal<
        typeof dfChained,
        DataFrame<BaseRow & { step1: boolean } & { step2: string }>
    >>;
}

/** 7. Overwriting an existing column with a new type via insertColumn */ {
    const dfOverwrite = df.insertColumn<"id", { id: string }>(0, "id", $df.col("id").cast($df.Utf8));
    type OverwrittenId = typeof dfOverwrite extends DataFrame<infer R> ? R["id"] : never;
    type _Test7_OverwriteId = Expect<Equal<OverwrittenId, number & string>>;
}

/** 8. toDicts() on chained insertColumn reflects all accumulated fields */ {
    const dfChained = df
        .insertColumn<"step1", { step1: boolean }>(0, "step1", $df.lit(true))
        .insertColumn<"step2", { step2: string }>(2, "step2", $df.lit("ok"));
    const rowsChained = dfChained.toDicts();
    type _Test8_ToDictsChained = Expect<Equal<
        typeof rowsChained,
        Array<BaseRow & { step1: boolean } & { step2: string }>
    >>;
}

/** 9. insertColumn on DataFrame<any> naturally propagates any */ {
    const dfAny: DataFrame<any> = null!;
    const dfAnyInserted = dfAny.insertColumn<"extra", { extra: number }>(0, "extra", $df.lit(1));
    type AnyExtra = typeof dfAnyInserted extends DataFrame<infer R> ? R["extra"] : never;
    type _Test9_AnyPropagates = Expect<Equal<AnyExtra, any>>;
}

/** 10. Negative type tests */ {
    // @ts-expect-error - index must be a number
    df.insertColumn("0", "bad", $df.lit(1));
}
