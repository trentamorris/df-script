import type { DataFrame } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { $df } from "df-script";

// Setup base test DataFrame types
interface BaseUser {
    id: number;
    username: string;
    isActive: boolean;
}

declare const df: DataFrame<BaseUser>;

/** 1. Appending a single new typed column preserves original schema and adds the new column */ {
    const dfSingleNew = df.withColumns<{ age: number }>($df.col("id").alias("age"));
    type _Test1_SingleNew = Expect<Equal<typeof dfSingleNew, DataFrame<BaseUser & { age: number }>>>;
}

/** 2. Appending multiple distinct columns in a single evaluation */ {
    const dfMultiNew = df.withColumns<{ score: number; tags: string[] }>(
        $df.col("id").mul(10).alias("score"),
        $df.lit(["admin"]).alias("tags")
    );
    type _Test2_MultiNew = Expect<Equal<typeof dfMultiNew, DataFrame<BaseUser & { score: number; tags: string[] }>>>;
}

/** 3. Default withColumns (no generic specified) preserves original id type */ {
    const dfDefault = df.withColumns($df.col("id").alias("extra"));
    type OriginalId = (typeof dfDefault extends DataFrame<infer R> ? R["id"] : never);
    type _Test3_OriginalIdPreserved = Expect<Equal<OriginalId, number>>;
}

/** 4. Default withColumns (no generic specified) preserves original username type */ {
    const dfDefault = df.withColumns($df.col("id").alias("extra"));
    type OriginalUsername = (typeof dfDefault extends DataFrame<infer R> ? R["username"] : never);
    type _Test3_OriginalUsernamePreserved = Expect<Equal<OriginalUsername, string>>;
}

/** 5. Overriding existing column type: overriding a number column with a string column */ {
    const dfOverridden = df.withColumns<{ id: string }>($df.col("id").cast($df.Utf8).alias("id"));
    type OverriddenIdType = (typeof dfOverridden extends DataFrame<infer R> ? R["id"] : never);
    type _Test4_OverriddenId = Expect<Equal<OverriddenIdType, number & string>>;
}

/** 6. Zero-argument withColumns preserves schema cleanly */ {
    const dfNoArgs = df.withColumns();
    type _Test5_NoArgsPreserves = Expect<Equal<
        (typeof dfNoArgs extends DataFrame<infer R> ? R["username"] : never),
        string
    >>;
}

/** 7. Sequential chaining of withColumns accumulates schema fields cumulatively */ {
    const dfChained = df
        .withColumns<{ step1: number }>($df.lit(1).alias("step1"))
        .withColumns<{ step2: string }>($df.lit("done").alias("step2"));
    type _Test6_Chained = Expect<Equal<
        typeof dfChained,
        DataFrame<BaseUser & { step1: number } & { step2: string }>
    >>;
}

/** 8. Adding complex nested structure and nullable union fields */ {
    interface ComplexMeta {
        createdAt: Date;
        settings: { theme: "light" | "dark" } | null;
    }
    const dfComplex = df.withColumns<{ meta: ComplexMeta }>($df.lit({} as any).alias("meta"));
    type ExtractedMeta = (typeof dfComplex extends DataFrame<infer R> ? R["meta"] : never);
    type _Test7_ComplexNested = Expect<Equal<ExtractedMeta, ComplexMeta>>;
}

/** 9. Row extraction via toDicts() reflects original field type */ {
    const rows = df.withColumns<{ rank: number }>($df.lit(1).alias("rank")).toDicts();
    type _Test8_RowFieldId = Expect<Equal<typeof rows[0]["id"], number>>;
}

/** 10. Row extraction via toDicts() reflects added field type */ {
    const rows = df.withColumns<{ rank: number }>($df.lit(1).alias("rank")).toDicts();
    type _Test8_RowFieldRank = Expect<Equal<typeof rows[0]["rank"], number>>;
}

/** 11. withColumns on an untyped DataFrame<any> naturally preserves any-propagation */ {
    const dfAny: DataFrame<any> = null!;
    const dfAnyExtended = dfAny.withColumns<{ total: number }>($df.lit(42).alias("total"));
    type AnyExtendedTotal = (typeof dfAnyExtended extends DataFrame<infer R> ? R["total"] : never);
    type _Test9_AnyPropagatesAny = Expect<Equal<AnyExtendedTotal, any>>;
}

/** 12. Columns getter reflects accumulated keys union on extended DataFrame */ {
    const extendedCols = df.withColumns<{ score: number }>($df.lit(100).alias("score")).columns;
    type _Test10_ColumnsType = Expect<Equal<
        typeof extendedCols,
        Array<"id" | "username" | "isActive" | "score">
    >>;
}

/** 13. Negative type tests */ {
    // @ts-expect-error - invalid argument type to withColumns
    df.withColumns(123);
}
