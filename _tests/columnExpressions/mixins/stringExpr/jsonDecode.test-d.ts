import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ['{"a":1}'] });
const colExpr = $df.col<string>("s");
type SafeJsonParseOptions = NonNullable<Parameters<typeof colExpr.str.jsonDecode>[0]>;

testType("jsonDecode() with no arguments returns ColumnExpr<unknown>", () => {
    const expr = colExpr.str.jsonDecode();
    type _Test1 = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
});

testType("jsonDecode(options) returns ColumnExpr<unknown>", () => {
    const expr = colExpr.str.jsonDecode({ fallback: null, allowPrimitives: true });
    type _Test2 = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
});

testType("Valid SafeJsonParseOptions shape for standard JSON", () => {
    const opts: SafeJsonParseOptions = {
        format: "json",
        allowPrimitives: true,
        trimBeforeParse: true,
        fallback: null,
        reviver: (_k: string, v: unknown) => v,
        guard: (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null,
        onError: (_err: unknown) => { }
    };
    const expr = colExpr.str.jsonDecode(opts);
    type _Test3 = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
});

testType("Valid SafeJsonParseOptions shape for NDJSON", () => {
    const opts: SafeJsonParseOptions = {
        format: "ndjson",
        ndjson: {
            skipInvalidLines: true,
            skipLines: 1,
            maxLines: 10
        }
    };
    const expr = colExpr.str.jsonDecode(opts);
    type _Test4 = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
});

testType("DataFrame select accepts jsonDecode() expression", () => {
    const selected = df.select(colExpr.str.jsonDecode().alias("out"));
    type _Test5 = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("jsonDecode({}) with empty options returns ColumnExpr<unknown>", () => {
    const expr = colExpr.str.jsonDecode({});
    type _Test6 = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
});
