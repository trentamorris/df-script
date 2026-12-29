import type { DataFrame } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";

interface UserRow {
    id: number;
    name: string;
}

declare const df: DataFrame<UserRow>;

/** 1. writeCsv() with no arguments returns string */ {
    const csvStr = df.writeCsv();
    type _Test1_ReturnsString = Expect<Equal<typeof csvStr, string>>;
}

/** 2. writeCsv(file, options) with file path and options returns string */ {
    const csvFile = df.writeCsv("out.csv", { separator: ";", includeHeader: true });
    type _Test2_WithFileAndOptions = Expect<Equal<typeof csvFile, string>>;
}

/** 3. writeCsv(writable) with writable buffer object returns string */ {
    const csvStream = df.writeCsv({ write: (_chunk: string) => { } });
    type _Test3_WithWritable = Expect<Equal<typeof csvStream, string>>;
}

/** 4. Negative type tests */ {
    // @ts-expect-error - file target cannot be a number
    df.writeCsv(123);
}

/** 5. writeCsv(undefined) returns string */ {
    const csvUndef = df.writeCsv(undefined);
    type _Test5_UndefinedTarget = Expect<Equal<typeof csvUndef, string>>;
}

/** 6. writeCsv(undefined, options) with options object returns string */ {
    const csvUndefOpts = df.writeCsv(undefined, { separator: "\t", includeHeader: false });
    type _Test6_UndefinedWithOptions = Expect<Equal<typeof csvUndefOpts, string>>;
}

/** 7. writeCsv(file, {}) with empty options object returns string */ {
    const csvEmptyOpts = df.writeCsv("out.csv", {});
    type _Test7_EmptyOptions = Expect<Equal<typeof csvEmptyOpts, string>>;
}

/** 8. writeCsv(writable, options) with writable stream and options returns string */ {
    const csvStreamOpts = df.writeCsv(
        { write: (_str: string) => {} },
        { quoteStyle: "always", includeBom: true }
    );
    type _Test8_WritableWithOptions = Expect<Equal<typeof csvStreamOpts, string>>;
}

/** 9. writeCsv with writable stream returning a value (e.g., boolean) is allowed */ {
    const csvStreamBool = df.writeCsv({ write: (_str: string) => true });
    type _Test9_WritableReturnsBool = Expect<Equal<typeof csvStreamBool, string>>;
}

/** 10. writeCsv with all quoteStyle literals */ {
    const q1 = df.writeCsv(undefined, { quoteStyle: "necessary" });
    const q2 = df.writeCsv(undefined, { quoteStyle: "always" });
    const q3 = df.writeCsv(undefined, { quoteStyle: "never" });
    const q4 = df.writeCsv(undefined, { quoteStyle: "non_numeric" });
    type _Test10_QuoteStyles = [
        Expect<Equal<typeof q1, string>>,
        Expect<Equal<typeof q2, string>>,
        Expect<Equal<typeof q3, string>>,
        Expect<Equal<typeof q4, string>>
    ];
}

/** 11. writeCsv with formatting options (separator, quoteChar, lineTerminator, nullValue, includeBom, includeHeader) */ {
    const csvFmt = df.writeCsv("out.csv", {
        separator: "|",
        quoteChar: "'",
        lineTerminator: "\r\n",
        nullValue: "NULL",
        includeBom: false,
        includeHeader: false
    });
    type _Test11_FormattingOptions = Expect<Equal<typeof csvFmt, string>>;
}

/** 12. writeCsv with temporal format options (dateFormat, datetimeFormat, timeFormat) */ {
    const csvTemporal = df.writeCsv(undefined, {
        dateFormat: "%Y-%m-%d",
        datetimeFormat: "%Y-%m-%d %H:%M:%S",
        timeFormat: "%H:%M:%S"
    });
    type _Test12_TemporalFormats = Expect<Equal<typeof csvTemporal, string>>;
}

/** 13. writeCsv with numericFormatOptions and replacerOptions */ {
    const csvNestedOpts = df.writeCsv(undefined, {
        numericFormatOptions: {},
        replacerOptions: {}
    });
    type _Test13_NestedOptions = Expect<Equal<typeof csvNestedOpts, string>>;
}

/** 14. writeCsv on DataFrame with empty/unknown row type */ {
    const anyDf = {} as DataFrame<Record<string, unknown>>;
    const res = anyDf.writeCsv();
    type _Test14_GenericRow = Expect<Equal<typeof res, string>>;
}

/** 15. Invalid file target types */ {
    // @ts-expect-error - null is not a valid file target
    df.writeCsv(null);
    // @ts-expect-error - boolean is not a valid file target
    df.writeCsv(true);
    // @ts-expect-error - empty object does not satisfy WritableStreamTarget
    df.writeCsv({});
    // @ts-expect-error - array is not a valid file target
    df.writeCsv([]);
}

/** 16. Invalid writable stream write signature */ {
    // @ts-expect-error - write property must be a function
    df.writeCsv({ write: "not-a-function" });
    // @ts-expect-error - write callback must accept string, not number
    df.writeCsv({ write: (_chunk: number) => {} });
}

/** 17. Invalid quoteStyle option value */ {
    // @ts-expect-error - invalid quoteStyle literal
    df.writeCsv(undefined, { quoteStyle: "minimal" });
    // @ts-expect-error - quoteStyle cannot be a boolean
    df.writeCsv(undefined, { quoteStyle: true });
}

/** 18. Invalid option property types */ {
    // @ts-expect-error - separator must be a string
    df.writeCsv(undefined, { separator: 1 });
    // @ts-expect-error - includeHeader must be a boolean
    df.writeCsv(undefined, { includeHeader: "true" });
    // @ts-expect-error - includeBom must be a boolean
    df.writeCsv(undefined, { includeBom: 1 });
    // @ts-expect-error - quoteChar must be a string
    df.writeCsv(undefined, { quoteChar: 0 });
    // @ts-expect-error - lineTerminator must be a string
    df.writeCsv(undefined, { lineTerminator: 10 });
    // @ts-expect-error - nullValue must be a string
    df.writeCsv(undefined, { nullValue: null });
    // @ts-expect-error - dateFormat must be a string
    df.writeCsv(undefined, { dateFormat: 123 });
    // @ts-expect-error - datetimeFormat must be a string
    df.writeCsv(undefined, { datetimeFormat: false });
    // @ts-expect-error - timeFormat must be a string
    df.writeCsv(undefined, { timeFormat: 456 });
}

/** 19. Unknown option property and extra arguments */ {
    // @ts-expect-error - unknown option property
    df.writeCsv(undefined, { unknownOption: true });
    // @ts-expect-error - options cannot be a string
    df.writeCsv(undefined, "invalid-options");
    // @ts-expect-error - too many arguments
    df.writeCsv("out.csv", {}, "extra");
}
