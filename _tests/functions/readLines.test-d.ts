import type { DataFrame } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";
import { $df } from "df-script";

testType("Default column name infers DataFrame<Record<\"line\", string>>", () => {
    const df = $df.readLines("a\nb");
    type _Test1_Default = Expect<Equal<typeof df, DataFrame<Record<"line", string>>>>;
});

testType("Empty options object infers DataFrame<Record<\"line\", string>>", () => {
    const df = $df.readLines("a\nb", {});
    type _Test2_EmptyOpts = Expect<Equal<typeof df, DataFrame<Record<"line", string>>>>;
});

testType("Explicit undefined options infers DataFrame<Record<\"line\", string>>", () => {
    const df = $df.readLines("a\nb", undefined);
    type _Test3_UndefOpts = Expect<Equal<typeof df, DataFrame<Record<"line", string>>>>;
});

testType("Custom column name infers key type K", () => {
    const df = $df.readLines("a\nb", { name: "raw", nRows: 10, skipEmpty: true });
    type _Test4_CustomName = Expect<Equal<typeof df, DataFrame<Record<"raw", string>>>>;
});

testType("Explicit generic <K>", () => {
    const df = $df.readLines<"msg">("hi", { name: "msg" });
    type _Test5_Explicit = Expect<Equal<typeof df, DataFrame<Record<"msg", string>>>>;
});

testType("Uint8Array input infers DataFrame<Record<\"line\", string>>", () => {
    const df = $df.readLines(new Uint8Array());
    type _Test6_Uint8 = Expect<Equal<typeof df, DataFrame<Record<"line", string>>>>;
});

testType("ArrayBuffer input infers DataFrame<Record<\"line\", string>>", () => {
    const df = $df.readLines(new ArrayBuffer(0));
    type _Test7_Buffer = Expect<Equal<typeof df, DataFrame<Record<"line", string>>>>;
});

testType("Accepted SplitOptions subset with mode \"tc39\"", () => {
    const df = $df.readLines("aENDb", {
        delimiter: "end",
        literal: true,
        inclusive: true,
        asciiCaseInsensitive: true,
        mode: "tc39"
    });
    type _Test8_SplitOpts = Expect<Equal<typeof df, DataFrame<Record<"line", string>>>>;
});

testType("Accepted mode \"nonAlphanumericAscii\"", () => {
    const df = $df.readLines("a-b", {
        delimiter: "-",
        literal: true,
        mode: "nonAlphanumericAscii"
    });
    type _Test9_Mode = Expect<Equal<typeof df, DataFrame<Record<"line", string>>>>;
});

testType("Negative: global option is excluded", () => {
    // @ts-expect-error - global is not exposed on ReadLinesOptions
    $df.readLines("a\nb", { global: true });
});

testType("Negative: exact option is excluded", () => {
    // @ts-expect-error - exact is not exposed on ReadLinesOptions
    $df.readLines("a\nb", { exact: true });
});

testType("Negative: strict option is excluded", () => {
    // @ts-expect-error - strict is not exposed on ReadLinesOptions
    $df.readLines("a\nb", { strict: true });
});

testType("Negative: limit option is excluded", () => {
    // @ts-expect-error - limit is not exposed on ReadLinesOptions
    $df.readLines("a\nb", { limit: 2 });
});

testType("Negative: delimiter cannot be a RegExp", () => {
    // @ts-expect-error - delimiter must be a string
    $df.readLines("a\nb", { delimiter: /\n/ });
});

testType("Negative: delimiter cannot be a number", () => {
    // @ts-expect-error - delimiter must be a string
    $df.readLines("a\nb", { delimiter: 123 });
});

testType("Negative: literal must be a boolean", () => {
    // @ts-expect-error - literal must be a boolean
    $df.readLines("a\nb", { literal: "true" });
});

testType("Negative: inclusive must be a boolean", () => {
    // @ts-expect-error - inclusive must be a boolean
    $df.readLines("a\nb", { inclusive: "yes" });
});

testType("Negative: asciiCaseInsensitive must be a boolean", () => {
    // @ts-expect-error - asciiCaseInsensitive must be a boolean
    $df.readLines("a\nb", { asciiCaseInsensitive: 1 });
});

testType("Negative: mode must be EscapeRegexMode", () => {
    // @ts-expect-error - mode must be EscapeRegexMode
    $df.readLines("a\nb", { mode: "invalid" });
});

testType("Negative: name must be a string", () => {
    // @ts-expect-error - name must be a string
    $df.readLines("a\nb", { name: 123 });
});

testType("Negative: nRows must be a number", () => {
    // @ts-expect-error - nRows must be a number
    $df.readLines("a\nb", { nRows: "2" });
});

testType("Negative: rowIndexName is excluded", () => {
    // @ts-expect-error - rowIndexName is not exposed on ReadLinesOptions
    $df.readLines("a\nb", { rowIndexName: "idx" });
});

testType("Negative: rowIndexOffset is excluded", () => {
    // @ts-expect-error - rowIndexOffset is not exposed on ReadLinesOptions
    $df.readLines("a\nb", { rowIndexOffset: 0 });
});

testType("Negative: skipEmpty must be a boolean", () => {
    // @ts-expect-error - skipEmpty must be a boolean
    $df.readLines("a\nb", { skipEmpty: "yes" });
});

testType("Negative: content cannot be a number", () => {
    // @ts-expect-error - content must be string | Uint8Array | ArrayBuffer
    $df.readLines(123);
});

testType("Negative: content cannot be null", () => {
    // @ts-expect-error - content cannot be null
    $df.readLines(null);
});

testType("Negative: content cannot be DataView", () => {
    // @ts-expect-error - content cannot be DataView
    $df.readLines(new DataView(new ArrayBuffer(0)));
});

testType("Negative: explicit K must match name", () => {
    // @ts-expect-error - explicit K must match name
    $df.readLines<"msg">("hi", { name: "other" });
});
