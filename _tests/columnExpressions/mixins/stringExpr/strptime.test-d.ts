import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["2026-05-20"] });
const colExpr = $df.col<string>("s");

testType("Namespace method exists on str", () => {
    const fn = colExpr.str.strptime;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof colExpr.str.strptime>>;
});

testType("strptime returns ColumnExpr<Date | null> with required format", () => {
    const expr = colExpr.str.strptime({ format: "%Y-%m-%d" });
    type _Test2_Return = Expect<Equal<typeof expr, ColumnExpr<Date | null>>>;
});

testType("strptime accepts optional strict and defaultTimeZone options", () => {
    const expr = colExpr.str.strptime({
        format: "%Y-%m-%d %H:%M:%S",
        strict: true,
        defaultTimeZone: "UTC"
    });
    type _Test3_Options = Expect<Equal<typeof expr, ColumnExpr<Date | null>>>;
});

testType("Chaining .alias() and df.select()", () => {
    const aliased = colExpr.str.strptime({ format: "%Y-%m-%d" }).alias("parsed");
    type _Test4_Alias = Expect<Equal<typeof aliased, ColumnExpr<Date | null>>>;

    const selected = df.select(aliased);
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: missing options argument", () => {
    // @ts-expect-error - strptime() requires an options object
    colExpr.str.strptime();
});

testType("Negative: missing required format property", () => {
    // @ts-expect-error - options requires format
    colExpr.str.strptime({});
});

testType("Negative: invalid format type", () => {
    // @ts-expect-error - format must be a string
    colExpr.str.strptime({ format: 123 });
});

testType("Negative: invalid strict type", () => {
    // @ts-expect-error - strict must be a boolean
    colExpr.str.strptime({ format: "%Y-%m-%d", strict: "yes" });
});

testType("Negative: invalid defaultTimeZone type", () => {
    // @ts-expect-error - defaultTimeZone must be a string
    colExpr.str.strptime({ format: "%Y-%m-%d", defaultTimeZone: 1 });
});
