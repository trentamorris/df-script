import { test } from "../testHelper";
import { DataFrame, $df } from "df-script";

console.log("Running dataframe/cast.test.ts...");

/** 1. Cast all columns to Float64 ($df.Float64) */
test("1. Cast all columns to Float64 ($df.Float64)", () => {
    const df1 = new DataFrame({
        a: [1, 2, 3],
        b: [4, 5, 6]
    });

    const res1 = df1.cast($df.Float64);
    if (res1.schema.a !== $df.Float64 || res1.schema.b !== $df.Float64) {
        throw new Error("Cast all columns to Float64 failed schema check");
    }
    const dicts1 = res1.toDicts();
    if (dicts1[0].a !== 1.0 || dicts1[2].b !== 6.0) {
        throw new Error("Cast all columns to Float64 failed values check");
    }
});

/** 2. Cast specific columns via object mapping ({ id: $df.UInt32, score: $df.Float32 }) */
test("2. Cast specific columns via object mapping ({ id: $df.UInt32, score: $df.Float32 })", () => {
    const df2 = new DataFrame({
        id: [1, 2, 3],
        score: ["10.5", "20.0", "30.5"],
        name: ["Alice", "Bob", "Charlie"]
    });

    const res2 = df2.cast({
        id: $df.UInt32,
        score: $df.Float32
    });

    if (res2.columns.join(",") !== "id,score,name" || res2.schema.id !== $df.UInt32 || res2.schema.score !== $df.Float32 || res2.schema.name !== $df.Utf8) {
        throw new Error("Cast mapped columns failed schema/order check");
    }
    const dicts2 = res2.toDicts();
    if (dicts2[0].id !== 1 || dicts2[0].score !== 10.5 || dicts2[0].name !== "Alice") {
        throw new Error("Cast mapped columns failed values check");
    }
});

/** 3. Cast with strict: false (safe cast producing null on failure) */
test("3. Cast with strict: false (safe cast producing null on failure)", () => {
    const df3 = new DataFrame({
        num_str: ["1", "two", "3"]
    });

    const res3 = df3.cast({ num_str: $df.Int64 }, { strict: false });
    const dicts3 = res3.toDicts();
    if (dicts3[0].num_str !== 1n || dicts3[1].num_str !== null || dicts3[2].num_str !== 3n) {
        throw new Error("Cast with strict: false failed values check: " + JSON.stringify(dicts3));
    }
});

/** 4. Cast empty dataframe */
test("4. Cast empty dataframe", () => {
    const dfEmpty = new DataFrame({});
    const resEmpty = dfEmpty.cast($df.Int32);
    if (resEmpty.height !== 0) {
        throw new Error("Cast empty dataframe failed");
    }
});

/** 5. Integer casting from string (Int32) */
test("5. Integer casting from string (Int32)", () => {
    const dfInts = new DataFrame([
        { v: "42" },
        { v: "0" }
    ]);
    const dfIntCast = dfInts.cast({
        v: $df.Int32
    });
    const rowsInt = dfIntCast.toDicts();
    if (rowsInt[0].v !== 42 || rowsInt[1].v !== 0) {
        throw new Error("Int32 cast from string failed");
    }
});

/** 9. Temporal types: Date, Datetime, Time, Duration */
test("9. Temporal types: Date, Datetime, Time, Duration", () => {
    const dfTemp = new DataFrame([
        { d: "2026-05-25", dt: "2026-05-25T10:30:00.000Z", t: "10:30:00", dur: 5000 }
    ]).cast({
        d: $df.Date,
        dt: $df.Datetime,
        t: $df.Time,
        dur: $df.Duration
    });
    const rowsTemp = dfTemp.toDicts();
    if (!(rowsTemp[0].d instanceof Date) || !(rowsTemp[0].dt instanceof Date)) {
        throw new Error("Date / Datetime cast did not produce Date instances");
    }
    if (rowsTemp[0].t === null || rowsTemp[0].t === undefined) {
        throw new Error(`Time cast failed: ${rowsTemp[0].t}`);
    }
    if (rowsTemp[0].dur !== 5000) {
        throw new Error(`Duration cast failed: ${rowsTemp[0].dur}`);
    }
});

