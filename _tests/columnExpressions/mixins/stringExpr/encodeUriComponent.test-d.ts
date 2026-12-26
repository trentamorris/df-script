import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"], g: ["a"] });
const colExpr = $df.col<string>("s");

/** 1. Namespace method exists on str */
{
    const fn = colExpr.str.encodeUriComponent;
    type _Test1_Exists = Expect<Equal<typeof fn, () => ColumnExpr<string>>>;
}

/** 2. Calling encodeUriComponent returns ColumnExpr<string> */
{
    const enc = colExpr.str.encodeUriComponent();
    type _Test2_Return = Expect<Equal<typeof enc, ColumnExpr<string>>>;
}

/** 3. DataFrame select accepts encodeUriComponent expression */
{
    const selected = df.select(colExpr.str.encodeUriComponent().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 4. DataFrame withColumns accepts encodeUriComponent expression */
{
    const updated = df.withColumns(colExpr.str.encodeUriComponent().alias("out"));
    type _Test4_WithColumns = Expect<Equal<typeof updated, DataFrame<RowRecord>>>;
}

/** 5. alias() on encodeUriComponent returns ColumnExpr<string> */
{
    const aliased = colExpr.str.encodeUriComponent().alias("enc");
    type _Test5_Alias = Expect<Equal<typeof aliased, ColumnExpr<string>>>;
}

/** 6. Chaining with decodeUriComponent returns ColumnExpr<string> */
{
    const roundTrip = colExpr.str.encodeUriComponent().str.decodeUriComponent();
    type _Test6_RoundTrip = Expect<Equal<typeof roundTrip, ColumnExpr<string>>>;
}

/** 7. Chaining after trim returns ColumnExpr<string> */
{
    const chained = colExpr.str.trim().str.encodeUriComponent();
    type _Test7_Chained = Expect<Equal<typeof chained, ColumnExpr<string>>>;
}

/** 8. Window .over() works on encodeUriComponent */
{
    const windowed = colExpr.str.encodeUriComponent().first().over("g");
    type _Test8_Over = Expect<Equal<typeof windowed, ColumnExpr<string>>>;
}

/** 9. Negative: encodeUriComponent takes no arguments */
{
    // @ts-expect-error - encodeUriComponent() accepts 0 arguments
    colExpr.str.encodeUriComponent("extra");
}

/** 10. Negative: invalid alias argument */
{
    // @ts-expect-error - alias() requires a string
    colExpr.str.encodeUriComponent().alias(123);
}
