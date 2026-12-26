import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello:123"] });
const colExpr = $df.col<string>("s");

/** 1. Namespace method exists on str */
{
    const fn = colExpr.str.extract;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof colExpr.str.extract>>;
}

/** 2. Return type with RegExp pattern is ColumnExpr<string | null> */
{
    const out = colExpr.str.extract(/(\d+)/);
    type _Test2_RegExp = Expect<Equal<typeof out, ColumnExpr<string | null>>>;
}

/** 3. Return type with string pattern is ColumnExpr<string | null> */
{
    const out = colExpr.str.extract("(\\d+)");
    type _Test3_String = Expect<Equal<typeof out, ColumnExpr<string | null>>>;
}

/** 4. Accepts numeric groupIndex option */
{
    const out = colExpr.str.extract(/(\d+)/, { groupIndex: 0 });
    type _Test4_GroupIndexNum = Expect<Equal<typeof out, ColumnExpr<string | null>>>;
}

/** 5. Accepts named string groupIndex option */
{
    const out = colExpr.str.extract(/(?<n>\d+)/, { groupIndex: "n" });
    type _Test5_GroupIndexStr = Expect<Equal<typeof out, ColumnExpr<string | null>>>;
}

/** 6. DataFrame select accepts extract expression */
{
    const selected = df.select(colExpr.str.extract(/(\d+)/).alias("out"));
    type _Test6_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 7. Negative: invalid alias argument */
{
    // @ts-expect-error - alias() requires a string
    colExpr.str.extract(/(\d+)/).alias(123);
}

/** 8. Accepts asciiCaseInsensitive option */
{
    const out = colExpr.str.extract("id:(\\d+)", { asciiCaseInsensitive: true });
    type _Test8_AsciiCaseInsensitive = Expect<Equal<typeof out, ColumnExpr<string | null>>>;
}

/** 9. Accepts global option */
{
    const out = colExpr.str.extract("id:(\\d+)", { global: true });
    type _Test9_Global = Expect<Equal<typeof out, ColumnExpr<string | null>>>;
}

/** 10. Accepts empty options object */
{
    const out = colExpr.str.extract(/(\d+)/, {});
    type _Test10_EmptyOptions = Expect<Equal<typeof out, ColumnExpr<string | null>>>;
}

/** 11. ColumnExpr<string | null> input returns ColumnExpr<string | null> */
{
    const nullableCol = $df.col<string | null>("s");
    const out = nullableCol.str.extract(/(\d+)/);
    type _Test11_NullableInput = Expect<Equal<typeof out, ColumnExpr<string | null>>>;
}

/** 12. Negative: invalid pattern type */
{
    // @ts-expect-error - pattern must be a string or RegExp
    colExpr.str.extract(123);
}

/** 13. Negative: invalid groupIndex option type */
{
    // @ts-expect-error - groupIndex must be a number or string
    colExpr.str.extract(/(\d+)/, { groupIndex: true });
}

/** 14. Negative: invalid asciiCaseInsensitive option type */
{
    // @ts-expect-error - asciiCaseInsensitive must be a boolean
    colExpr.str.extract(/(\d+)/, { asciiCaseInsensitive: "yes" });
}