/** 10. Binary and Null DataTypes */
test("10. Binary and Null DataTypes", () => {
    const dfBinNull = new DataFrame([{ b: "hello", n: 123 }]).cast({
        b: $df.Binary,
        n: $df.Null
    });
    const rowsBinNull = dfBinNull.toDicts();
    if (!(rowsBinNull[0].b instanceof Uint8Array) || rowsBinNull[0].b.length !== 5) {
        throw new Error("Binary cast failed");
    }
    if (rowsBinNull[0].n !== null) {
        throw new Error("Null cast did not produce null");
    }
});

/** 11. Null preservation across casts */
test("11. Null preservation across casts", () => {
    const dfNulls = new DataFrame([{ a: "10" }, { a: null }]).cast({ a: $df.Int32 });
    const rowsNulls = dfNulls.toDicts();
    if (rowsNulls[0].a !== 10 || rowsNulls[1].a !== null) {
        throw new Error("Null preservation during cast failed");
    }
});

/** 12. Non-strict cast (strict: false) turns invalid values into null */
test("12. Non-strict cast (strict: false) turns invalid values into null", () => {
    const dfNonStrict = new DataFrame([{ a: "123" }, { a: "not_a_number" }]).cast(
    { a: $df.Int32 },
    { strict: false }
    );
    const rowsNonStrict = dfNonStrict.toDicts();
    if (rowsNonStrict[0].a !== 123 || rowsNonStrict[1].a !== null) {
        throw new Error("Non-strict cast should coerce invalid values to null");
    }
});

/** 13. Empty DataFrame (height === 0) returns cleanly without throwing */
test("13. Empty DataFrame (height === 0) returns cleanly without throwing", () => {
    const dfEmpty2 = new DataFrame({ a: [] as string[], b: [] as number[] });
    const dfEmptyCast2 = dfEmpty2.cast({ a: $df.Int32 });
    if (dfEmptyCast2.height !== 0 || dfEmptyCast2.width !== 2) {
        throw new Error("Empty DataFrame cast failed");
    }
});

/** 14. Invalid cast target throws InvalidArgumentError */
test("14. Invalid cast target throws InvalidArgumentError", () => {
    const dfInts = new DataFrame([{ a: 1 }]);
    let threwInvalid = false;
    try {
        dfInts.cast("invalid" as any);
    } catch (e: any) {
        if (e.message.includes("Invalid cast target")) {
            threwInvalid = true;
        }
    }
    if (!threwInvalid) {
        throw new Error("Expected Invalid cast target error was not thrown");
    }
});

/** 15. All signed & unsigned integer boundary widths */
test("15. All signed & unsigned integer boundary widths", () => {
    const dfBounds = new DataFrame([
        { i8: -128, i16: -32768, u8: 0, u16: 0, u32: 0 },
        { i8: 127, i16: 32767, u8: 255, u16: 65535, u32: 4294967295 }
    ]).cast({
        i8: $df.Int8,
        i16: $df.Int16,
        u8: $df.UInt8,
        u16: $df.UInt16,
        u32: $df.UInt32
    });
    const rowsBounds = dfBounds.toDicts();
    if (
    rowsBounds[0].i8 !== -128 || rowsBounds[1].i8 !== 127 ||
    rowsBounds[0].i16 !== -32768 || rowsBounds[1].i16 !== 32767 ||
    rowsBounds[0].u8 !== 0 || rowsBounds[1].u8 !== 255 ||
    rowsBounds[0].u16 !== 0 || rowsBounds[1].u16 !== 65535 ||
    rowsBounds[0].u32 !== 0 || rowsBounds[1].u32 !== 4294967295
    ) {
        throw new Error("Signed/unsigned integer boundary cast failed");
    }
});

