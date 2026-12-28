import { $df, Object as ObjectType } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/arrayExpr/sort.test.ts...");

/** 1. Default options sort ascending with nulls last */
test("1. Default options sort ascending with nulls last", () => {
    const df = $df.dataFrame({ a: [[3, null, 1, 4, 1, 5]] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [[1, 1, 3, 4, 5, null]], "Default ascending nullsLast");
});

/** 2. Explicit descending: false sorts ascending */
test("2. Explicit descending: false sorts ascending", () => {
    const df = $df.dataFrame({ a: [[3, 1, 4, 2]] });
    const res = df.select($df.col("a").arr.sort({ descending: false }).alias("s")).toDict().s;
    assertDeepEqual(res, [[1, 2, 3, 4]], "Explicit descending: false");
});

/** 3. Explicit descending: true sorts descending with nulls last */
test("3. Explicit descending: true sorts descending with nulls last", () => {
    const df = $df.dataFrame({ a: [[3, null, 1, 4, 1, 5]] });
    const res = df.select($df.col("a").arr.sort({ descending: true }).alias("s")).toDict().s;
    assertDeepEqual(res, [[5, 4, 3, 1, 1, null]], "Descending nullsLast");
});

/** 4. nullsLast: false places nulls first (ascending) */
test("4. nullsLast: false places nulls first (ascending)", () => {
    const df = $df.dataFrame({ a: [[3, null, 1, 4, 1, 5]] });
    const res = df.select($df.col("a").arr.sort({ descending: false, nullsLast: false }).alias("s")).toDict().s;
    assertDeepEqual(res, [[null, 1, 1, 3, 4, 5]], "Ascending nullsFirst");
});

/** 5. nullsLast: false places nulls first (descending) */
test("5. nullsLast: false places nulls first (descending)", () => {
    const df = $df.dataFrame({ a: [[3, null, 1, 4, 1, 5]] });
    const res = df.select($df.col("a").arr.sort({ descending: true, nullsLast: false }).alias("s")).toDict().s;
    assertDeepEqual(res, [[null, 5, 4, 3, 1, 1]], "Descending nullsFirst");
});

/** 6. Empty array returns empty array */
test("6. Empty array returns empty array", () => {
    const df = $df.dataFrame({ a: [[]] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [[]], "Empty array");
});

/** 7. Single element array returns single element */
test("7. Single element array returns single element", () => {
    const df = $df.dataFrame({ a: [[42]] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [[42]], "Single element");
});

/** 8. Already sorted array */
test("8. Already sorted array", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4, 5]] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [[1, 2, 3, 4, 5]], "Already sorted");
});

