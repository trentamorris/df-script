import type { DataFrame } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";

interface UserRow {
    id: number;
    name: string;
}

declare const df: DataFrame<UserRow>;

testType("writeJson() with no arguments returns string", () => {
    const jsonStr = df.writeJson();
    type _Test1_ReturnsString = Expect<Equal<typeof jsonStr, string>>;
});

testType("writeJson(file, options) with file path and options returns string", () => {
    const jsonFile = df.writeJson("out.json", {});
    type _Test2_WithFileAndOptions = Expect<Equal<typeof jsonFile, string>>;
});

testType("writeJson(writable) with writable buffer object returns string", () => {
    const jsonStream = df.writeJson({ write: (_chunk: string) => {} });
    type _Test3_WithWritable = Expect<Equal<typeof jsonStream, string>>;
});

testType("Negative type test: file target cannot be a number", () => {
    // @ts-expect-error - file target cannot be a number
    df.writeJson(123);
});

testType("Negative type test: unknown option is rejected", () => {
    // @ts-expect-error - unknown option is rejected
    df.writeJson(undefined, { unknownOpt: true });
});

testType("writeJson(undefined) with explicit undefined target returns string", () => {
    const jsonStr = df.writeJson(undefined);
    type _Test6_UndefinedTarget = Expect<Equal<typeof jsonStr, string>>;
});

testType("writeJson(undefined, { format: \"json\" }) returns string", () => {
    const jsonStr = df.writeJson(undefined, { format: "json" });
    type _Test7_FormatJson = Expect<Equal<typeof jsonStr, string>>;
});

testType("writeJson(undefined, { format: \"ndjson\" }) returns string", () => {
    const ndjsonStr = df.writeJson(undefined, { format: "ndjson" });
    type _Test8_FormatNdjson = Expect<Equal<typeof ndjsonStr, string>>;
});

testType("writeJson(file, { format: \"ndjson\" }) returns string", () => {
    const ndjsonFile = df.writeJson("out.ndjson", { format: "ndjson" });
    type _Test9_FileFormatNdjson = Expect<Equal<typeof ndjsonFile, string>>;
});

testType("writeJson(writable, { format: \"json\" }) returns string", () => {
    const streamOut = df.writeJson({ write: (_s: string) => {} }, { format: "json" });
    type _Test10_WritableFormatJson = Expect<Equal<typeof streamOut, string>>;
});

testType("writeJson with writable returning a non-void value is accepted", () => {
    const streamOut = df.writeJson({ write: (_s: string) => true });
    type _Test11_WritableReturningBoolean = Expect<Equal<typeof streamOut, string>>;
});

testType("writeJson with empty replacerOptions returns string", () => {
    const jsonStr = df.writeJson(undefined, { replacerOptions: {} });
    type _Test12_EmptyReplacerOptions = Expect<Equal<typeof jsonStr, string>>;
});

testType("writeJson with replacerOptions.bigintStrategy \"string\" and \"number\"", () => {
    const a = df.writeJson(undefined, { replacerOptions: { bigintStrategy: "string" } });
    const b = df.writeJson(undefined, { replacerOptions: { bigintStrategy: "number" } });
    type _Test13_BigIntStrategy = Expect<Equal<typeof a, string> & Equal<typeof b, string>>;
});

testType("writeJson with replacerOptions.handleCircular and onCircular", () => {
    const jsonStr = df.writeJson(undefined, {
        replacerOptions: {
            handleCircular: true,
            onCircular: (_k: string, _v: unknown) => "[Circular]",
        },
    });
    type _Test14_CircularOptions = Expect<Equal<typeof jsonStr, string>>;
});

testType("writeJson with replacerOptions.formatDate and onDate", () => {
    const jsonStr = df.writeJson(undefined, {
        replacerOptions: {
            formatDate: (v: Date) => v.toISOString(),
            onDate: (v: Date) => v.getTime(),
        },
    });
    type _Test15_DateOptions = Expect<Equal<typeof jsonStr, string>>;
});

testType("writeJson with replacerOptions.replacer as function", () => {
    const jsonStr = df.writeJson(undefined, {
        replacerOptions: {
            replacer: (_k: string, v: unknown) => v,
        },
    });
    type _Test16_ReplacerFn = Expect<Equal<typeof jsonStr, string>>;
});

testType("writeJson with replacerOptions.replacer as whitelist array", () => {
    const jsonStr = df.writeJson(undefined, {
        replacerOptions: {
            replacer: ["id", "name", 0],
        },
    });
    type _Test17_ReplacerArray = Expect<Equal<typeof jsonStr, string>>;
});