/** 16. BigInt negative, max UInt64, and Int64 -> Utf8 -> Int64 round-trip */
test("16. BigInt negative, max UInt64, and Int64 -> Utf8 -> Int64 round-trip", () => {
    const dfBigEdge = new DataFrame([
        { neg: "-1234567890123456789", maxU64: "18446744073709551615" }
    ]).cast({
        neg: $df.Int64,
        maxU64: $df.UInt64
    });
    const rowsBigEdge = dfBigEdge.toDicts();
    if (rowsBigEdge[0].neg !== -1234567890123456789n || rowsBigEdge[0].maxU64 !== 18446744073709551615n) {
        throw new Error("BigInt negative / max UInt64 cast failed");
    }
    const dfBigRoundTrip = dfBigEdge.cast({ neg: $df.Utf8 }).cast({ neg: $df.Int64 });
    if (dfBigRoundTrip.toDicts()[0].neg !== -1234567890123456789n) {
        throw new Error("Int64 -> Utf8 -> Int64 round-trip failed");
    }
});

/** 17. Float special values (NaN, Infinity, -Infinity, scientific notation) */
test("17. Float special values (NaN, Infinity, -Infinity, scientific notation)", () => {
    const dfFloatSpecial = new DataFrame([
        { f: "1.25e-4" },
        { f: "Infinity" },
        { f: "-Infinity" },
        { f: "NaN" }
    ]).cast({ f: $df.Float64 });
    const rowsFloatSpecial = dfFloatSpecial.toDicts();
    if (
    Math.abs(rowsFloatSpecial[0].f - 0.000125) > 1e-12 ||
    rowsFloatSpecial[1].f !== Infinity ||
    rowsFloatSpecial[2].f !== -Infinity ||
    !Number.isNaN(rowsFloatSpecial[3].f)
    ) {
        throw new Error("Float64 special values cast failed");
    }
});

/** 18. Temporal round-trips: Date -> Int64 (epoch ms) -> Datetime, and Duration edge values */
test("18. Temporal round-trips: Date -> Int64 (epoch ms) -> Datetime, and Duration edge values", () => {
    const epochMs = Date.UTC(2026, 4, 25, 12, 0, 0);
    const dfTempRound = new DataFrame([{ dt: new Date(epochMs), dur: -1500 }])
    .cast({ dt: $df.Int64, dur: $df.Duration });
    const rowsTempRound = dfTempRound.toDicts();
    if (rowsTempRound[0].dt !== BigInt(epochMs) || rowsTempRound[0].dur !== -1500) {
        throw new Error("Temporal Date -> Int64 / negative Duration cast failed");
    }
    const dfBackToDt = dfTempRound.cast({ dt: $df.Datetime });
    if (!(dfBackToDt.toDicts()[0].dt instanceof Date) || dfBackToDt.toDicts()[0].dt.getTime() !== epochMs) {
        throw new Error("Int64 -> Datetime round-trip failed");
    }
});

/** 19. Zero-row DataFrame cast with single DataType */
test("19. Zero-row DataFrame cast with single DataType", () => {
    const dfZeroRow = new DataFrame({ a: [] as number[], b: [] as string[] }).cast($df.Float64);
    if (dfZeroRow.height !== 0 || dfZeroRow.width !== 2) {
        throw new Error("Zero-row cast with single DataType failed");
    }
});

/** 20. Zero-col DataFrame cast with empty mapping */
test("20. Zero-col DataFrame cast with empty mapping", () => {
    const dfZeroCol = new DataFrame({}).cast({});
    if (dfZeroCol.height !== 0 || dfZeroCol.width !== 0) {
        throw new Error("Zero-col cast with empty mapping failed");
    }
});

/** 21. Empty mapping object {} returns unchanged columns and values */
test("21. Empty mapping object {} returns unchanged columns and values", () => {
    const orig = new DataFrame({ a: [1, 2], b: ["x", "y"] });
    const res = orig.cast({});
    if (res.width !== 2 || res.height !== 2 || res.toDicts()[0].a !== 1 || res.toDicts()[1].b !== "y") {
        throw new Error("Empty mapping cast changed data unexpectedly");
    }
});

/** 22. Single DataType cast on mixed-type DataFrame */
test("22. Single DataType cast on mixed-type DataFrame", () => {
    const dfMixed = new DataFrame([{ n: 42, s: "hi", b: true }]).cast($df.Utf8);
    const row = dfMixed.toDicts()[0];
    if (row.n !== "42" || row.s !== "hi" || row.b !== "true") {
        throw new Error("Single DataType cast on mixed-type DataFrame failed");
    }
});

