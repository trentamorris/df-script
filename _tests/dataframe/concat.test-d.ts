import { $df } from "df-script";
import type { DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";

interface UserRow {
    id: number;
    name: string;
}

interface ExtraCols {
    score: number;
}

declare const df1: DataFrame<UserRow>;
declare const df2: DataFrame<UserRow>;
declare const dfExtra: DataFrame<ExtraCols>;
declare const dfGeneric: DataFrame<RowRecord>;

/** 1. Default vertical concat preserves T (UserRow) */
{
    const vertical = df1.concat(df2);
    type _Test1_VerticalPreservesT = Expect<Equal<typeof vertical, DataFrame<UserRow>>>;
}

/** 2. Default vertical concat with array of DataFrames preserves T */
{
    const verticalArr = df1.concat([df2]);
    type _Test2_VerticalArrayPreservesT = Expect<Equal<typeof verticalArr, DataFrame<UserRow>>>;
}

/** 3. Columns getter on default concat reflects keyof T */
{
    const vertical = df1.concat(df2);
    const cols = vertical.columns;
    type _Test3_Columns = Expect<Equal<typeof cols, Array<"id" | "name">>>;
}

/** 4. Explicit generic U overrides schema for horizontal / diagonal concat */
{
    const horizontal = df1.concat<UserRow & ExtraCols>(dfExtra, { how: "horizontal" });
    type _Test4_HorizontalExplicit = Expect<Equal<typeof horizontal, DataFrame<UserRow & ExtraCols>>>;
}

/** 5. toDicts() on horizontal concat reflects merged schema */
{
    const horizontal = df1.concat<UserRow & ExtraCols>(dfExtra, { how: "horizontal" });
    const rowsHoriz = horizontal.toDicts();
    type _Test5_ToDicts = Expect<Equal<typeof rowsHoriz, Array<UserRow & ExtraCols>>>;
}

/** 6. DataFrame<RowRecord> concat preserves RowRecord */
{
    const genericConcat = dfGeneric.concat(df1);
    type _Test6_RowRecordPreserved = Expect<Equal<typeof genericConcat, DataFrame<RowRecord>>>;
}

/** 7. Non-strict horizontal concat option is accepted */
{
    const horizNonStrict = df1.concat<UserRow & ExtraCols>(dfExtra, {
        how: "horizontal",
        horizontal: { strict: false }
    });
    type _Test7_HorizNonStrict = Expect<Equal<typeof horizNonStrict, DataFrame<UserRow & ExtraCols>>>;
}

/** 8. Top-level $df.concat preserves explicit generic U */
{
    const topVert = $df.concat<UserRow>([df1, df2]);
    type _Test8_TopLevelExplicit = Expect<Equal<typeof topVert, DataFrame<UserRow>>>;
}

/** 9. Top-level $df.concat defaults to RowRecord */
{
    const topDefault = $df.concat([df1, dfExtra], { how: "diagonal" });
    type _Test9_TopLevelDefaultRowRecord = Expect<Equal<typeof topDefault, DataFrame<RowRecord>>>;
}

/** 10. Top-level $df.concat accepts a single DataFrame and preserves explicit generic U */
{
    const topSingle = $df.concat<UserRow>(df1);
    type _Test10_TopLevelSingle = Expect<Equal<typeof topSingle, DataFrame<UserRow>>>;
}

/** 11. Negative type test: invalid concat item */
{
    // @ts-expect-error - invalid concat item
    df1.concat("not_a_dataframe");
}

/** 12. Negative type test: invalid how option */
{
    // @ts-expect-error - invalid how option
    df1.concat(df2, { how: "invalid" });
}

/** 13. Negative type test: invalid horizontal.strict type */
{
    // @ts-expect-error - invalid horizontal.strict type
    df1.concat(dfExtra, { how: "horizontal", horizontal: { strict: "yes" } });
}

/** 14. Negative type test: array containing non-DataFrame */
{
    // @ts-expect-error - array containing non-DataFrame
    df1.concat([df2, 123]);
}
