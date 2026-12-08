import type { DataFrame } from "df-script";
import type { RowRecord } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { $df } from "df-script";

interface UserRecord {
    id: number;
    name: string;
}

declare const jsonStr: string;

/** 1. readJson preserves explicit generic record type */
{
    const typedDf = $df.readJson<UserRecord>(jsonStr);
    type _Test = Expect<Equal<typeof typedDf, DataFrame<UserRecord>>>;
}

/** 2. Default readJson falls back to DataFrame<RowRecord> */
{
    const defaultDf = $df.readJson(jsonStr);
    type _Test = Expect<Equal<typeof defaultDf, DataFrame<RowRecord>>>;
}

/** 3. NDJSON options */
{
    const ndjsonDf = $df.readJson<UserRecord>(jsonStr, {
        format: "ndjson",
        trimBeforeParse: false,
        ndjson: { skipInvalidLines: true }
    });
    type _Test = Expect<Equal<typeof ndjsonDf, DataFrame<UserRecord>>>;
}

/** 4. Negative: content must be string */
{
    // @ts-expect-error - content must be string
    $df.readJson(123);
}

/** 5. Negative: invalid format option */
{
    // @ts-expect-error - invalid format option
    $df.readJson(jsonStr, { format: "yaml" });
}

/** 6. Negative: invalid trimBeforeParse type */
{
    // @ts-expect-error - invalid trimBeforeParse type
    $df.readJson(jsonStr, { trimBeforeParse: "yes" });
}
