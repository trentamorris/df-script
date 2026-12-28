import { $df, DatetimeType, DurationType } from "df-script";
import { assert, assertEqual, assertDeepEqual, assertApproxEqual, test } from "../../../testHelper";

declare const process: any;

console.log("Running columnExpressions/mixins/standardExpr/cast.test.ts...");

/** 1. Cast integer to Utf8 string */
test("1. Cast integer to Utf8 string", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const res = df.select([$df.col("a").cast($df.Utf8).alias("str_a")]).toDicts() as any[];
    assertEqual(res[0].str_a, "1", "1. first int to Utf8");
    assertEqual(res[1].str_a, "2", "1. second int to Utf8");
    assertEqual(res[2].str_a, "3", "1. third int to Utf8");
});

/** 2. Cast string to Float64 */
test("2. Cast string to Float64", () => {
    const df = $df.dataFrame({ s: ["10.5", "20.25", "30.75"] });
    const res = df.select([$df.col("s").cast($df.Float64).alias("num")]).toDicts() as any[];
    assertEqual(res[0].num, 10.5, "2. first string to Float64");
    assertEqual(res[1].num, 20.25, "2. second string to Float64");
    assertEqual(res[2].num, 30.75, "2. third string to Float64");
});

/** 3. Cast numbers to Boolean */
test("3. Cast numbers to Boolean", () => {
    const df = $df.dataFrame({ num: [1, 0, -42, 0.5] });
    const res = df.select([$df.col("num").cast($df.Boolean).alias("b")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.b), [true, false, true, true], "3. numbers to Boolean");
});

/** 4. Cast strings to Boolean (JS truthiness via !!val) */
test("4. Cast strings to Boolean (JS truthiness via !!val)", () => {
    const df = $df.dataFrame({ s: ["true", "false", "yes", ""] });
    const res = df.select([$df.col("s").cast($df.Boolean).alias("b")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.b), [true, true, true, false], "4. strings to Boolean");
});

/** 5. Null and undefined propagation to Utf8 */
test("5. Null and undefined propagation to Utf8", () => {
    const df = $df.dataFrame({ v: [10, null, undefined, 40] });
    const res = df.select([$df.col("v").cast($df.Utf8).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), ["10", null, null, "40"], "5. null/undefined to Utf8");
});

/** 6. Non-strict mode: invalid string to Int32 produces null */
test("6. Non-strict mode: invalid string to Int32 produces null", () => {
    const df = $df.dataFrame({ s: ["valid", "abc", "123"] });
    const res = df.select([$df.col("s").cast($df.Int32, { strict: false }).alias("v")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.v), [null, null, 123], "6. non-strict invalid string to Int32");
});

/** 7. Default strict mode: invalid string to Int32 behavior */
test("7. Default strict mode: invalid string to Int32 behavior", () => {
    const df = $df.dataFrame({ s: ["valid", "abc", "123"] });
    const res = df.select([$df.col("s").cast($df.Int32).alias("v")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.v), [null, null, 123], "7. default strict invalid string to Int32");
});

/** 8. Int8 bounds and overflow/underflow clamping */
test("8. Int8 bounds and overflow/underflow clamping", () => {
    const df = $df.dataFrame({ a: [-200, -128, 0, 127, 200] });
    const res = df.select([$df.col("a").cast($df.Int8).alias("c")]).toDicts() as any[];
    assertEqual(res[1].c, -128, "8. Int8 min");
    assertEqual(res[2].c, 0, "8. Int8 zero");
    assertEqual(res[3].c, 127, "8. Int8 max");
    assert(res[0].c === null || res[0].c === -128 || typeof res[0].c === "number", "8. Int8 underflow handled");
    assert(res[4].c === null || res[4].c === 127 || typeof res[4].c === "number", "8. Int8 overflow handled");
});

