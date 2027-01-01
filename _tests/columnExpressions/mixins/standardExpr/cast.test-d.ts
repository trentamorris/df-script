import { $df, DatetimeType, DurationType } from "df-script";
import type { ColumnExpr, CastOptions, DataFrame, RowRecord, RegisteredDataType } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], s: ["x", "y"], g: ["p", "q"] });
const numCol = $df.col<number>("a");
const strCol = $df.col<string>("s");
const boolCol = $df.col<boolean>("b");
const bigIntCol = $df.col<bigint>("bi");
const dateCol = $df.col<Date>("d");
const unknownCol = $df.col<unknown>("u");

testType("Exact cast() signature", () => {
    type _Test1 = Expect<Equal<typeof numCol.cast, (dataType: RegisteredDataType, options?: CastOptions) => ColumnExpr<unknown>>>;
});

testType("Cast to Int8", () => {
    const c = numCol.cast($df.Int8);
    type _Test2 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast to Int16", () => {
    const c = numCol.cast($df.Int16);
    type _Test3 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast to Int32", () => {
    const c = numCol.cast($df.Int32);
    type _Test4 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast to Int64", () => {
    const c = numCol.cast($df.Int64);
    type _Test5 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast to UInt8", () => {
    const c = numCol.cast($df.UInt8);
    type _Test6 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast to UInt16", () => {
    const c = numCol.cast($df.UInt16);
    type _Test7 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast to UInt32", () => {
    const c = numCol.cast($df.UInt32);
    type _Test8 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast to UInt64", () => {
    const c = numCol.cast($df.UInt64);
    type _Test9 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast to Float32", () => {
    const c = numCol.cast($df.Float32);
    type _Test10 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast to Float64", () => {
    const c = strCol.cast($df.Float64);
    type _Test11 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast to Decimal", () => {
    const c = numCol.cast($df.Decimal(10, 2));
    type _Test12 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast to Boolean", () => {
    const c = numCol.cast($df.Boolean);
    type _Test13 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast to Utf8", () => {
    const c = numCol.cast($df.Utf8);
    type _Test14 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast to Null", () => {
    const c = numCol.cast($df.Null);
    type _Test16 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast to Object", () => {
    const c = numCol.cast($df.Object);
    type _Test17 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast to Date", () => {
    const c = strCol.cast($df.Date);
    type _Test18 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast to Time", () => {
    const c = strCol.cast($df.Time);
    type _Test19 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast to DatetimeType with time unit and timezone", () => {
    const c = strCol.cast(new DatetimeType("us", "UTC"));
    type _Test20 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast to DatetimeType with ms time unit", () => {
    const c = numCol.cast(new DatetimeType("ms", null));
    type _Test21 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast to DurationType with ns time unit", () => {
    const c = numCol.cast(new DurationType("ns"));
    type _Test22 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast to Array nested type", () => {
    const c = numCol.cast($df.Array($df.Int32));
    type _Test23 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast to Struct nested type", () => {
    const c = numCol.cast($df.Struct({ x: $df.Int32, y: $df.Utf8 }));
    type _Test24 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast with strict: true", () => {
    const c = strCol.cast($df.Int32, { strict: true });
    type _Test25 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast with strict: false", () => {
    const c = strCol.cast($df.Int32, { strict: false });
    type _Test26 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast with empty options object", () => {
    const c = strCol.cast($df.Int32, {});
    type _Test27 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast from boolean ColumnExpr", () => {
    const c = boolCol.cast($df.Int32);
    type _Test28 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast from bigint ColumnExpr", () => {
    const c = bigIntCol.cast($df.Float64);
    type _Test29 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast from Date ColumnExpr", () => {
    const c = dateCol.cast($df.Utf8);
    type _Test30 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast from unknown ColumnExpr", () => {
    const c = unknownCol.cast($df.Utf8);
    type _Test31 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast on $df.lit()", () => {
    const c = $df.lit(123).cast($df.Utf8);
    type _Test32 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Chained casts", () => {
    const c = numCol.cast($df.Utf8).cast($df.Float64);
    type _Test33 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast chained with alias()", () => {
    const c = numCol.cast($df.Utf8).alias("as_str");
    type _Test34 = Expect<Equal<typeof c, ColumnExpr<unknown>>>;
});

testType("Cast inside df.select()", () => {
    const selected = df.select(numCol.cast($df.Utf8).alias("as_str"));
    type _Test35 = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Cast inside df.withColumns()", () => {
    const updated = df.withColumns(numCol.cast($df.Float64).alias("as_f64"));
    type _Test36 = Expect<Equal<typeof updated, DataFrame<RowRecord>>>;
});

testType("Cast with .over()", () => {
    const windowed = numCol.cast($df.Utf8).over("g");
    type _Test37 = Expect<Equal<typeof windowed, ColumnExpr<unknown>>>;
});

testType("Negative: missing dataType argument", () => {
    // @ts-expect-error - missing dataType argument
    numCol.cast();
});

testType("Negative: string is not a RegisteredDataType", () => {
    // @ts-expect-error - string is not a RegisteredDataType
    numCol.cast("Utf8");
});

testType("Negative: number is not a RegisteredDataType", () => {
    // @ts-expect-error - number is not a RegisteredDataType
    numCol.cast(123);
});

testType("Negative: strict must be boolean", () => {
    // @ts-expect-error - strict must be boolean
    numCol.cast($df.Utf8, { strict: "yes" });
});

testType("Negative: unexpected third argument", () => {
    // @ts-expect-error - cast() accepts at most 2 arguments
    numCol.cast($df.Utf8, { strict: true }, "extra");
});
