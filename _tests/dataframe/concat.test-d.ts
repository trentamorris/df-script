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

/** 4. Explicit generic U overrides schema for horizontal concat */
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

/** 15. Explicit generic U overrides schema for diagonal concat */
{
    const diagonal = df1.concat<UserRow & Partial<ExtraCols>>(dfExtra, { how: "diagonal" });
    type _Test15_DiagonalExplicit = Expect<Equal<typeof diagonal, DataFrame<UserRow & Partial<ExtraCols>>>>;
}

/** 16. Empty array on instance concat preserves T */
{
    const emptyInst = df1.concat([]);
    type _Test16_EmptyInst = Expect<Equal<typeof emptyInst, DataFrame<UserRow>>>;
}

/** 17. Empty array on $df.concat defaults to RowRecord */
{
    const emptyTop = $df.concat([]);
    type _Test17_EmptyTop = Expect<Equal<typeof emptyTop, DataFrame<RowRecord>>>;
}

/** 18. Multi-element array on instance concat preserves T */
{
    const multiInst = df1.concat([df2, dfExtra]);
    type _Test18_MultiInst = Expect<Equal<typeof multiInst, DataFrame<UserRow>>>;
}

/** 19. Multi-element array on $df.concat defaults to RowRecord */
{
    const multiTop = $df.concat([df1, df2, dfExtra]);
    type _Test19_MultiTop = Expect<Equal<typeof multiTop, DataFrame<RowRecord>>>;
}

/** 20. Explicit how: "vertical" on instance concat preserves T */
{
    const vertInst = df1.concat(df2, { how: "vertical" });
    type _Test20_VertInst = Expect<Equal<typeof vertInst, DataFrame<UserRow>>>;
}

/** 21. Explicit how: "vertical" on $df.concat preserves explicit generic U */
{
    const vertTop = $df.concat<UserRow>([df1, df2], { how: "vertical" });
    type _Test21_VertTop = Expect<Equal<typeof vertTop, DataFrame<UserRow>>>;
}

/** 22. how: "horizontal" on $df.concat preserves explicit generic U */
{
    const horizTop = $df.concat<UserRow & ExtraCols>([df1, dfExtra], { how: "horizontal" });
    type _Test22_HorizTop = Expect<Equal<typeof horizTop, DataFrame<UserRow & ExtraCols>>>;
}

/** 23. horizontal: { strict: true } option is accepted */
{
    const horizStrict = df1.concat<UserRow & ExtraCols>(dfExtra, {
        how: "horizontal",
        horizontal: { strict: true }
    });
    type _Test23_HorizStrict = Expect<Equal<typeof horizStrict, DataFrame<UserRow & ExtraCols>>>;
}

/** 24. Empty horizontal: {} option is accepted */
{
    const horizEmpty = df1.concat<UserRow & ExtraCols>(dfExtra, {
        how: "horizontal",
        horizontal: {}
    });
    type _Test24_HorizEmpty = Expect<Equal<typeof horizEmpty, DataFrame<UserRow & ExtraCols>>>;
}

/** 25. Unannotated horizontal concat keeps DataFrame<UserRow> */
{
    const horizUnannotated = df1.concat(dfExtra, { how: "horizontal" });
    type _Test25_HorizUnannotated = Expect<Equal<typeof horizUnannotated, DataFrame<UserRow>>>;
}

/** 26. Chaining df1.concat(df2).concat(...) preserves T */
{
    const chained = df1.concat(df2).concat(dfExtra);
    type _Test26_Chained = Expect<Equal<typeof chained, DataFrame<UserRow>>>;
}

/** 27. DataFrame<{}> empty schema preserves {} */
{
    const dfEmpty: DataFrame<{}> = {} as DataFrame<{}>;
    const emptyConcat = dfEmpty.concat(df1);
    type _Test27_EmptySchema = Expect<Equal<typeof emptyConcat, DataFrame<{}>>>;
}

/** 28. Optional and nullable row properties are preserved */
{
    interface OptionalRow {
        id: number;
        nickname?: string;
        email: string | null;
    }
    const dfOpt: DataFrame<OptionalRow> = {} as DataFrame<OptionalRow>;
    const optConcat = dfOpt.concat(dfOpt);
    type _Test28_OptionalProps = Expect<Equal<typeof optConcat, DataFrame<OptionalRow>>>;
}

/** 29. Negative type test: readonly DataFrame array / as const tuple rejected on instance concat */
{
    const readonlyDfs = [df2, dfExtra] as const;
    // @ts-expect-error - readonly tuple not assignable to mutable DataFrame[]
    df1.concat(readonlyDfs);
}

/** 30. Negative type test: readonly DataFrame array / as const tuple rejected on $df.concat */
{
    const readonlyDfs = [df1, df2] as const;
    // @ts-expect-error - readonly tuple not assignable to mutable DataFrame[]
    $df.concat(readonlyDfs);
}

/** 31. Negative type test: non-RowRecord explicit generic constraint on instance concat */
{
    // @ts-expect-error - number does not satisfy RowRecord
    df1.concat<number>(df2);
}

/** 32. Negative type test: non-RowRecord explicit generic constraint on $df.concat */
{
    // @ts-expect-error - string does not satisfy RowRecord
    $df.concat<string>([df1]);
}

/** 33. Negative type test: unknown option key on instance concat */
{
    // @ts-expect-error - unknown option key
    df1.concat(df2, { invalid: true });
}

/** 34. Negative type test: unknown option key on $df.concat */
{
    // @ts-expect-error - unknown option key
    $df.concat([df1, df2], { invalid: true });
}

/** 35. Negative type test: invalid concat item on $df.concat */
{
    // @ts-expect-error - invalid concat item
    $df.concat("not_a_dataframe");
}

/** 36. Negative type test: invalid how option on $df.concat */
{
    // @ts-expect-error - invalid how option
    $df.concat([df1, df2], { how: "invalid" });
}

/** 37. Negative type test: invalid horizontal.strict type on $df.concat */
{
    // @ts-expect-error - invalid horizontal.strict type
    $df.concat([df1, dfExtra], { how: "horizontal", horizontal: { strict: "yes" } });
}

/** 38. Negative type test: array containing non-DataFrame on $df.concat */
{
    // @ts-expect-error - array containing non-DataFrame
    $df.concat([df1, 123]);
}

/** 39. Negative type test: null on $df.concat */
{
    // @ts-expect-error - null is not a valid DataFrame or DataFrame[]
    $df.concat(null);
}

/** 40. Negative type test: undefined on $df.concat */
{
    // @ts-expect-error - undefined is not a valid DataFrame or DataFrame[]
    $df.concat(undefined);
}
