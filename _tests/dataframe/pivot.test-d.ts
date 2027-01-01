import type { DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";

interface SalesRow {
    year: number;
    region: string;
    revenue: number;
}

declare const df: DataFrame<SalesRow>;

testType("Default pivot without generic falls back to DataFrame<RowRecord> (no any leak)", () => {
    const pivotedDefault = df.pivot({ index: "year", columns: "region", values: "revenue" });
    type _Test1_DefaultRowRecord = Expect<Equal<typeof pivotedDefault, DataFrame<RowRecord>>>;
});

testType("Default pivot .columns is string[]", () => {
    const pivotedDefault = df.pivot({ index: "year", columns: "region", values: "revenue" });
    const colsDefault = pivotedDefault.columns;
    type _Test2_DefaultColumns = Expect<Equal<typeof colsDefault, string[]>>;
});

testType("Explicit generic U preserves pivoted schema", () => {
    const pivotedTyped = df.pivot<{ year: number; North: number | null; South: number | null }>({
        index: "year",
        columns: "region",
        values: "revenue"
    });
    type _Test3_ExplicitSchema = Expect<Equal<
        typeof pivotedTyped,
        DataFrame<{ year: number; North: number | null; South: number | null }>
    >>;
});

testType("Negative type test: invalid index column", () => {
    // @ts-expect-error - invalid index column
    df.pivot({ index: "missing", columns: "region", values: "revenue" });
});

testType("Negative type test: invalid columns key", () => {
    // @ts-expect-error - invalid columns key
    df.pivot({ index: "year", columns: "missing", values: "revenue" });
});

testType("Array index with multiple valid column keys", () => {
    const res = df.pivot({ index: ["year", "region"], columns: "region", values: "revenue" });
    type _Test6_ArrayIndex = Expect<Equal<typeof res, DataFrame<RowRecord>>>;
});

testType("Valid agg as string", () => {
    const res = df.pivot({ index: "year", columns: "region", values: "revenue", agg: "sum" });
    type _Test7_AggString = Expect<Equal<typeof res, DataFrame<RowRecord>>>;
});

testType("Valid agg as custom function", () => {
    const res = df.pivot({
        index: "year",
        columns: "region",
        values: "revenue",
        agg: (vals) => vals.length
    });
    type _Test8_AggFn = Expect<Equal<typeof res, DataFrame<RowRecord>>>;
});

testType("Explicit undefined for optional agg", () => {
    const res = df.pivot({
        index: "year",
        columns: "region",
        values: "revenue",
        agg: undefined
    });
    type _Test9_AggUndefined = Expect<Equal<typeof res, DataFrame<RowRecord>>>;
});

interface MixedRow {
    id: number;
    category: "A" | "B" | null;
    amount?: number | string | null;
}
declare const mixedDf: DataFrame<MixedRow>;
declare const genericDf: DataFrame<RowRecord>;
declare const emptyDf: DataFrame<{}>;

testType("Nullable, optional, and union column types", () => {
    const res = mixedDf.pivot({ index: "id", columns: "category", values: "amount" });
    type _Test10_MixedSchema = Expect<Equal<typeof res, DataFrame<RowRecord>>>;
});

testType("Reusing the same valid column key across index, columns, and values", () => {
    const res = df.pivot({ index: "year", columns: "year", values: "year" });
    type _Test11_SameKey = Expect<Equal<typeof res, DataFrame<RowRecord>>>;
});

testType("Untyped DataFrame<RowRecord> accepts arbitrary string keys", () => {
    const res = genericDf.pivot({ index: "any_idx", columns: "any_col", values: "any_val" });
    type _Test12_GenericDf = Expect<Equal<typeof res, DataFrame<RowRecord>>>;
});

testType("Chaining before and after pivot", () => {
    interface WideSales {
        year: number;
        North: number | null;
    }
    const chained = df
        .filter((row) => row.revenue > 0)
        .pivot<WideSales>({ index: "year", columns: "region", values: "revenue" })
        .sort({ by: "year" });
    type _Test13_Chained = Expect<Equal<typeof chained, DataFrame<WideSales>>>;
});

testType("Negative: invalid values column", () => {
    // @ts-expect-error - invalid values column
    df.pivot({ index: "year", columns: "region", values: "missing" });
});

testType("Negative: invalid key inside index array", () => {
    // @ts-expect-error - invalid key inside index array
    df.pivot({ index: ["year", "missing"], columns: "region", values: "revenue" });
});

testType("Negative: missing required option properties", () => {
    // @ts-expect-error - missing index
    df.pivot({ columns: "region", values: "revenue" });
    // @ts-expect-error - missing columns
    df.pivot({ index: "year", values: "revenue" });
    // @ts-expect-error - missing values
    df.pivot({ index: "year", columns: "region" });
});

testType("Negative: calling pivot with no arguments", () => {
    // @ts-expect-error - missing config argument
    df.pivot();
});

testType("Negative: columns and values cannot be arrays", () => {
    // @ts-expect-error - columns must be a single key
    df.pivot({ index: "year", columns: ["region"], values: "revenue" });
    // @ts-expect-error - values must be a single key
    df.pivot({ index: "year", columns: "region", values: ["revenue"] });
});

testType("Negative: invalid agg option types", () => {
    // @ts-expect-error - agg cannot be number
    df.pivot({ index: "year", columns: "region", values: "revenue", agg: 42 });
    // @ts-expect-error - agg cannot be boolean
    df.pivot({ index: "year", columns: "region", values: "revenue", agg: true });
    // @ts-expect-error - agg cannot be object
    df.pivot({ index: "year", columns: "region", values: "revenue", agg: {} });
});

testType("Negative: explicit generic U must extend RowRecord", () => {
    // @ts-expect-error - string does not extend RowRecord
    df.pivot<string>({ index: "year", columns: "region", values: "revenue" });
    // @ts-expect-error - number does not extend RowRecord
    df.pivot<number>({ index: "year", columns: "region", values: "revenue" });
});

testType("Negative: non-key primitive types for index, columns, values", () => {
    // @ts-expect-error - number is not a valid index key
    df.pivot({ index: 123, columns: "region", values: "revenue" });
    // @ts-expect-error - null is not a valid columns key
    df.pivot({ index: "year", columns: null, values: "revenue" });
    // @ts-expect-error - boolean is not a valid values key
    df.pivot({ index: "year", columns: "region", values: false });
});

testType("Negative: excess/unknown option property", () => {
    // @ts-expect-error - unknown option property
    df.pivot({ index: "year", columns: "region", values: "revenue", fillValue: 0 });
});

testType("Negative: empty schema DataFrame<{}> rejects string keys", () => {
    // @ts-expect-error - empty schema has no keys
    emptyDf.pivot({ index: "a", columns: "b", values: "c" });
});
