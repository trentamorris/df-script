import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ d: [new Date()] });
const colExpr = $df.col<Date>("d");

testType("Namespace method exists on dt", () => {
    const fn = colExpr.dt.strftime;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof colExpr.dt.strftime>>;
});

testType("Namespace property is accessible on ColumnExpr", () => {
    const ns = colExpr.dt;
    type _Test2_Namespace = Expect<Equal<typeof ns, typeof colExpr.dt>>;
});

testType("DataFrame select accepts ColumnExpr", () => {
    const selected = df.select(colExpr.alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Positive: strftime with format, timeZone, locale, chaining .alias(), df.select()", () => {
    const expr1 = colExpr.dt.strftime({ format: "%Y-%m-%d" });
    type _Test4_Format = Expect<Equal<typeof expr1, ColumnExpr<string>>>;

    const expr2 = colExpr.dt.strftime({ format: "%Y-%m-%d %H:%M:%S", timeZone: "UTC", locale: "en-US" });
    type _Test5_AllOptions = Expect<Equal<typeof expr2, ColumnExpr<string>>>;

    const aliased = colExpr.dt.strftime({ format: "%F" }).alias("dateStr");
    type _Test6_Alias = Expect<Equal<typeof aliased, ColumnExpr<string>>>;

    const selected = df.select(aliased);
    type _Test7_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: invalid arguments", () => {
    // @ts-expect-error - alias() requires a string
    colExpr.alias(123);

    // @ts-expect-error - strftime() requires options
    colExpr.dt.strftime();

    // @ts-expect-error - strftime() requires format in options
    colExpr.dt.strftime({});

    // @ts-expect-error - format must be a string
    colExpr.dt.strftime({ format: 123 });

    // @ts-expect-error - timeZone must be a string
    colExpr.dt.strftime({ format: "%Y", timeZone: 123 });

    // @ts-expect-error - locale must be a string
    colExpr.dt.strftime({ format: "%Y", locale: 123 });
});
