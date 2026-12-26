import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

/** 1. Namespace method exists on str */
{
    const fn = colExpr.str.extractGroups;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof colExpr.str.extractGroups>>;
}

/** 2. Namespace property is accessible on ColumnExpr */
{
    const ns = colExpr.str;
    type _Test2_Namespace = Expect<Equal<typeof ns, typeof colExpr.str>>;
}

/** 3. extractGroups returns ColumnExpr<unknown> for RegExp pattern */
{
    const out = colExpr.str.extractGroups(/(?<k>\w+)/);
    type _Test3_RegExp = Expect<Equal<typeof out, ColumnExpr<unknown>>>;
}

/** 4. extractGroups returns ColumnExpr<unknown> for string pattern */
{
    const out = colExpr.str.extractGroups("(?<k>\\w+)");
    type _Test4_String = Expect<Equal<typeof out, ColumnExpr<unknown>>>;
}

/** 5. DataFrame select accepts extractGroups result */
{
    const selected = df.select(colExpr.str.extractGroups(/(\w+)/).alias("out"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 6. Negative: invalid alias argument */
{
    // @ts-expect-error - alias() requires a string
    colExpr.str.extractGroups(/(\w+)/).alias(123);
}

/** 7. options param accepts empty object */
{
    const out = colExpr.str.extractGroups(/(\w+)/, {});
    type _Test7_EmptyOpts = Expect<Equal<typeof out, ColumnExpr<unknown>>>;
}

/** 8. options param accepts asciiCaseInsensitive */
{
    const out = colExpr.str.extractGroups("(\\w+)", { asciiCaseInsensitive: true });
    type _Test8_AsciiCase = Expect<Equal<typeof out, ColumnExpr<unknown>>>;
}

/** 9. options param accepts global */
{
    const out = colExpr.str.extractGroups("(\\w+)", { global: true });
    type _Test9_Global = Expect<Equal<typeof out, ColumnExpr<unknown>>>;
}

/** 10. Negative: invalid pattern argument */
{
    // @ts-expect-error - pattern must be string or RegExp
    colExpr.str.extractGroups(123);
}

/** 11. Negative: invalid option value */
{
    // @ts-expect-error - asciiCaseInsensitive must be boolean
    colExpr.str.extractGroups("(\\w+)", { asciiCaseInsensitive: "yes" });
}