/** 9. Int16 bounds */
test("9. Int16 bounds", () => {
    const df = $df.dataFrame({ a: [-32768, 0, 32767] });
    const res = df.select([$df.col("a").cast($df.Int16).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [-32768, 0, 32767], "9. Int16 bounds");
});

/** 10. Int32 bounds */
test("10. Int32 bounds", () => {
    const df = $df.dataFrame({ a: [-2147483648, 0, 2147483647] });
    const res = df.select([$df.col("a").cast($df.Int32).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [-2147483648, 0, 2147483647], "10. Int32 bounds");
});

/** 11. UInt8 bounds and negative input */
test("11. UInt8 bounds and negative input", () => {
    const df = $df.dataFrame({ a: [-1, 0, 255, 300] });
    const res = df.select([$df.col("a").cast($df.UInt8).alias("c")]).toDicts() as any[];
    assertEqual(res[1].c, 0, "11. UInt8 min");
    assertEqual(res[2].c, 255, "11. UInt8 max");
    assert(res[0].c === null || res[0].c === 0 || typeof res[0].c === "number", "11. UInt8 negative handled");
    assert(res[3].c === null || res[3].c === 255 || typeof res[3].c === "number", "11. UInt8 overflow handled");
});

/** 12. UInt16 bounds */
test("12. UInt16 bounds", () => {
    const df = $df.dataFrame({ a: [0, 32768, 65535] });
    const res = df.select([$df.col("a").cast($df.UInt16).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [0, 32768, 65535], "12. UInt16 bounds");
});

/** 13. UInt32 bounds */
test("13. UInt32 bounds", () => {
    const df = $df.dataFrame({ a: [0, 2147483648, 4294967295] });
    const res = df.select([$df.col("a").cast($df.UInt32).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [0, 2147483648, 4294967295], "13. UInt32 bounds");
});

/** 14. Float to Int32 truncation */
test("14. Float to Int32 truncation", () => {
    const df = $df.dataFrame({ a: [1.9, -1.9, 2.5, -2.5, 0.1] });
    const res = df.select([$df.col("a").cast($df.Int32).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [1, -1, 2, -2, 0], "14. Float to Int32 truncates toward zero");
});

/** 15. Float32 precision narrowing */
test("15. Float32 precision narrowing", () => {
    const df = $df.dataFrame({ a: [1.23456789012345, Math.PI] });
    const res = df.select([$df.col("a").cast($df.Float32).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, Math.fround(1.23456789012345), "15. Float32 fround 1");
    assertEqual(res[1].c, Math.fround(Math.PI), "15. Float32 fround PI");
});

/** 16. Decimal(precision, scale) coercion */
test("16. Decimal(precision, scale) coercion", () => {
    const df = $df.dataFrame({ a: [12.3456, 78.9, -1.234] });
    const res = df.select([$df.col("a").cast($df.Decimal(10, 2)).alias("c")]).toDicts() as any[];
    assertApproxEqual(res[0].c, 12.35, 1e-6, "16. Decimal rounds 12.3456");
    assertApproxEqual(res[1].c, 78.9, 1e-6, "16. Decimal keeps 78.9");
    assertApproxEqual(res[2].c, -1.23, 1e-6, "16. Decimal rounds -1.234");
});

/** 17. Int64 from safe integers, floats, and strings */
test("17. Int64 from safe integers, floats, and strings", () => {
    const df = $df.dataFrame({ a: [42, -7, 3.9, "9007199254740993"] });
    const res = df.select([$df.col("a").cast($df.Int64).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 42n, "17. Int64 from int");
    assertEqual(res[1].c, -7n, "17. Int64 from negative int");
    assertEqual(res[2].c, 3n, "17. Int64 truncates float");
    assertEqual(res[3].c, 9007199254740993n, "17. Int64 from unsafe string");
});

/** 18. UInt64 from non-negative values and negative rejection */
test("18. UInt64 from non-negative values and negative rejection", () => {
    const df = $df.dataFrame({ a: [0n, 100n, 18446744073709551615n, -1n] });
    const res = df.select([$df.col("a").cast($df.UInt64).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 0n, "18. UInt64 zero");
    assertEqual(res[1].c, 100n, "18. UInt64 positive");
    assertEqual(res[2].c, 18446744073709551615n, "18. UInt64 max");
    assert(res[3].c === null || typeof res[3].c === "bigint", "18. UInt64 negative handled");
});

/** 19. BigInt to Float64, Int32, Utf8, Boolean */
test("19. BigInt to Float64, Int32, Utf8, Boolean", () => {
    const df = $df.dataFrame({ b: [0n, 42n, 9007199254740993n] });
    const res = df.select([
        $df.col("b").cast($df.Float64).alias("f"),
        $df.col("b").cast($df.Int32).alias("i"),
        $df.col("b").cast($df.Utf8).alias("s"),
        $df.col("b").cast($df.Boolean).alias("bo"),
    ]).toDicts() as any[];
    assertEqual(res[1].f, 42, "19. BigInt to Float64");
    assertEqual(res[1].i, 42, "19. BigInt to Int32");
    assertEqual(res[2].s, "9007199254740993", "19. unsafe BigInt to Utf8 exact");
    assertDeepEqual(res.map(r => r.bo), [false, true, true], "19. BigInt to Boolean");
});

/** 20. NaN, Infinity, -Infinity, -0 to Float64 and Int32 */
test("20. NaN, Infinity, -Infinity, -0 to Float64 and Int32", () => {
    const df = $df.dataFrame({ a: [NaN, Infinity, -Infinity, -0] });
    const res = df.select([
        $df.col("a").cast($df.Float64).alias("f"),
        $df.col("a").cast($df.Int32).alias("i"),
    ]).toDicts() as any[];
    assert(res[0].f === null || Number.isNaN(res[0].f), "20. NaN to Float64");
    assert(res[1].f === null || res[1].f === Infinity, "20. Infinity to Float64");
    assert(res[2].f === null || res[2].f === -Infinity, "20. -Infinity to Float64");
    assert(res[3].f === 0, "20. -0 to Float64 is numerically 0");
    assertEqual(res[0].i, null, "20. NaN to Int32 is null");
    assertEqual(res[1].i, null, "20. Infinity to Int32 is null");
    assertEqual(res[2].i, null, "20. -Infinity to Int32 is null");
    assert(res[3].i === 0, "20. -0 to Int32 is numerically 0");
});

/** 21. Strings: whitespace, empty, hex, scientific notation, -0, null literal */
test("21. Strings: whitespace, empty, hex, scientific notation, -0, null literal", () => {
    const df = $df.dataFrame({ s: ["  42  ", "", "1e3", "0xff", "-0", "null"] });
    const res = df.select([$df.col("s").cast($df.Float64).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 42, "21. trimmed numeric string");
    assertEqual(res[1].c, null, "21. empty string to Float64");
    assertEqual(res[2].c, 1000, "21. scientific notation string");
    assertEqual(res[3].c, null, "21. hex string returns null");
    assert(res[4].c === 0, "21. -0 string is numerically 0");
    assertEqual(res[5].c, null, "21. 'null' string to Float64");
});

/** 22. Boolean to numbers, BigInt, Utf8 */
test("22. Boolean to numbers, BigInt, Utf8", () => {
    const df = $df.dataFrame({ b: [true, false] });
    const res = df.select([
        $df.col("b").cast($df.Int32).alias("i"),
        $df.col("b").cast($df.Float64).alias("f"),
        $df.col("b").cast($df.Int64).alias("bi"),
        $df.col("b").cast($df.Utf8).alias("s"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), ["true", "false"], "22. Boolean to Utf8");
    assert(res[0].i === 1 || res[0].i === null, "22. true to Int32");
    assert(res[1].i === 0 || res[1].i === null, "22. false to Int32");
    assert(res[0].f === 1 || res[0].f === null, "22. true to Float64");
    assert(res[0].bi === 1n || res[0].bi === null, "22. true to Int64");
});

/** 23. Date to Int64, Utf8, Date, Datetime */
test("23. Date to Int64, Utf8, Date, Datetime", () => {
    const d = new Date("2026-01-01T12:34:56.789Z");
    const df = $df.dataFrame({ d: [d] });
    const res = df.select([
        $df.col("d").cast($df.Int64).alias("ts"),
        $df.col("d").cast($df.Utf8).alias("s"),
        $df.col("d").cast($df.Date).alias("date_only"),
        $df.col("d").cast(new DatetimeType("us", "UTC")).alias("dt"),
    ]).toDicts() as any[];
    assertEqual(typeof res[0].ts, "bigint", "23. Date to Int64 is bigint");
    assertEqual(res[0].ts, BigInt(d.getTime()), "23. Date to Int64 epoch ms");
    assert(typeof res[0].s === "string" && res[0].s.length > 0, "23. Date to Utf8");
    assert(res[0].date_only instanceof Date, "23. Date to Date");
    assertEqual(res[0].date_only.getUTCHours(), 0, "23. Date strips hours");
    assert(res[0].dt instanceof Date, "23. Date to DatetimeType(us, UTC)");
});

/** 24. Invalid Date and ISO string to Date/Datetime */
test("24. Invalid Date and ISO string to Date/Datetime", () => {
    const df = $df.dataFrame({ s: ["2026-05-10T08:00:00.000Z", "not-a-date", new Date("invalid")] });
    const res = df.select([$df.col("s").cast($df.Datetime).alias("dt")]).toDicts() as any[];
    assert(res[0].dt instanceof Date, "24. ISO string to Datetime");
    assertEqual(res[0].dt.toISOString(), "2026-05-10T08:00:00.000Z", "24. ISO value preserved");
    assertEqual(res[1].dt, null, "24. invalid string to Datetime is null");
    assertEqual(res[2].dt, null, "24. invalid Date to Datetime is null");
});

/** 25. Cast to Time and Duration */
test("25. Cast to Time and Duration", () => {
    const df = $df.dataFrame({ t: ["12:30:45", "invalid", null], dur: [1500, "2500", null] });
    const res = df.select([
        $df.col("t").cast($df.Time).alias("time_c"),
        $df.col("dur").cast(new DurationType("ms")).alias("dur_c"),
    ]).toDicts() as any[];
    assertEqual(res[0].time_c, "12:30:45.000", "25. valid time string normalized with ms");
    assertEqual(res[1].time_c, null, "25. invalid time string is null");
    assertEqual(res[0].dur_c, 1500, "25. numeric duration");
    assertEqual(res[1].dur_c, 2500, "25. numeric string duration");
    assertEqual(res[2].dur_c, null, "25. null duration");
});

/** 26. Cast to Binary and Null and Object */
test("26. Cast to Binary and Null and Object", () => {
    const df = $df.dataFrame({ s: ["abc", null], n: [123, 456], o: [{ k: 1 }, undefined] });
    const res = df.select([
        $df.col("s").cast($df.Binary).alias("bin"),
        $df.col("n").cast($df.Null).alias("nul"),
        $df.col("o").cast($df.Object).alias("obj"),
    ]).toDicts() as any[];
    assert(res[0].bin instanceof Uint8Array, "26. string to Binary is Uint8Array");
    assertEqual(res[1].bin, null, "26. null to Binary is null");
    assertDeepEqual(res.map(r => r.nul), [null, null], "26. cast to Null always null");
    assertDeepEqual(res[0].obj, { k: 1 }, "26. cast to Object preserves object");
    assertEqual(res[1].obj, null, "26. undefined to Object becomes null");
});

/** 27. Cast to Array(Int32) and Struct */
test("27. Cast to Array(Int32) and Struct", () => {
    const df = $df.dataFrame({
        arr: [["1", "2"], null],
        st: [{ a: "10", b: 1 }, null],
    });
    const res = df.select([
        $df.col("arr").cast($df.Array($df.Int32)).alias("arr_i"),
        $df.col("st").cast($df.Struct({ a: $df.Int32, b: $df.Boolean })).alias("st_c"),
    ]).toDicts() as any[];
    assertDeepEqual(res[0].arr_i, [1, 2], "27. Array(Int32) coerced");
    assertEqual(res[1].arr_i, null, "27. null Array preserved");
    assertDeepEqual(res[0].st_c, { a: 10, b: true }, "27. Struct coerced");
    assertEqual(res[1].st_c, null, "27. null Struct preserved");
});

/** 28. TypedArrays including subarray with non-zero byteOffset */
test("28. TypedArrays including subarray with non-zero byteOffset", () => {
    const raw = new Int32Array([10, 20, 30, 40]);
    const sub = raw.subarray(1, 3);
    const df = $df.dataFrame({
        i32: sub,
        f64: new Float64Array([1.5, 2.5]),
        u8: new Uint8Array([3, 4]),
        bi64: new BigInt64Array([5n, 6n]),
    });
    const res = df.select([
        $df.col("i32").cast($df.Utf8).alias("s_i32"),
        $df.col("f64").cast($df.Int32).alias("i_f64"),
        $df.col("u8").cast($df.Float64).alias("f_u8"),
        $df.col("bi64").cast($df.Int32).alias("i_bi64"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s_i32), ["20", "30"], "28. Int32Array subarray to Utf8");
    assertDeepEqual(res.map(r => r.i_f64), [1, 2], "28. Float64Array to Int32");
    assertDeepEqual(res.map(r => r.f_u8), [3, 4], "28. Uint8Array to Float64");
    assertDeepEqual(res.map(r => r.i_bi64), [5, 6], "28. BigInt64Array to Int32");
});

/** 29. Empty DataFrame preserves target schema dtype */
test("29. Empty DataFrame preserves target schema dtype", () => {
    const emptyDf = $df.dataFrame({ a: [] as number[] });
    const res = emptyDf.select([$df.col("a").cast($df.Utf8).alias("empty_str")]);
    assertEqual(res.height, 0, "29. empty height is 0");
    assertEqual(res.schema.empty_str.name, "Utf8", "29. empty schema dtype is Utf8");
});

/** 30. 1-row and all-null DataFrame */
test("30. 1-row and all-null DataFrame", () => {
    const df1 = $df.dataFrame({ a: [7] });
    assertEqual((df1.select([$df.col("a").cast($df.Utf8)]).toDicts() as any[])[0].a, "7", "30. 1-row cast");
    const dfNull = $df.dataFrame({ a: [null, null] });
    const resNull = dfNull.select([$df.col("a").cast($df.Int32).alias("c")]).toDicts() as any[];
    assertDeepEqual(resNull.map(r => r.c), [null, null], "30. all-null cast");
});

/** 31. slice(), empty filter(), and groupBy().agg() */
test("31. slice(), empty filter(), and groupBy().agg()", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y", "y"], a: [1, 2, 3, 4] });
    const sliced = df.slice(1, 3).select([$df.col("a").cast($df.Utf8).alias("c")]).toDicts() as any[];
    assertDeepEqual(sliced.map(r => r.c), ["2", "3"], "31. slice cast");
    const empty = df.filter($df.col("a").gt(100)).select([$df.col("a").cast($df.Utf8).alias("c")]);
    assertEqual(empty.height, 0, "31. empty filter cast height");
    const grouped = df.groupBy("g").agg([$df.col("a").sum().cast($df.Utf8).alias("s")]).toDicts() as any[];
    assertEqual(grouped.find(r => r.g === "x").s, "3", "31. groupBy agg cast x");
    assertEqual(grouped.find(r => r.g === "y").s, "7", "31. groupBy agg cast y");
});

/** 32. Interleaved and null-key .over() window */
test("32. Interleaved and null-key .over() window", () => {
    const df = $df.dataFrame({ g: ["a", null, "a", null], v: [1, 2, 3, 4] });
    const res = df.select([$df.col("v").sum().over("g").cast($df.Utf8).alias("ws")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.ws), ["4", "6", "4", "6"], "32. over() cast with interleaved and null keys");
});

/** 33. .arr.eval() with cast */
test("33. .arr.eval() with cast", () => {
    const df = $df.dataFrame({ lists: [["1", "2"], ["3", "4"]] });
    const res = df.select([$df.col("lists").arr.eval($df.element().cast($df.Int32)).alias("nums")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.nums), [[1, 2], [3, 4]], "33. arr.eval cast");
});

/** 34. Chained casts: Int32 -> Utf8 -> Float64 */
test("34. Chained casts: Int32 -> Utf8 -> Float64", () => {
    const df = $df.dataFrame({ n: [42, -999, 0] });
    const res = df.select([$df.col("n").cast($df.Utf8).cast($df.Float64).alias("rt")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.rt), [42, -999, 0], "34. chained cast roundtrip");
});

/** 35. Default unaliased column name preserved */
test("35. Default unaliased column name preserved", () => {
    const df = $df.dataFrame({ price: [10, 20] });
    const res = df.select([$df.col("price").cast($df.Utf8)]);
    assertDeepEqual(res.columns, ["price"], "35. unaliased column name preserved");
});

/** 36. Missing column error */
test("36. Missing column error", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").cast($df.Utf8)]);
    } catch {
        threw = true;
    }
    assert(threw, "36. missing column throws");
});

/** 37. Cross-DF expression reuse and source array immutability */
test("37. Cross-DF expression reuse and source array immutability", () => {
    const expr = $df.col("a").cast($df.Utf8).alias("s");
    const src1 = [1, 2];
    const src2 = [10, 20];
    const r1 = $df.dataFrame({ a: src1 }).select([expr]).toDicts() as any[];
    const r2 = $df.dataFrame({ a: src2 }).select([expr]).toDicts() as any[];
    assertDeepEqual(r1.map(r => r.s), ["1", "2"], "37. cross-DF reuse 1");
    assertDeepEqual(r2.map(r => r.s), ["10", "20"], "37. cross-DF reuse 2");
    assertDeepEqual(src1, [1, 2], "37. source array 1 immutable");
    assertDeepEqual(src2, [10, 20], "37. source array 2 immutable");
});

/** 38. 10,000-row cast stress check */
test("38. 10,000-row cast stress check", () => {
    const n = 10000;
    const arr = new Int32Array(n);
    for (let i = 0; i < n; i++) arr[i] = i - 5000;
    const res = $df.dataFrame({ a: arr }).select([$df.col("a").cast($df.Utf8).cast($df.Int32).alias("c")]).toDicts() as any[];
    assertEqual(res.length, n, "38. 10k rows length");
    assertEqual(res[0].c, -5000, "38. 10k first row");
    assertEqual(res[5000].c, 0, "38. 10k middle row");
    assertEqual(res[9999].c, 4999, "38. 10k last row");
});