/** 9. Reverse sorted array */
test("9. Reverse sorted array", () => {
    const df = $df.dataFrame({ a: [[5, 4, 3, 2, 1]] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [[1, 2, 3, 4, 5]], "Reverse sorted");
});

/** 10. Duplicates preserved */
test("10. Duplicates preserved", () => {
    const df = $df.dataFrame({ a: [[2, 3, 2, 1, 3, 1, 2]] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [[1, 1, 2, 2, 2, 3, 3]], "Duplicates preserved");
});

/** 11. Stability check with objects sharing equal sort key */
test("11. Stability check with objects sharing equal sort key", () => {
    const items = [
        { k: 2, id: "a" },
        { k: 1, id: "b" },
        { k: 2, id: "c" },
        { k: 1, id: "d" },
        { k: 2, id: "e" }
    ];
    const df = $df.dataFrame({ a: [items] });
    const res = df.select(
        $df.col("a").arr.sort({
            customComp: (x: unknown, y: unknown) => (x as { k: number }).k - (y as { k: number }).k
        }).alias("s")
    ).toDict().s as Array<Array<{ k: number; id: string }>>;
    assertDeepEqual(
        res[0].map((item: { k: number; id: string }) => item.id),
        ["b", "d", "a", "c", "e"],
        "Stable sort preserves original order for equal keys"
    );
});

/** 12. All-null inner array */
test("12. All-null inner array", () => {
    const df = $df.dataFrame({ a: [[null, null, null]] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [[null, null, null]], "All-null inner array");
});

/** 13. All-undefined inner array */
test("13. All-undefined inner array", () => {
    const df = $df.dataFrame({ a: [[undefined, undefined, undefined]] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [[undefined, undefined, undefined]], "All-undefined inner array");
});

/** 14. Mixed null and undefined inner values */
test("14. Mixed null and undefined inner values", () => {
    const df = $df.dataFrame({ a: [[3, undefined, 1, null, 2]] });
    const resAsc = df.select($df.col("a").arr.sort({ nullsLast: true }).alias("s")).toDict().s as unknown[][];
    assertEqual(resAsc[0][0], 1, "First non-null");
    assertEqual(resAsc[0][1], 2, "Second non-null");
    assertEqual(resAsc[0][2], 3, "Third non-null");
    assert(resAsc[0][3] === null, "Null at index 3");
    assert(resAsc[0][4] === null, "Null at index 4");
});

/** 15. Null row propagates null */
test("15. Null row propagates null", () => {
    const df = $df.dataFrame({ a: [[3, 1, 2], null, [5, 4]] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [[1, 2, 3], null, [4, 5]], "Null row");
});

/** 16. Undefined row propagates null */
test("16. Undefined row propagates null", () => {
    const df = $df.dataFrame({ a: [[3, 1, 2], undefined, [5, 4]] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [[1, 2, 3], null, [4, 5]], "Undefined row");
});

/** 17. Non-array scalar values return null */
test("17. Non-array scalar values return null", () => {
    const df = $df.dataFrame({ a: [[3, 1, 2], 42, "hello", true, { x: 1 }] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [[1, 2, 3], null, null, null, null], "Non-array scalars");
});

/** 18. Array-like plain object returns null */
test("18. Array-like plain object returns null", () => {
    const df = $df.dataFrame({ a: [{ 0: 3, 1: 1, length: 2 }] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [null], "Array-like plain object");
});

/** 19. Sparse array holes are preserved as undefined and sorted as nullish */
test("19. Sparse array holes are preserved as undefined and sorted as nullish", () => {
    const sparse = [3, , 1, , 2];
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select($df.col("a").arr.sort({ nullsLast: true }).alias("s")).toDict().s as unknown[][];
    assertEqual(res[0][0], 1, "Sparse first");
    assertEqual(res[0][1], 2, "Sparse second");
    assertEqual(res[0][2], 3, "Sparse third");
    assert(3 in res[0] && res[0][3] === null, "Sparse hole at index 3 materialized as null");
    assert(4 in res[0] && res[0][4] === null, "Sparse hole at index 4 materialized as null");
});

/** 20. Frozen array does not throw and original input is immutable */
test("20. Frozen array does not throw and original input is immutable", () => {
    const frozen = Object.freeze([3, 1, 2]);
    const df = $df.dataFrame({ a: [frozen] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [[1, 2, 3]], "Frozen array sorted");
    assertDeepEqual([...frozen], [3, 1, 2], "Frozen input unchanged");
});

/** 21. Negative numbers */
test("21. Negative numbers", () => {
    const df = $df.dataFrame({ a: [[-1, -10, 0, 5, -3]] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [[-10, -3, -1, 0, 5]], "Negative numbers");
});

/** 22. Floating point numbers */
test("22. Floating point numbers", () => {
    const df = $df.dataFrame({ a: [[1.5, -0.5, 2.25, 0.1, 1.05]] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [[-0.5, 0.1, 1.05, 1.5, 2.25]], "Floating point numbers");
});

/** 23. 0 and -0 compare equal and preserve relative order */
test("23. 0 and -0 compare equal and preserve relative order", () => {
    const df = $df.dataFrame({ a: [[1, -0, 0, -1]] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s as number[][];
    assertEqual(res[0][0], -1, "First is -1");
    assert(Object.is(res[0][1], -0), "Preserves -0 before 0");
    assert(Object.is(res[0][2], 0), "Preserves 0 after -0");
    assertEqual(res[0][3], 1, "Last is 1");
});

/** 24. Multiple NaNs and mixed NaN with numbers (nullsLast: true) */
test("24. Multiple NaNs and mixed NaN with numbers (nullsLast: true)", () => {
    const df = $df.dataFrame({ a: [[NaN, 3, NaN, 1, 2]] });
    const res = df.select($df.col("a").arr.sort({ nullsLast: true }).alias("s")).toDict().s as number[][];
    assertEqual(res[0][0], 1, "First number");
    assertEqual(res[0][1], 2, "Second number");
    assertEqual(res[0][2], 3, "Third number");
    assert(Number.isNaN(res[0][3]) && Number.isNaN(res[0][4]), "NaNs placed last");
});

/** 25. NaN with nullsLast: false */
test("25. NaN with nullsLast: false", () => {
    const df = $df.dataFrame({ a: [[3, NaN, 1, 2]] });
    const res = df.select($df.col("a").arr.sort({ nullsLast: false }).alias("s")).toDict().s as number[][];
    assert(Number.isNaN(res[0][0]), "NaN placed first");
    assertDeepEqual(res[0].slice(1), [1, 2, 3], "Remaining numbers sorted");
});

/** 26. All-NaN array */
test("26. All-NaN array", () => {
    const df = $df.dataFrame({ a: [[NaN, NaN, NaN]] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s as number[][];
    assertEqual(res[0].length, 3, "Length preserved");
    assert(res[0].every((v: number) => Number.isNaN(v)), "All elements are NaN");
});

/** 27. Infinity and -Infinity */
test("27. Infinity and -Infinity", () => {
    const df = $df.dataFrame({ a: [[Infinity, 0, -Infinity, 100, -100]] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [[-Infinity, -100, 0, 100, Infinity]], "Infinity and -Infinity");
});

/** 28. ASCII strings sorted via localeCompare */
test("28. ASCII strings sorted via localeCompare", () => {
    const df = $df.dataFrame({ a: [["banana", "apple", "cherry"]] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [["apple", "banana", "cherry"]], "ASCII strings");
});

/** 29. Strings case sensitivity via localeCompare */
test("29. Strings case sensitivity via localeCompare", () => {
    const df = $df.dataFrame({ a: [["b", "A", "a", "B"]] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s as string[][];
    const expected = ["b", "A", "a", "B"].sort((x, y) => x.localeCompare(y));
    assertDeepEqual(res, [expected], "Case sensitivity matches localeCompare");
});

/** 30. Empty string sorts before non-empty strings */
test("30. Empty string sorts before non-empty strings", () => {
    const df = $df.dataFrame({ a: [["b", "", "a"]] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [["", "a", "b"]], "Empty string first");
});

/** 31. Unicode and emoji strings */
test("31. Unicode and emoji strings", () => {
    const input = ["🚀", "alpha", "café", "🔥"];
    const df = $df.dataFrame({ a: [input] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    const expected = [...input].sort((x, y) => x.localeCompare(y));
    assertDeepEqual(res, [expected], "Unicode and emoji strings");
});

/** 32. Booleans */
test("32. Booleans", () => {
    const df = $df.dataFrame({ a: [[true, false, true, false]] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [[false, false, true, true]], "Booleans ascending");
});

/** 33. BigInt values beyond MAX_SAFE_INTEGER */
test("33. BigInt values beyond MAX_SAFE_INTEGER", () => {
    const big1 = 9007199254740993n;
    const big2 = 9007199254740995n;
    const big3 = 9007199254740991n;
    const df = $df.dataFrame({ a: [[big2, big3, big1]] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [[big3, big1, big2]], "BigInt values beyond MAX_SAFE_INTEGER");
});

/** 34. BigInt64Array and BigUint64Array */
test("34. BigInt64Array and BigUint64Array", () => {
    const b1 = new BigInt64Array([9007199254740993n, -10n, 0n]);
    const b2 = new BigUint64Array([9007199254740995n, 1n, 9007199254740992n]);
    const df = $df.dataFrame({ a: [b1, b2] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(
        res,
        [[-10n, 0n, 9007199254740993n], [1n, 9007199254740992n, 9007199254740995n]],
        "BigInt64Array and BigUint64Array"
    );
});

/** 35. Int32Array and Float64Array ascending and descending */
test("35. Int32Array and Float64Array ascending and descending", () => {
    const df = $df.dataFrame({
        a: [new Int32Array([3, -1, 2]), new Float64Array([2.5, NaN, -1.5])]
    });
    const resAsc = df.select($df.col("a").arr.sort().alias("s")).toDict().s as number[][];
    assertDeepEqual(resAsc[0], [-1, 2, 3], "Int32Array asc");
    assertEqual(resAsc[1][0], -1.5, "Float64Array asc 0");
    assertEqual(resAsc[1][1], 2.5, "Float64Array asc 1");
    assert(Number.isNaN(resAsc[1][2]), "Float64Array asc NaN last");

    const resDesc = df.select($df.col("a").arr.sort({ descending: true }).alias("s")).toDict().s as number[][];
    assertDeepEqual(resDesc[0], [3, 2, -1], "Int32Array desc");
    assertEqual(resDesc[1][0], 2.5, "Float64Array desc 0");
    assertEqual(resDesc[1][1], -1.5, "Float64Array desc 1");
    assert(Number.isNaN(resDesc[1][2]), "Float64Array desc NaN last");
});

/** 36. TypedArray subarray with non-zero byteOffset and buffer immutability */
test("36. TypedArray subarray with non-zero byteOffset and buffer immutability", () => {
    const base = new Int32Array([99, 30, 10, 20, 88]);
    const sub = base.subarray(1, 4);
    const df = $df.dataFrame({ a: [sub] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [[10, 20, 30]], "Subarray sorted");
    assertDeepEqual([...base], [99, 30, 10, 20, 88], "Underlying buffer unchanged");
});

/** 37. Empty TypedArray */
test("37. Empty TypedArray", () => {
    const df = $df.dataFrame({ a: [new Int32Array(0)] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [[]], "Empty TypedArray");
});

/** 38. Date objects including invalid Date(NaN) */
test("38. Date objects including invalid Date(NaN)", () => {
    const d1 = new Date("2020-01-01T00:00:00Z");
    const d2 = new Date("2022-06-15T00:00:00Z");
    const d3 = new Date("2021-03-10T00:00:00Z");
    const dInvalid = new Date(NaN);
    const df = $df.dataFrame({ a: [[d2, dInvalid, d1, d3]] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s as Date[][];
    assertEqual(res[0][0].getTime(), d1.getTime(), "Earliest date first");
    assertEqual(res[0][1].getTime(), d3.getTime(), "Middle date second");
    assertEqual(res[0][2].getTime(), d2.getTime(), "Latest date third");
    assert(Number.isNaN(res[0][3].getTime()), "Invalid Date placed last");
});

/** 39. Custom comparator (customComp) with descending */
test("39. Custom comparator (customComp) with descending", () => {
    const df = $df.dataFrame({ a: [["ccc", "a", "bb"]] });
    const byLen = (x: unknown, y: unknown) => (x as string).length - (y as string).length;
    const resAsc = df.select($df.col("a").arr.sort({ customComp: byLen }).alias("s")).toDict().s;
    const resDesc = df.select($df.col("a").arr.sort({ customComp: byLen, descending: true }).alias("s")).toDict().s;
    assertDeepEqual(resAsc, [["a", "bb", "ccc"]], "customComp asc");
    assertDeepEqual(resDesc, [["ccc", "bb", "a"]], "customComp desc");
});

/** 40. 0-row DataFrame */
test("40. 0-row DataFrame", () => {
    const df = $df.dataFrame({ a: [] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [], "0-row DataFrame");
});

/** 41. All-null and all-empty columns */
test("41. All-null and all-empty columns", () => {
    const df = $df.dataFrame({ nulls: [null, null], empties: [[], []] });
    const res = df.select(
        $df.col("nulls").arr.sort().alias("n"),
        $df.col("empties").arr.sort().alias("e")
    ).toDict();
    assertDeepEqual(res.n, [null, null], "All-null column");
    assertDeepEqual(res.e, [[], []], "All-empty column");
});

/** 42. Sliced DataFrame df.slice(1, 3) */
test("42. Sliced DataFrame df.slice(1, 3)", () => {
    const df = $df.dataFrame({ a: [[3, 1], [6, 4], [9, 7], [2, 0]] });
    const res = df.slice(1, 3).select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [[4, 6], [7, 9]], "df.slice(1, 3)");
});

/** 43. Default column name without alias */
test("43. Default column name without alias", () => {
    const df = $df.dataFrame({ a: [[3, 1, 2]] });
    const res = df.select($df.col("a").arr.sort()).toDict();
    assertDeepEqual(res.a, [[1, 2, 3]], "Default column name");
});

/** 44. withColumns preserves other columns */
test("44. withColumns preserves other columns", () => {
    const df = $df.dataFrame({ id: [1, 2], a: [[3, 1], [4, 2]] });
    const res = df.withColumns($df.col("a").arr.sort().alias("sorted")).toDict();
    assertDeepEqual(res.id, [1, 2], "id preserved");
    assertDeepEqual(res.sorted, [[1, 3], [2, 4]], "sorted added");
});

/** 45. filter predicate using arr.sort() */
test("45. filter predicate using arr.sort()", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], a: [[3, 1, 2], [5, 4, 6], [1, 9, 2]] });
    const res = df.filter($df.col("a").arr.sort().arr.first().eq(1)).toDict().id;
    assertDeepEqual(res, [1, 3], "filter predicate with arr.sort().arr.first()");
});

/** 46. groupBy with arr.sort() and .sort({ by: "g" }) */
test("46. groupBy with arr.sort() and .sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b"], a: [[3, 1], [5, 2], [4, 0]] });
    const res = df.groupBy("g").agg(
        $df.col("a").arr.sort().first().alias("first_sorted")
    ).sort({ by: "g" }).toDict();
    assertDeepEqual(res.g, ["a", "b"], "groupBy keys sorted");
    assertDeepEqual(res.first_sorted, [[2, 5], [1, 3]], "groupBy first sorted array");
});

/** 47. Window .over() with arr.sort() */
test("47. Window .over() with arr.sort()", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], a: [[3, 1], [5, 2], [4, 0]] });
    const res = df.withColumns($df.col("a").arr.sort().over("g").alias("s")).toDict().s;
    assertDeepEqual(res, [[1, 3], [2, 5], [0, 4]], "Window over()");
});

/** 48. Chaining arr.sort() with arr.reverse() and arr.join() */
test("48. Chaining arr.sort() with arr.reverse() and arr.join()", () => {
    const df = $df.dataFrame({ a: [[3, 1, 2]] });
    const res = df.select($df.col("a").arr.sort().arr.reverse().arr.join("-").alias("s")).toDict().s;
    assertDeepEqual(res, ["3-2-1"], "Chained sort -> reverse -> join");
});

/** 49. Large array (100k elements) sorts correctly */
test("49. Large array (100k elements) sorts correctly", () => {
    const size = 100_000;
    const big = new Array<number>(size);
    for (let i = 0; i < size; i++) {
        big[i] = size - i;
    }
    const df = $df.dataFrame({ a: [big] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s as number[][];
    assertEqual(res[0].length, size, "Large array length");
    for (let i = 0; i < size; i++) {
        if (res[0][i] !== i + 1) {
            throw new Error(`Large array mismatch at index ${i}: expected ${i + 1}, got ${res[0][i]}`);
        }
    }
});

/** 50. customComp with null / undefined and nullsLast: true */
test("50. customComp with null / undefined and nullsLast: true", () => {
    const df = $df.dataFrame({ a: [[3, null, 1, undefined, 2]] });
    const numComp = (x: unknown, y: unknown) => (x as number) - (y as number);
    const res = df.select($df.col("a").arr.sort({ customComp: numComp, nullsLast: true }).alias("s")).toDict().s as unknown[][];
    assertDeepEqual(res, [[null, null, 1, 2, 3]], "customComp receives normalized nulls directly (null - n < 0)");
});

/** 51. customComp with null / undefined and nullsLast: false */
test("51. customComp with null / undefined and nullsLast: false", () => {
    const df = $df.dataFrame({ a: [[3, null, 1, undefined, 2]] });
    const numComp = (x: unknown, y: unknown) => (x as number) - (y as number);
    const res = df.select($df.col("a").arr.sort({ customComp: numComp, nullsLast: false }).alias("s")).toDict().s as unknown[][];
    assertDeepEqual(res, [[null, null, 1, 2, 3]], "customComp receives normalized nulls directly with nullsLast: false");
});

/** 52. Heterogeneous array [1, "2", true, { a: 1 }] */
test("52. Heterogeneous array [1, \"2\", true, { a: 1 }]", () => {
    const df = $df.dataFrame({ a: [[1, "2", true, { a: 1 }]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s as unknown[][];
    assertEqual(res[0].length, 4, "Heterogeneous array length preserved");
});

/** 53. Plain mutable array immutability */
test("53. Plain mutable array immutability", () => {
    const mutable = [3, 1, 2];
    const df = $df.dataFrame({ a: [mutable] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [[1, 2, 3]], "Mutable array sorted");
    assertDeepEqual(mutable, [3, 1, 2], "Original mutable array not mutated");
});

/** 54. NaN with descending: true and nullsLast: false */
test("54. NaN with descending: true and nullsLast: false", () => {
    const df = $df.dataFrame({ a: [[3, NaN, 1, 2]] });
    const res = df.select($df.col("a").arr.sort({ descending: true, nullsLast: false }).alias("s")).toDict().s as number[][];
    assert(Number.isNaN(res[0][0]), "NaN placed first when descending and nullsLast: false");
    assertDeepEqual(res[0].slice(1), [3, 2, 1], "Remaining numbers sorted descending");
});

/** 55. Invalid Date(NaN) with descending: true and nullsLast: false */
test("55. Invalid Date(NaN) with descending: true and nullsLast: false", () => {
    const d1 = new Date("2020-01-01T00:00:00Z");
    const d2 = new Date("2022-06-15T00:00:00Z");
    const d3 = new Date("2021-03-10T00:00:00Z");
    const dInvalid = new Date(NaN);
    const df = $df.dataFrame({ a: [[d2, dInvalid, d1, d3]] });
    const res = df.select($df.col("a").arr.sort({ descending: true, nullsLast: false }).alias("s")).toDict().s as Date[][];
    assertEqual(res[0][0].getTime(), d2.getTime(), "Latest date first");
    assertEqual(res[0][1].getTime(), d3.getTime(), "Middle date second");
    assertEqual(res[0][2].getTime(), d1.getTime(), "Earliest date third");
    assert(Number.isNaN(res[0][3].getTime()), "Invalid Date placed last when descending and nullsLast: false");
});

/** 56. Mixed null, undefined, and NaN in the same array (nullsLast: true and false) */
test("56. Mixed null, undefined, and NaN in the same array (nullsLast: true and false)", () => {
    const df = $df.dataFrame({ a: [[3, null, NaN, 1, undefined, 2]] });
    const resLast = df.select($df.col("a").arr.sort({ nullsLast: true }).alias("s")).toDict().s as unknown[][];
    assertDeepEqual(resLast[0].slice(0, 3), [1, 2, 3], "Non-null numbers sorted ascending with nullsLast: true");
    assertEqual(resLast[0].length, 6, "All elements preserved with nullsLast: true");

    const resFirst = df.select($df.col("a").arr.sort({ nullsLast: false }).alias("s")).toDict().s as unknown[][];
    assertDeepEqual(resFirst[0].slice(3), [1, 2, 3], "Non-null numbers sorted ascending with nullsLast: false");
    assertEqual(resFirst[0].length, 6, "All elements preserved with nullsLast: false");
});

/** 57. customComp stability with descending: true */
test("57. customComp stability with descending: true", () => {
    const df = $df.dataFrame(
        { a: [[{ k: 1, id: "a" }, { k: 2, id: "b" }, { k: 1, id: "c" }, { k: 2, id: "d" }]] },
        { a: ObjectType }
    );
    const res = df.select(
        $df.col("a").arr.sort({
            descending: true,
            customComp: (x: any, y: any) => x.k - y.k,
        }).alias("s")
    ).toDict().s as { k: number; id: string }[][];
    assertDeepEqual(
        res[0].map((v) => v.id),
        ["b", "d", "a", "c"],
        "customComp descending preserves relative order of ties"
    );
});

/** 58. customComp returning fractional values (-0.1 / 0.1) */
test("58. customComp returning fractional values (-0.1 / 0.1)", () => {
    const df = $df.dataFrame({ a: [[3, 1, 2]] });
    const res = df.select(
        $df.col("a").arr.sort({
            customComp: (x: number, y: number) => (x < y ? -0.1 : x > y ? 0.1 : 0),
        }).alias("s")
    ).toDict().s;
    assertDeepEqual(res, [[1, 2, 3]], "customComp returning fractional values sorts properly");
});

/** 59. Shared array reference across multiple rows (unchanged) */
test("59. Shared array reference across multiple rows (unchanged)", () => {
    const shared = [3, 1, 2];
    const df = $df.dataFrame({ a: [shared, shared] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [[1, 2, 3], [1, 2, 3]], "Shared array sorted in both rows");
    assertDeepEqual(shared, [3, 1, 2], "Shared array reference remains unchanged");
});

/** 60. Object references preserved by identity */
test("60. Object references preserved by identity", () => {
    const o1 = { id: 1 };
    const o2 = { id: 2 };
    const o3 = { id: 3 };
    const df = $df.dataFrame({ a: [[o3, o1, o2]] }, { a: ObjectType });
    const res = df.select(
        $df.col("a").arr.sort({
            customComp: (x: any, y: any) => x.id - y.id,
        }).alias("s")
    ).toDict().s as object[][];
    assert(res[0][0] === o1 && res[0][1] === o2 && res[0][2] === o3, "Object references preserved by identity (===)");
});

/** 61. Extreme numbers */
test("61. Extreme numbers", () => {
    const vals = [
        Number.MAX_VALUE,
        -Number.MAX_VALUE,
        Number.MIN_VALUE,
        -Number.MIN_VALUE,
        Number.MAX_SAFE_INTEGER,
        Number.MIN_SAFE_INTEGER,
    ];
    const df = $df.dataFrame({ a: [vals] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(
        res,
        [[
            -Number.MAX_VALUE,
            Number.MIN_SAFE_INTEGER,
            -Number.MIN_VALUE,
            Number.MIN_VALUE,
            Number.MAX_SAFE_INTEGER,
            Number.MAX_VALUE,
        ]],
        "Extreme numbers sorted in exact ascending order"
    );
});

/** 62. Negative and positive BigInts */
test("62. Negative and positive BigInts", () => {
    const vals = [0n, -9007199254740995n, 9007199254740995n, -1n, 1n];
    const df = $df.dataFrame({ a: [vals] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(
        res,
        [[-9007199254740995n, -1n, 0n, 1n, 9007199254740995n]],
        "Negative and positive BigInts sorted ascending"
    );
});

/** 63. Uint8Array and Float32Array */
test("63. Uint8Array and Float32Array", () => {
    const dfU8 = $df.dataFrame({ a: [new Uint8Array([255, 0, 128, 1])] }, { a: ObjectType });
    const resU8 = dfU8.select($df.col("a").arr.sort().alias("s")).toDict().s as number[][];
    assertDeepEqual(Array.from(resU8[0]), [0, 1, 128, 255], "Uint8Array sorted ascending");

    const dfF32 = $df.dataFrame({ a: [new Float32Array([Infinity, NaN, -Infinity, 0])] }, { a: ObjectType });
    const resF32 = dfF32.select($df.col("a").arr.sort().alias("s")).toDict().s as number[][];
    assertDeepEqual(Array.from(resF32[0]).slice(0, 3), [-Infinity, 0, Infinity], "Float32Array non-NaN values sorted");
    assert(Number.isNaN(resF32[0][3]), "Float32Array NaN placed last");
});

/** 64. Float64Array with nullsLast: false */
test("64. Float64Array with nullsLast: false", () => {
    const df = $df.dataFrame({ a: [new Float64Array([3.5, NaN, 1.5])] });
    const res = df.select($df.col("a").arr.sort({ nullsLast: false }).alias("s")).toDict().s as number[][];
    assert(Number.isNaN(res[0][0]), "Float64Array NaN placed first with nullsLast: false");
    assertDeepEqual(Array.from(res[0]).slice(1), [1.5, 3.5], "Float64Array remaining values sorted ascending");
});

/** 65. Numeric strings sorted lexicographically */
test("65. Numeric strings sorted lexicographically", () => {
    const df = $df.dataFrame({ a: [["10", "2", "1", "20"]] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [["1", "10", "2", "20"]], "Numeric strings sorted lexicographically");
});

/** 66. Strings with control characters and whitespace */
test("66. Strings with control characters and whitespace", () => {
    const df = $df.dataFrame({ a: [[" ", "\t", "\n", "\0", "a"]] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(res, [["\0", "\t", "\n", " ", "a"]], "Control chars and whitespace sorted by code unit");
});

/** 67. Empty options object {} and explicit undefined options */
test("67. Empty options object {} and explicit undefined options", () => {
    const df = $df.dataFrame({ a: [[3, null, 1, 2]] });
    const resEmpty = df.select($df.col("a").arr.sort({}).alias("s")).toDict().s;
    const resUndef = df.select($df.col("a").arr.sort({ descending: undefined, nullsLast: undefined }).alias("s")).toDict().s;
    assertDeepEqual(resEmpty, [[1, 2, 3, null]], "Empty options object uses defaults");
    assertDeepEqual(resUndef, [[1, 2, 3, null]], "Explicit undefined options use defaults");
});

/** 68. Idempotency: arr.sort().arr.sort() */
test("68. Idempotency: arr.sort().arr.sort()", () => {
    const df = $df.dataFrame({ a: [[4, null, 2, 3, 1]] });
    const once = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    const twice = df.select($df.col("a").arr.sort().arr.sort().alias("s")).toDict().s;
    assertDeepEqual(twice, once, "arr.sort().arr.sort() is idempotent");
});

/** 69. Ragged multi-row column mixing [], [42], [3, 1, 2], null, [5, null, 4] */
test("69. Ragged multi-row column mixing [], [42], [3, 1, 2], null, [5, null, 4]", () => {
    const df = $df.dataFrame({ a: [[], [42], [3, 1, 2], null, [5, null, 4]] });
    const res = df.select($df.col("a").arr.sort().alias("s")).toDict().s;
    assertDeepEqual(
        res,
        [[], [42], [1, 2, 3], null, [4, 5, null]],
        "Ragged multi-row column sorted row-by-row"
    );
});