/** 23. Default strict mode on invalid Int32 string cast */
test("23. Default strict mode on invalid Int32 string cast", () => {
    const defaultRes = new DataFrame([{ a: "not_a_number" }]).cast({ a: $df.Int32 });
    if (defaultRes.toDicts()[0].a !== null) {
        throw new Error(`Expected default cast to yield null, got ${defaultRes.toDicts()[0].a}`);
    }
});

/** 24. Explicit strict: true on invalid Int32 string cast */
test("24. Explicit strict: true on invalid Int32 string cast", () => {
    const strictRes = new DataFrame([{ a: "not_a_number" }]).cast({ a: $df.Int32 }, { strict: true });
    if (strictRes.toDicts()[0].a !== null) {
        throw new Error(`Expected strict: true cast to yield null, got ${strictRes.toDicts()[0].a}`);
    }
});

/** 27. strict: false yields null for invalid Date string */
test("27. strict: false yields null for invalid Date string", () => {
    const row = new DataFrame([{ dt: "not-a-date" }]).cast({ dt: $df.Datetime }, { strict: false }).toDicts()[0];
    if (row.dt !== null) {
        throw new Error(`Expected null for invalid Date string, got ${row.dt}`);
    }
});

/** 29. Source DataFrame remains unmutated after cast */
test("29. Source DataFrame remains unmutated after cast", () => {
    const orig = new DataFrame({ a: ["1", "2"] });
    orig.cast({ a: $df.Int32 });
    if (orig.toDicts()[0].a !== "1") {
        throw new Error("Source DataFrame was mutated by cast");
    }
});

/** 30. TypedArray backing cast does not mutate source buffer */
test("30. TypedArray backing cast does not mutate source buffer", () => {
    const srcArr = new Int32Array([1, 2, 3]);
    const casted = new DataFrame({ a: srcArr }).cast({ a: $df.Float64 });
    const out = casted.toArray("a");
    if (out[0] !== 1 || out[2] !== 3 || srcArr[0] !== 1) {
        throw new Error("TypedArray cast failed or mutated source buffer");
    }
});

/** 31. Float-to-int truncation for positive float */
test("31. Float-to-int truncation for positive float", () => {
    const row = new DataFrame([{ pos: 3.9 }]).cast({ pos: $df.Int32 }).toDicts()[0];
    if (row.pos !== 3) {
        throw new Error(`Expected 3, got ${row.pos}`);
    }
});

/** 32. Float-to-int truncation for negative float */
test("32. Float-to-int truncation for negative float", () => {
    const row = new DataFrame([{ neg: -3.9 }]).cast({ neg: $df.Int32 }).toDicts()[0];
    if (row.neg !== -3) {
        throw new Error(`Expected -3, got ${row.neg}`);
    }
});

/** 33. Float32 and Float64 precision rounding */
test("33. Float32 and Float64 precision rounding", () => {
    const row = new DataFrame([{ f32: "3.141592653589793", f64: "3.141592653589793" }])
    .cast({ f32: $df.Float32, f64: $df.Float64 })
    .toDicts()[0];
    if (row.f32 !== Math.fround(3.141592653589793) || Math.abs(row.f64 - Math.PI) > 1e-12) {
        throw new Error(`Float32/Float64 precision rounding failed: ${JSON.stringify(row)}`);
    }
});

/** 34. Whitespace-padded integer string cast */
test("34. Whitespace-padded integer string cast", () => {
    const row = new DataFrame([{ i: "  42  " }]).cast({ i: $df.Int32 }).toDicts()[0];
    if (row.i !== 42) {
        throw new Error(`Expected 42, got ${row.i}`);
    }
});

/** 35. Whitespace-padded float string cast */
test("35. Whitespace-padded float string cast", () => {
    const row = new DataFrame([{ f: "\t3.14\n" }]).cast({ f: $df.Float64 }).toDicts()[0];
    if (Math.abs(row.f - 3.14) > 1e-12) {
        throw new Error(`Expected 3.14, got ${row.f}`);
    }
});

