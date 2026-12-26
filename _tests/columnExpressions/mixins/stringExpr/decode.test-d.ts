import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["68656c6c6f"] });
const colExpr = $df.col<string>("s");

/** 1. Namespace method exists on str */
{
    const fn = colExpr.str.decode;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof colExpr.str.decode>>;
}

/** 2. decode with hex returns ColumnExpr<string> */
{
    const out = colExpr.str.decode({ encoding: "hex" });
    type _Test2_Hex = Expect<Equal<typeof out, ColumnExpr<string>>>;
}

/** 3. decode with base64 returns ColumnExpr<string> */
{
    const out = colExpr.str.decode({ encoding: "base64" });
    type _Test3_Base64 = Expect<Equal<typeof out, ColumnExpr<string>>>;
}

/** 4. decode accepts strict option */
{
    const out = colExpr.str.decode({ encoding: "hex", strict: false });
    type _Test4_Strict = Expect<Equal<typeof out, ColumnExpr<string>>>;
}

/** 5. DataFrame select accepts decode ColumnExpr */
{
    const selected = df.select(colExpr.str.decode({ encoding: "hex" }).alias("out"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 6. Negative: decode requires options object */
{
    // @ts-expect-error - decode() requires StringDecodeOptions
    colExpr.str.decode();
}

/** 7. Negative: decode rejects unsupported encoding */
{
    // @ts-expect-error - unsupported encoding
    colExpr.str.decode({ encoding: "base64url" });
}
