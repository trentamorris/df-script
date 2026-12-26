import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["2026-05-20"] });
const colExpr = $df.col<string>("s");

/** 1. Namespace method exists on str */
{
    const fn = colExpr.str.strptime;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof colExpr.str.strptime>>;
}

/** 2. strptime returns ColumnExpr<Date | null> with required format */
{
    const expr = colExpr.str.strptime({ format: "%Y-%m-%d" });
    type _Test2_Return = Expect<Equal<typeof expr, ColumnExpr<Date | null>>>;
}

/** 3. strptime accepts optional strict and defaultTimeZone options */
{
    const expr = colExpr.str.strptime({
        format: "%Y-%m-%d %H:%M:%S",
        strict: true,
        defaultTimeZone: "UTC"
    });
    type _Test3_Options = Expect<Equal<typeof expr, ColumnExpr<Date | null>>>;
}

/** 4. Chaining .alias() and df.select() */
{
    const aliased = colExpr.str.strptime({ format: "%Y-%m-%d" }).alias("parsed");
    type _Test4_Alias = Expect<Equal<typeof aliased, ColumnExpr<Date | null>>>;

    const selected = df.select(aliased);
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 5. Negative: missing options argument */
{
    // @ts-expect-error - strptime() requires an options object
    colExpr.str.strptime();
}

/** 6. Negative: missing required format property */
{
    // @ts-expect-error - options requires format
    colExpr.str.strptime({});
}

/** 7. Negative: invalid format type */
{
    // @ts-expect-error - format must be a string
    colExpr.str.strptime({ format: 123 });
}

/** 8. Negative: invalid strict type */
{
    // @ts-expect-error - strict must be a boolean
    colExpr.str.strptime({ format: "%Y-%m-%d", strict: "yes" });
}

/** 9. Negative: invalid defaultTimeZone type */
{
    // @ts-expect-error - defaultTimeZone must be a string
    colExpr.str.strptime({ format: "%Y-%m-%d", defaultTimeZone: 1 });
}