/** 36. Leading-zero integer string cast */
test("36. Leading-zero integer string cast", () => {
    const row = new DataFrame([{ lz: "007", negLz: "-007" }]).cast({ lz: $df.Int32, negLz: $df.Int32 }).toDicts()[0];
    if (row.lz !== 7 || row.negLz !== -7) {
        throw new Error(`Expected 7 and -7, got ${JSON.stringify(row)}`);
    }
});

/** 37. Empty string cast to Int32 in strict: false mode */
test("37. Empty string cast to Int32 in strict: false mode", () => {
    const row = new DataFrame([{ empty: "" }]).cast({ empty: $df.Int32 }, { strict: false }).toDicts()[0];
    if (row.empty !== null) {
        throw new Error(`Expected null, got ${row.empty}`);
    }
});

/** 38. Boolean cast from truthy/falsy numbers */
test("38. Boolean cast from truthy/falsy numbers", () => {
    const rows = new DataFrame([{ n: -1, f: 0.5, z: 0 }, { n: 0, f: 0, z: 1 }])
    .cast({ n: $df.Boolean, f: $df.Boolean, z: $df.Boolean })
    .toDicts();
    if (
    rows[0].n !== true || rows[0].f !== true || rows[0].z !== false ||
    rows[1].n !== false || rows[1].f !== false || rows[1].z !== true
    ) {
        throw new Error(`Boolean cast failed: ${JSON.stringify(rows)}`);
    }
});

/** 39. Boolean -> Int32 cast */
test("39. Boolean -> Int32 cast", () => {
    const rows = new DataFrame([{ z: false }, { z: true }]).cast({ z: $df.Int32 }).toDicts();
    if (rows[0].z !== 0 || rows[1].z !== 1) {
        throw new Error(`Boolean -> Int32 cast failed: ${JSON.stringify(rows)}`);
    }
});

/** 40. Epoch ms number -> Datetime cast */
test("40. Epoch ms number -> Datetime cast", () => {
    const epochMs = Date.UTC(2026, 0, 15, 0, 0, 0);
    const row = new DataFrame([{ ms: epochMs }]).cast({ ms: $df.Datetime }).toDicts()[0];
    if (!(row.ms instanceof Date) || row.ms.getTime() !== epochMs) {
        throw new Error(`Epoch ms -> Datetime cast failed: ${row.ms}`);
    }
});

/** 41. Undefined normalized to null on numeric cast */
test("41. Undefined normalized to null on numeric cast", () => {
    const row = new DataFrame([{ u: undefined as number | undefined }]).cast({ u: $df.Int32 }).toDicts()[0];
    if (row.u !== null) {
        throw new Error(`Expected null for undefined, got ${row.u}`);
    }
});

/** 42. All-null column cast to Utf8 */
test("42. All-null column cast to Utf8", () => {
    const rows = new DataFrame([{ n: null as number | null }, { n: null as number | null }])
    .cast({ n: $df.Utf8 })
    .toDicts();
    if (rows[0].n !== null || rows[1].n !== null) {
        throw new Error(`Expected all nulls, got ${JSON.stringify(rows)}`);
    }
});

/** 43. Null cast argument throws */
test("43. Null cast argument throws", () => {
    let threw = false;
    try { new DataFrame({ a: [1] }).cast(null as any); } catch { threw = true; }
    if (!threw) throw new Error("Expected df.cast(null) to throw");
});

/** 44. Undefined cast argument throws */
test("44. Undefined cast argument throws", () => {
    let threw = false;
    try { new DataFrame({ a: [1] }).cast(undefined as any); } catch { threw = true; }
    if (!threw) throw new Error("Expected df.cast(undefined) to throw");
});

/** 46. Mapping with invalid DataType value throws */
test("46. Mapping with invalid DataType value throws", () => {
    let threw = false;
    try { new DataFrame({ a: [1] }).cast({ a: "Int32" } as any); } catch { threw = true; }
    if (!threw) throw new Error("Expected df.cast({ a: 'Int32' }) to throw");
});
