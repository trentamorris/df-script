import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

/** 1. Namespace method exists on str */
{
    const fn = colExpr.str.encode;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof colExpr.str.encode>>;
}

/** 2. encode({ encoding: "hex" }) returns ColumnExpr<string> */
{
    const expr = colExpr.str.encode({ encoding: "hex" });
    type _Test2_Hex = Expect<Equal<typeof expr, ColumnExpr<string>>>;
}

/** 3. encode({ encoding: "base64" }) returns ColumnExpr<string> */
{
    const expr = colExpr.str.encode({ encoding: "base64" });
    type _Test3_Base64 = Expect<Equal<typeof expr, ColumnExpr<string>>>;
}

/** 4. Chaining encode -> decode returns ColumnExpr<string> */
{
    const expr = colExpr.str.encode({ encoding: "hex" }).str.decode({ encoding: "hex" });
    type _Test4_Chain = Expect<Equal<typeof expr, ColumnExpr<string>>>;
}

/** 5. DataFrame select accepts encode expression */
{
    const selected = df.select(colExpr.str.encode({ encoding: "hex" }).alias("out"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 6. Negative: invalid encoding option */
{
    // @ts-expect-error - base64url is not a supported encoding
    colExpr.str.encode({ encoding: "base64url" });
}

/** 7. Negative: missing options argument */
{
    // @ts-expect-error - encode() requires options argument
    colExpr.str.encode();
}

/** 8. Negative: invalid alias argument */
{
    // @ts-expect-error - alias() requires a string
    colExpr.str.encode({ encoding: "hex" }).alias(123);
}
