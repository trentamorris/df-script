import { test } from "../testHelper";
import { DataFrame } from "df-script";
import { $df } from "df-script";

console.log("Running datatypes/dataTypes.test.ts...");

/** 1. Test Int8 metadata classification getters */
test("1. Test Int8 metadata classification getters", () => {
    const tInt8 = $df.Int8;
    if (!tInt8.isNumeric || !tInt8.isInteger || !tInt8.isSigned || tInt8.isUnsigned) {
        throw new Error("Int8 metadata classification failed");
    }
});

/** 2. Test UInt32 metadata classification getters */
test("2. Test UInt32 metadata classification getters", () => {
    const tUInt32 = $df.UInt32;
    if (!tUInt32.isNumeric || !tUInt32.isInteger || tUInt32.isSigned || !tUInt32.isUnsigned) {
        throw new Error("UInt32 metadata classification failed");
    }
});

/** 3. Test Int64 metadata classification getters */
test("3. Test Int64 metadata classification getters", () => {
    const tInt64 = $df.Int64;
    if (!tInt64.isNumeric || !tInt64.isInteger || !tInt64.isSigned) {
        throw new Error("Int64 metadata classification failed");
    }
});

/** 4. Test Float32 metadata classification getters */
test("4. Test Float32 metadata classification getters", () => {
    const tFloat32 = $df.Float32;
    if (!tFloat32.isNumeric || tFloat32.isInteger || !tFloat32.isFloat) {
        throw new Error("Float32 metadata classification failed");
    }
});

/** 5. Test Decimal metadata classification getters */
test("5. Test Decimal metadata classification getters", () => {
    const tDecimal = $df.Decimal(10, 2);
    if (!tDecimal.isNumeric || tDecimal.isInteger || tDecimal.isFloat) {
        throw new Error("Decimal metadata classification failed");
    }
});

/** 6. Test Date metadata classification getter */
test("6. Test Date metadata classification getter", () => {
    const tDate = $df.Date;
    if (!tDate.isTemporal) {
        throw new Error("Date isTemporal metadata classification failed");
    }
});

/** 7. Test Array metadata classification getter */
test("7. Test Array metadata classification getter", () => {
    const tArray = $df.Array($df.Int32);
    if (!tArray.isNested) {
        throw new Error("Array isNested metadata classification failed");
    }
});

/** 8. Test Null metadata classification getter */
test("8. Test Null metadata classification getter", () => {
    if (!$df.Null.isNull) {
        throw new Error("Null isNull check failed");
    }
});

/** 9. Test Object metadata classification getter */
test("9. Test Object metadata classification getter", () => {
    if (!$df.Object.isObject) {
        throw new Error("Object isObject check failed");
    }
});

/** 10. Test Boolean metadata classification getter */
test("10. Test Boolean metadata classification getter", () => {
    if (!$df.Boolean.isBoolean) {
        throw new Error("Boolean isBoolean check failed");
    }
});

/** 11. Test Utf8 metadata classification getters */
test("11. Test Utf8 metadata classification getters", () => {
    if (!$df.Utf8.isString || !$df.Utf8.isUtf8) {
        throw new Error("Utf8 isString/isUtf8 check failed");
    }
});

/** 12. Test Binary metadata classification getter */
test("12. Test Binary metadata classification getter", () => {
    if (!$df.Binary.isBinary) {
        throw new Error("Binary isBinary check failed");
    }
});

/** 13. Test Int8 intake coercion in DataFrame */
test("13. Test Int8 intake coercion in DataFrame", () => {
    const df = new DataFrame([{ val_i8: 200 }], { val_i8: $df.Int8 });
    const row = (df.toDicts() as any[])[0];
    if (row.val_i8 !== 127) throw new Error(`Expected val_i8 to be 127, got ${row.val_i8}`);
});

/** 14. Test UInt8 intake coercion in DataFrame */
test("14. Test UInt8 intake coercion in DataFrame", () => {
    const df = new DataFrame([{ val_u8: -10 }], { val_u8: $df.UInt8 });
    const row = (df.toDicts() as any[])[0];
    if (row.val_u8 !== 0) throw new Error(`Expected val_u8 to be 0, got ${row.val_u8}`);
});

/** 15. Test Int64 intake coercion in DataFrame */
test("15. Test Int64 intake coercion in DataFrame", () => {
    const df = new DataFrame([{ val_i64: "123456789012345" }], { val_i64: $df.Int64 });
    const row = (df.toDicts() as any[])[0];
    if (row.val_i64 !== 123456789012345n) throw new Error(`Expected val_i64 to be 123456789012345n, got ${row.val_i64}`);
});

/** 16. Test UInt64 intake coercion in DataFrame */
test("16. Test UInt64 intake coercion in DataFrame", () => {
    const df = new DataFrame([{ val_u64: 9876543210n }], { val_u64: $df.UInt64 });
    const row = (df.toDicts() as any[])[0];
    if (row.val_u64 !== 9876543210n) throw new Error(`Expected val_u64 to be 9876543210n, got ${row.val_u64}`);
});

/** 17. Test Float32 intake coercion in DataFrame */
test("17. Test Float32 intake coercion in DataFrame", () => {
    const df = new DataFrame([{ val_f32: 0.1 + 0.2 }], { val_f32: $df.Float32 });
    const row = (df.toDicts() as any[])[0];
    if (row.val_f32 !== Math.fround(0.1 + 0.2)) throw new Error(`Expected val_f32 to be single-precision, got ${row.val_f32}`);
});

