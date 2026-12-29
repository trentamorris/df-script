import type { DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { $df } from "df-script";

interface RawUser {
    id: string;
    age: string;
    active: number;
}

declare const df: DataFrame<RawUser>;

/** 1. Mapping cast without generic falls back to DataFrame<RowRecord> (no any leak) */
{
    const castDefault = df.cast({ id: $df.Int64 });
    type _Test1_DefaultRowRecord = Expect<Equal<typeof castDefault, DataFrame<RowRecord>>>;
}

/** 2. Global single DataType without explicit generic falls back to DataFrame<RowRecord> */
{
    const castGlobalDefault = df.cast($df.Utf8);
    type _Test2_GlobalDefault = Expect<Equal<typeof castGlobalDefault, DataFrame<RowRecord>>>;
}

/** 3. Explicit generic U preserves full cast schema */
{
    const castTyped = df.cast<{ id: bigint; age: number; active: boolean }>({
        id: $df.Int64,
        age: $df.Int32,
        active: $df.Boolean
    });
    type _Test3_ExplicitSchema = Expect<Equal<typeof castTyped, DataFrame<{ id: bigint; age: number; active: boolean }>>>;
}

/** 4. Global DataType cast with explicit generic */
{
    const castAllStrings = df.cast<{ id: string; age: string; active: string }>($df.Utf8);
    type _Test4_GlobalDataType = Expect<Equal<typeof castAllStrings, DataFrame<{ id: string; age: string; active: string }>>>;
}

/** 5. Empty mapping {} returns DataFrame<RowRecord> by default */
{
    const emptyCast = df.cast({});
    type _Test5_EmptyMapping = Expect<Equal<typeof emptyCast, DataFrame<RowRecord>>>;
}

/** 6. CastOptions with strict: false */
{
    const lenient = df.cast({ id: $df.Int64 }, { strict: false });
    type _Test6_StrictFalse = Expect<Equal<typeof lenient, DataFrame<RowRecord>>>;
}

/** 7. CastOptions with empty object {} (strict is optional) */
{
    const defaultOpts = df.cast({ id: $df.Int64 }, {});
    type _Test7_EmptyOptions = Expect<Equal<typeof defaultOpts, DataFrame<RowRecord>>>;
}

/** 8. Negative test: invalid string cast target */
{
    // @ts-expect-error - invalid cast target
    df.cast("not_a_dtype");
}

/** 9. Negative test: non-DataType value inside mapping */
{
    // @ts-expect-error - non-DataType value inside mapping
    df.cast({ id: "not_a_dtype" });
}

/** 10. Negative test: null cast target */
{
    // @ts-expect-error - null cast target
    df.cast(null);
}

/** 11. Negative test: invalid strict option type */
{
    // @ts-expect-error - invalid strict option type
    df.cast({ id: $df.Int64 }, { strict: "yes" });
}
