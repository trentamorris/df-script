import { $df, Object as ObjectType } from "df-script";
import { assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/arrayExpr/len.test.ts...");

/** 1. arr.len() on populated array */
test("1. arr.len() on populated array", () => {
    const df = $df.dataFrame([{ numbers: [10, 20, 30] }]);
    const res = df.select([$df.col("numbers").arr.len().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, 3);
});

/** 2. arr.len() on empty array */
test("2. arr.len() on empty array", () => {
    const df = $df.dataFrame([{ numbers: [] }]);
    const res = df.select([$df.col("numbers").arr.len().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, 0);
});

/** 3. arr.len() on null row */
test("3. arr.len() on null row", () => {
    const df = $df.dataFrame([{ numbers: null }]);
    const res = df.select([$df.col("numbers").arr.len().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, null);
});

/** 4. arr.len() on single-element array */
test("4. arr.len() on single-element array", () => {
    const df = $df.dataFrame({ a: [[42]] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [1]);
});

/** 5. arr.len() on undefined row */
test("5. arr.len() on undefined row", () => {
    const df = $df.dataFrame({ a: [undefined] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [null]);
});

/** 6. Non-array scalar: number returns null */
test("6. Non-array scalar: number returns null", () => {
    const df = $df.dataFrame({ a: [123] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [null]);
});

/** 7. Non-array scalar: non-empty string returns null */
test("7. Non-array scalar: non-empty string returns null", () => {
    const df = $df.dataFrame({ a: ["hello"] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [null]);
});

/** 8. Non-array scalar: empty string returns null */
test("8. Non-array scalar: empty string returns null", () => {
    const df = $df.dataFrame({ a: [""] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [null]);
});

/** 9. Non-array scalar: boolean true returns null */
test("9. Non-array scalar: boolean true returns null", () => {
    const df = $df.dataFrame({ a: [true] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [null]);
});

/** 10. Non-array scalar: boolean false returns null */
test("10. Non-array scalar: boolean false returns null", () => {
    const df = $df.dataFrame({ a: [false] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [null]);
});

/** 11. Non-array object: plain object returns null */
test("11. Non-array object: plain object returns null", () => {
    const df = $df.dataFrame({ a: [{ x: 1 }] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [null]);
});

/** 12. Non-array object: array-like object with length property returns null */
test("12. Non-array object: array-like object with length property returns null", () => {
    const df = $df.dataFrame({ a: [{ length: 3 }] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [null]);
});

/** 13. Non-array object: Set returns null */
test("13. Non-array object: Set returns null", () => {
    const df = $df.dataFrame({ a: [new Set([1, 2, 3])] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [null]);
});

/** 14. Non-array object: Map returns null */
test("14. Non-array object: Map returns null", () => {
    const df = $df.dataFrame({ a: [new Map([["a", 1]])] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [null]);
});

/** 15. Sparse array literal with hole */
test("15. Sparse array literal with hole", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparseWithHole = [1, , 3];
    const df = $df.dataFrame({ a: [sparseWithHole] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [3]);
});

/** 16. Sparse array created with new Array(3) */
test("16. Sparse array created with new Array(3)", () => {
    const sparseNew = new Array(3);
    const df = $df.dataFrame({ a: [sparseNew] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [3]);
});

/** 17. Frozen array */
test("17. Frozen array", () => {
    const frozen = Object.freeze([10, 20, 30, 40]);
    const df = $df.dataFrame({ a: [frozen] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [4]);
});

/** 18. Array containing null and undefined */
test("18. Array containing null and undefined", () => {
    const df = $df.dataFrame({ a: [[null, undefined]] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [2]);
});

/** 19. Array containing NaN, -0, Infinity, and -Infinity */
test("19. Array containing NaN, -0, Infinity, and -Infinity", () => {
    const df = $df.dataFrame({ a: [[NaN, -0, Infinity, -Infinity]] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [4]);
});

/** 20. Nested jagged 2D array returns outer length only */
test("20. Nested jagged 2D array returns outer length only", () => {
    const df = $df.dataFrame({ a: [[[1, 2], [3, 4, 5], []]] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [3]);
});

/** 21. Nested array containing a single empty array */
test("21. Nested array containing a single empty array", () => {
    const df = $df.dataFrame({ a: [[[]]] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [1]);
});

/** 22. Mixed-shape column (arrays, scalars, nulls, objects) */
test("22. Mixed-shape column (arrays, scalars, nulls, objects)", () => {
    const df = $df.dataFrame({
        a: [[1, 2], "abc", null, [], 42, { length: 5 }, [true]]
}, { a: ObjectType });
const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
assertDeepEqual(Array.from(res as any), [2, null, null, 0, null, null, 1]);
});

/** 23. TypedArray: Uint8Array */
test("23. TypedArray: Uint8Array", () => {
    const df = $df.dataFrame({ a: [new Uint8Array([1, 2, 3])] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [3]);
});

/** 24. TypedArray: Int32Array */
test("24. TypedArray: Int32Array", () => {
    const df = $df.dataFrame({ a: [new Int32Array([4, 5])] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [2]);
});

/** 25. TypedArray: Float64Array */
test("25. TypedArray: Float64Array", () => {
    const df = $df.dataFrame({ a: [new Float64Array([1.5, 2.5, 3.5, 4.5])] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [4]);
});

/** 26. TypedArray: BigInt64Array */
test("26. TypedArray: BigInt64Array", () => {
    const df = $df.dataFrame({ a: [new BigInt64Array([1n, 2n])] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [2]);
});

/** 27. TypedArray: BigUint64Array */
test("27. TypedArray: BigUint64Array", () => {
    const df = $df.dataFrame({ a: [new BigUint64Array([3n, 4n, 5n])] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [3]);
});

/** 28. TypedArray: non-zero byteOffset subarray */
test("28. TypedArray: non-zero byteOffset subarray", () => {
    const base = new Int32Array([10, 20, 30, 40, 50]);
    const sub = base.subarray(2, 5);
    const df = $df.dataFrame({ a: [sub] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [3]);
});

/** 29. TypedArray: empty Uint8Array */
test("29. TypedArray: empty Uint8Array", () => {
    const df = $df.dataFrame({ a: [new Uint8Array(0)] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [0]);
});

/** 30. Empty 0-row DataFrame */
test("30. Empty 0-row DataFrame", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), []);
});

/** 31. All-null column */
test("31. All-null column", () => {
    const df = $df.dataFrame({ allNull: [null, null, null] });
    const res = df.select($df.col("allNull").arr.len().alias("n")).toDict()["n"];
    assertDeepEqual(Array.from(res as any), [null, null, null]);
});

/** 32. All-empty arrays column */
test("32. All-empty arrays column", () => {
    const df = $df.dataFrame({ allEmpty: [[], [], []] });
    const res = df.select($df.col("allEmpty").arr.len().alias("e")).toDict()["e"];
    assertDeepEqual(Array.from(res as any), [0, 0, 0]);
});

/** 33. df.slice() preserves arr.len() semantics */
test("33. df.slice() preserves arr.len() semantics", () => {
    const df = $df.dataFrame({ a: [[1], [1, 2], [1, 2, 3], [1, 2, 3, 4]] });
    const res = df.slice(1, 3).select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [2, 3]);
});

/** 34. Default column name without alias */
test("34. Default column name without alias", () => {
    const df = $df.dataFrame({ a: [[1, 2], []] });
    const res = df.select($df.col("a").arr.len());
    assertDeepEqual(res.columns, ["a"]);
    assertDeepEqual(Array.from(res.toDict()["a"] as any), [2, 0]);
});

/** 35. Chaining with arithmetic .add() */
test("35. Chaining with arithmetic .add()", () => {
    const df = $df.dataFrame({ a: [[1], [1, 2, 3], [], null, [1, 2]] });
    const added = df.select($df.col("a").arr.len().add(1).alias("l")).toDict()["l"];
    assertDeepEqual(added, [2, 4, 1, null, 3]);
});

/** 36. Chaining with df.filter() */
test("36. Chaining with df.filter()", () => {
    const df = $df.dataFrame({ a: [[1], [1, 2, 3], [], null, [1, 2]] });
    const filtered = df.filter($df.col("a").arr.len().gt(1)).toDict()["a"];
    assertDeepEqual(filtered, [[1, 2, 3], [1, 2]]);
});

/** 37. Inside .arr.eval() on nested arrays */
test("37. Inside .arr.eval() on nested arrays", () => {
    const df = $df.dataFrame({
        a: [
            [[1, 2], [3, 4, 5]],
            [[]],
            []
        ]
    });
    const res = df.select($df.col("a").arr.eval($df.element().arr.len()).alias("lens")).toDict()["lens"];
    assertDeepEqual(Array.from(res as any), [[2, 3], [0], []]);
});

/** 38. arr.len() inside withColumns() */
test("38. arr.len() inside withColumns()", () => {
    const df = $df.dataFrame({
        g: ["x", "x", "y"],
        a: [[1, 2], [3, 4, 5], [6]]
    });
    const withCol = df.withColumns($df.col("a").arr.len().alias("l"));
    assertDeepEqual(Array.from(withCol.toDict()["l"] as any), [2, 3, 1]);
});

/** 39. arr.len() inside groupBy().agg() */
test("39. arr.len() inside groupBy().agg()", () => {
    const df = $df.dataFrame({
        g: ["x", "x", "y"],
        a: [[1, 2], [3, 4, 5], [6]]
    });
    const grouped = df
        .groupBy("g")
        .agg($df.col("a").arr.len().sum().alias("total_len"))
        .sort({ by: "g" });
    assertDeepEqual(Array.from(grouped.toDict()["total_len"] as any), [5, 1]);
});

/** 40. arr.len() inside window .over() */
test("40. arr.len() inside window .over()", () => {
    const df = $df.dataFrame({
        g: ["x", "x", "y"],
        a: [[1, 2], [3, 4, 5], [6]]
    });
    const windowed = df.withColumns(
        $df.col("a").arr.len().sum().over("g").alias("group_len")
    );
    assertDeepEqual(Array.from(windowed.toDict()["group_len"] as any), [5, 5, 1]);
});

/** 41. Large array (100k+ elements) */
test("41. Large array (100k+ elements)", () => {
    const big = new Array(100_005).fill(0);
    const df = $df.dataFrame({ a: [big] });
    const res = df.select($df.col("a").arr.len().alias("l")).toDict()["l"];
    assertDeepEqual(Array.from(res as any), [100_005]);
});

/** 42. DataView and ArrayBuffer return null */
test("42. DataView and ArrayBuffer return null", () => {
    const buf = new ArrayBuffer(8);
    const view = new DataView(buf);
    const df = $df.dataFrame({ ab: [buf], dv: [view] });
    const res = df.select(
        $df.col("ab").arr.len().alias("ab"),
        $df.col("dv").arr.len().alias("dv")
    ).toDicts() as any[];
    assertDeepEqual(res[0], { ab: null, dv: null });
});

/** 43. Additional TypedArrays: Float32Array, Int8Array, Uint8ClampedArray, Int16Array, Uint16Array, Uint32Array */
test("43. Additional TypedArrays: Float32Array, Int8Array, Uint8ClampedArray, Int16Array, Uint16Array, Uint32Array", () => {
    const df = $df.dataFrame({
        f32: [new Float32Array([1, 2])],
        i8: [new Int8Array([1, 2, 3])],
        u8c: [new Uint8ClampedArray([1])],
        i16: [new Int16Array([1, 2, 3, 4])],
        u16: [new Uint16Array([])],
        u32: [new Uint32Array([1, 2, 3, 4, 5])]
    });
    const res = df.select(
        $df.col("f32").arr.len().alias("f32"),
        $df.col("i8").arr.len().alias("i8"),
        $df.col("u8c").arr.len().alias("u8c"),
        $df.col("i16").arr.len().alias("i16"),
        $df.col("u16").arr.len().alias("u16"),
        $df.col("u32").arr.len().alias("u32")
    ).toDicts() as any[];
    assertDeepEqual(res[0], { f32: 2, i8: 3, u8c: 1, i16: 4, u16: 0, u32: 5 });
});

/** 44. Date, RegExp, and BigInt non-array scalars return null */
test("44. Date, RegExp, and BigInt non-array scalars return null", () => {
    const df = $df.dataFrame({ d: [new Date(0)], r: [/abc/], b: [42n] });
    const res = df.select(
        $df.col("d").arr.len().alias("d"),
        $df.col("r").arr.len().alias("r"),
        $df.col("b").arr.len().alias("b")
    ).toDicts() as any[];
    assertDeepEqual(res[0], { d: null, r: null, b: null });
});