/** 18. Test Decimal intake coercion in DataFrame */
test("18. Test Decimal intake coercion in DataFrame", () => {
    const df = new DataFrame([{ val_dec: 10.3456 }], { val_dec: $df.Decimal(10, 2) });
    const row = (df.toDicts() as any[])[0];
    if (row.val_dec !== 10.35) throw new Error(`Expected val_dec to be 10.35, got ${row.val_dec}`);
});

/** 19. Test Date intake coercion in DataFrame */
test("19. Test Date intake coercion in DataFrame", () => {
    const df = new DataFrame([{ val_date: "2026-05-25T10:37:16Z" }], { val_date: $df.Date });
    const row = (df.toDicts() as any[])[0];
    if (!(row.val_date instanceof Date) || row.val_date.getUTCHours() !== 0 || row.val_date.getUTCDate() !== 25) {
        throw new Error(`Expected val_date to be midnight UTC on 2026-05-25, got ${row.val_date}`);
    }
});

/** 20. Test Time intake coercion in DataFrame */
test("20. Test Time intake coercion in DataFrame", () => {
    const df = new DataFrame([{ val_time: "2026-05-25T10:37:16.123Z" }], { val_time: $df.Time });
    const row = (df.toDicts() as any[])[0];
    if (row.val_time !== "10:37:16.123") throw new Error(`Expected val_time to be 10:37:16.123, got ${row.val_time}`);
});

/** 21. Test Duration intake coercion in DataFrame */
test("21. Test Duration intake coercion in DataFrame", () => {
    const df = new DataFrame([{ val_duration: 5000 }], { val_duration: $df.Duration });
    const row = (df.toDicts() as any[])[0];
    if (row.val_duration !== 5000) throw new Error(`Expected val_duration to be 5000, got ${row.val_duration}`);
});

/** 22. Test Binary intake coercion in DataFrame */
test("22. Test Binary intake coercion in DataFrame", () => {
    const df = new DataFrame([{ val_binary: "hello" }], { val_binary: $df.Binary });
    const row = (df.toDicts() as any[])[0];
    if (!(row.val_binary instanceof Uint8Array) || row.val_binary[0] !== 104) { // 'h' is ASCII 104
        throw new Error(`Expected val_binary to be Uint8Array of 'hello', got ${row.val_binary}`);
    }
});

/** 23. Test Object intake coercion in DataFrame */
test("23. Test Object intake coercion in DataFrame", () => {
    const df = new DataFrame([{ val_obj: { x: 1 } }], { val_obj: $df.Object });
    const row = (df.toDicts() as any[])[0];
    if (row.val_obj.x !== 1) throw new Error(`Expected val_obj to preserve properties, got ${row.val_obj}`);
});

/** 24. Test Null intake coercion in DataFrame */
test("24. Test Null intake coercion in DataFrame", () => {
    const df = new DataFrame([{ val_null: 42 }], { val_null: $df.Null });
    const row = (df.toDicts() as any[])[0];
    if (row.val_null !== null) throw new Error(`Expected val_null to be null, got ${row.val_null}`);
});

/** 25. Test default Datetime timezone-naive properties */
test("25. Test default Datetime timezone-naive properties", () => {
    const dtNaiveDefault = $df.Datetime; // Default: ms, null timezone (naive)
    if (dtNaiveDefault.timeZone !== null) throw new Error("Default Datetime should be timezone-naive (timeZone === null)");
    if (dtNaiveDefault.timeUnit !== "ms") throw new Error("Default Datetime timeUnit should be 'ms'");
});

/** 26. Test naive Datetime equality */
test("26. Test naive Datetime equality", () => {
    const dtNaiveDefault = $df.Datetime;
    const dtNaiveMs = new ($df.Datetime.constructor as any)("ms", null);
    if (!dtNaiveDefault.equals(dtNaiveMs)) throw new Error("Naive Datetime equality failed");
});

/** 27. Test naive and UTC aware Datetime inequality */
test("27. Test naive and UTC aware Datetime inequality", () => {
    const dtNaiveDefault = $df.Datetime;
    const dtAwareUTC = new ($df.Datetime.constructor as any)("ms", "UTC");
    if (dtNaiveDefault.equals(dtAwareUTC)) throw new Error("Naive and UTC aware Datetime should NOT be equal");
});

/** 28. Test different timeZone aware Datetime inequality */
test("28. Test different timeZone aware Datetime inequality", () => {
    const dtAwareUTC = new ($df.Datetime.constructor as any)("ms", "UTC");
    const dtAwareNY = new ($df.Datetime.constructor as any)("ms", "America/New_York");
    if (dtAwareUTC.equals(dtAwareNY)) throw new Error("UTC and America/New_York aware Datetime should NOT be equal");
});

/** 29. Test different timeUnit Datetime inequality */
test("29. Test different timeUnit Datetime inequality", () => {
    const dtAwareUTC = new ($df.Datetime.constructor as any)("ms", "UTC");
    const dtAwareNsUTC = new ($df.Datetime.constructor as any)("ns", "UTC");
    if (dtAwareUTC.equals(dtAwareNsUTC)) throw new Error("Different timeUnit Datetimes should NOT be equal");
});
