import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], g: ["x", "y"] });
const numCol = $df.col<number>("a");

/** 1. Returns ColumnExpr<number> */
{
    const res = numCol.nUnique();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 2. Supports optional options object */
{
    const res = numCol.nUnique({ includeNulls: false, strict: true });
    type _Test2_Options = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 3. Supports chaining with alias() */
{
    const aliased = numCol.nUnique().alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
}

/** 4. Works inside df.select() */
{
    const selected = df.select(numCol.nUnique().alias("out"));
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 5. Works inside df.withColumns() */
{
    const withCol = df.withColumns(numCol.nUnique().alias("out"));
    type _Test5_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
}

/** 6. Works inside df.groupBy().agg() */
{
    const grouped = df.groupBy("g").agg(numCol.nUnique().alias("out"));
    type _Test6_GroupByAgg = Expect<Equal<typeof grouped, DataFrame<RowRecord>>>;
}

/** 7. Works with .over() window */
{
    const windowed = numCol.nUnique().over("g");
    type _Test7_Over = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
}

/** 8. Negative: unexpected string argument */
{
    // @ts-expect-error - nUnique() expects UniqueArrayStatsOptions object
    numCol.nUnique("invalid");
}

/** 9. Negative: unexpected number argument */
{
    // @ts-expect-error - nUnique() expects UniqueArrayStatsOptions object
    numCol.nUnique(123);
}

/** 10. Supports keySelector option typing */
{
    const res = numCol.nUnique({ keySelector: (v: unknown) => String(v) });
    type _Test10_KeySelector = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 11. Supports empty options object */
{
    const res = numCol.nUnique({});
    type _Test11_EmptyOptions = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 12. Works with non-numeric and nullable columns */
{
    const strCol = $df.col<string | null>("g");
    const res = strCol.nUnique({ includeNulls: false });
    type _Test12_NonNumericNullable = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 13. Negative: invalid includeNulls option type */
{
    // @ts-expect-error - includeNulls must be boolean
    numCol.nUnique({ includeNulls: "yes" });
}

/** 14. Negative: invalid strict option type */
{
    // @ts-expect-error - strict must be boolean
    numCol.nUnique({ strict: 1 });
}

/** 15. Negative: unknown option key */
{
    // @ts-expect-error - unknown option key
    numCol.nUnique({ unknownOption: true });
}