testType("writeJson with replacerOptions.replacer as null", () => {
    const jsonStr = df.writeJson(undefined, {
        replacerOptions: {
            replacer: null,
        },
    });
    type _Test18_ReplacerNull = Expect<Equal<typeof jsonStr, string>>;
});

testType("writeJson with all custom type handlers in replacerOptions", () => {
    const jsonStr = df.writeJson(undefined, {
        replacerOptions: {
            onBigInt: (v: bigint) => v.toString(),
            onCustom: (_k: string, v: unknown) => v,
            onError: (v: Error) => v.message,
            onMap: (v: Map<unknown, unknown>) => Array.from(v.entries()),
            onRegExp: (v: RegExp) => v.source,
            onSet: (v: Set<unknown>) => Array.from(v.values()),
            onTypedArray: (v: unknown) => String(v),
            onURLSearchParams: (v: URLSearchParams) => v.toString(),
        },
    });
    type _Test19_CustomHandlers = Expect<Equal<typeof jsonStr, string>>;
});

testType("writeJson with all void*Replacement flags in replacerOptions", () => {
    const jsonStr = df.writeJson(undefined, {
        replacerOptions: {
            voidBigIntReplacement: true,
            voidDateReplacement: true,
            voidMapReplacement: true,
            voidRegExpReplacement: true,
        },
    });
    type _Test20_VoidFlags = Expect<Equal<typeof jsonStr, string>>;
});

testType("writeJson on DataFrame with default generic type returns string", () => {
    const genericDf = {} as DataFrame;
    const jsonStr = genericDf.writeJson();
    type _Test21_DefaultDataFrame = Expect<Equal<typeof jsonStr, string>>;
});

testType("Negative type test: null is not a valid file target", () => {
    // @ts-expect-error - null is not assignable to WriteFileTargetArg
    df.writeJson(null);
});

testType("Negative type test: boolean is not a valid file target", () => {
    // @ts-expect-error - boolean is not assignable to WriteFileTargetArg
    df.writeJson(true);
});

testType("Negative type test: empty object is not a valid writable target", () => {
    // @ts-expect-error - missing write method
    df.writeJson({});
});

testType("Negative type test: writable.write must accept string", () => {
    // @ts-expect-error - write parameter must accept string
    df.writeJson({ write: (_chunk: number) => {} });
});

testType("Negative type test: invalid format literal is rejected", () => {
    // @ts-expect-error - "xml" is not assignable to JSONFormat
    df.writeJson(undefined, { format: "xml" });
});

testType("Negative type test: format cannot be a number", () => {
    // @ts-expect-error - number is not assignable to JSONFormat
    df.writeJson(undefined, { format: 1 });
});

testType("Negative type test: options cannot be null", () => {
    // @ts-expect-error - null is not assignable to WriteJSONOptions
    df.writeJson(undefined, null);
});

testType("Negative type test: options cannot be a string", () => {
    // @ts-expect-error - string is not assignable to WriteJSONOptions
    df.writeJson(undefined, "json");
});

testType("Negative type test: unknown option inside replacerOptions is rejected", () => {
    // @ts-expect-error - unknownReplacerOpt does not exist in SafeJsonReplacerOptions
    df.writeJson(undefined, { replacerOptions: { unknownReplacerOpt: true } });
});

testType("Negative type test: invalid bigintStrategy literal is rejected", () => {
    // @ts-expect-error - "boolean" is not assignable to "string" | "number"
    df.writeJson(undefined, { replacerOptions: { bigintStrategy: "boolean" } });
});

testType("Negative type test: handleCircular must be boolean", () => {
    // @ts-expect-error - string is not assignable to boolean
    df.writeJson(undefined, { replacerOptions: { handleCircular: "yes" } });
});

testType("Negative type test: replacer cannot be a boolean", () => {
    // @ts-expect-error - boolean is not assignable to replacer type
    df.writeJson(undefined, { replacerOptions: { replacer: true } });
});

testType("Negative type test: formatDate must return string", () => {
    // @ts-expect-error - number is not assignable to string
    df.writeJson(undefined, { replacerOptions: { formatDate: (v: Date) => v.getTime() } });
});

testType("Negative type test: space option is not part of WriteJSONOptions", () => {
    // @ts-expect-error - space does not exist in WriteJSONOptions
    df.writeJson(undefined, { space: 2 });
});

testType("Negative type test: extra third argument is rejected", () => {
    // @ts-expect-error - expected 0-2 arguments, got 3
    df.writeJson("out.json", { format: "json" }, true);
});
