import { $df, Object as ObjectType } from "df-script";
import { assertDeepEqual, test } from "../../../testHelper";


test("Empty array returns null", () => {
    const df = $df.dataFrame({ a: [[]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [null]);
});

test("Single element array returns that element in an array", () => {
    const df = $df.dataFrame({ a: [[42]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [[42]]);
});

test("Clear mode with numbers", () => {
    const df = $df.dataFrame({ a: [[3, 1, 2, 2, 4, 2]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [[2]]);
});

test("All unique elements (tie-breaking returns all sorted)", () => {
    const df = $df.dataFrame({ a: [[3, 1, 2]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [[1, 2, 3]]);
});

test("Multimodal tie-breaking returns sorted tied modes", () => {
    const df = $df.dataFrame({ a: [[5, 2, 5, 1, 2, 3]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [[2, 5]]);
});

test("All identical elements", () => {
    const df = $df.dataFrame({ a: [[7, 7, 7, 7]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [[7]]);
});

test("All-null inner array returns null", () => {
    const df = $df.dataFrame({ a: [[null, null, null]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [null]);
});

test("All-undefined inner array returns null", () => {
    const df = $df.dataFrame({ a: [[undefined, undefined]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [null]);
});

test("Mixed null and undefined with values ignores nulls and undefined", () => {
    const df = $df.dataFrame({ a: [[null, 3, undefined, 3, null, 1, undefined]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [[3]]);
});

test("Null row returns null", () => {
    const df = $df.dataFrame({ a: [null, [1, 1, 2]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [null, [1]]);
});

test("Undefined row returns null", () => {
    const df = $df.dataFrame({ a: [undefined, [4, 4, 5]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [null, [4]]);
});

test("Non-array scalar (number) returns null", () => {
    const df = $df.dataFrame({ a: [42 as unknown as number[]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [null]);
});

test("Non-array scalar (string) returns null", () => {
    const df = $df.dataFrame({ a: ["abc" as unknown as string[]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [null]);
});

test("Sparse array holes are ignored", () => {
    const sparse: (number | undefined)[] = [];
    sparse[0] = 5;
    sparse[2] = 5;
    sparse[4] = 9;
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [[5]]);
});

test("Frozen array works without mutation", () => {
    const frozen = Object.freeze([2, 3, 2, 1]);
    const df = $df.dataFrame({ a: [frozen] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [[2]]);
});

test("Negative numbers", () => {
    const df = $df.dataFrame({ a: [[-3, -1, -3, -2, -1]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [[-3, -1]]);
});

test("Floating point numbers", () => {
    const df = $df.dataFrame({ a: [[1.5, 2.25, 1.5, 3.75]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [[1.5]]);
});

test("0 and -0 are grouped together by Map key equality", () => {
    const df = $df.dataFrame({ a: [[0, -0, 1]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [[0]]);
});

test("All NaN values return null", () => {
    const df = $df.dataFrame({ a: [[NaN, NaN, NaN]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [null]);
});

test("NaN mixed with numbers ignores NaN", () => {
    const df = $df.dataFrame({ a: [[NaN, NaN, 2, 2, 1, NaN]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [[2]]);
});

test("Infinity and -Infinity are treated as valid numeric values", () => {
    const df = $df.dataFrame({ a: [[Infinity, -Infinity, Infinity, 1]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [[Infinity]]);
});

test("Strings", () => {
    const df = $df.dataFrame({ a: [["banana", "apple", "banana", "cherry", "apple"]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [["apple", "banana"]]);
});

test("Booleans", () => {
    const df = $df.dataFrame({ a: [[true, false, true, true]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [[true]]);
});

test("BigInt array", () => {
    const df = $df.dataFrame({ a: [[3n, 1n, 3n, 2n]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    const row = res.m[0] as bigint[];
    if (row.length !== 1 || row[0] !== 3n) throw new Error(`Expected [[3n]], got ${row}`);
});

test("BigInt64Array", () => {
    const df = $df.dataFrame({ a: [new BigInt64Array([-5n, 2n, -5n, 3n])] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    const row = res.m[0] as bigint[];
    if (row.length !== 1 || row[0] !== -5n) throw new Error(`Expected [[-5n]], got ${row}`);
});

test("BigUint64Array", () => {
    const df = $df.dataFrame({ a: [new BigUint64Array([10n, 20n, 20n, 30n])] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    const row = res.m[0] as bigint[];
    if (row.length !== 1 || row[0] !== 20n) throw new Error(`Expected [[20n]], got ${row}`);
});

test("Int32Array", () => {
    const df = $df.dataFrame({ a: [new Int32Array([4, 2, 4, 1])] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [[4]]);
});

test("Float64Array", () => {
    const df = $df.dataFrame({ a: [new Float64Array([1.1, 2.2, 1.1, 3.3])] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [[1.1]]);
});

test("Non-zero byteOffset subarray", () => {
    const backing = new Int32Array([99, 99, 3, 7, 3, 8]);
    const sub = backing.subarray(2, 6);
    const df = $df.dataFrame({ a: [sub] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [[3]]);
});

test("Empty TypedArray returns null", () => {
    const df = $df.dataFrame({ a: [new Int32Array(0)] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [null]);
});

test("0-row DataFrame", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, []);
});

test("All-null column", () => {
    const df = $df.dataFrame({ a: [null, null, null] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [null, null, null]);
});

test("All-empty arrays column", () => {
    const df = $df.dataFrame({ a: [[], [], []] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [null, null, null]);
});

test("df.slice(start, end) where end is exclusive", () => {
    const df = $df.dataFrame({
        a: [[1, 1, 2], [2, 2, 3], [3, 3, 4], [4, 4, 5]]
    });
    const res = df.slice(1, 3).select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [[2], [3]]);
});

test("Default column name without alias", () => {
    const df = $df.dataFrame({ a: [[2, 2, 1]] });
    const res = df.select($df.col("a").arr.mode()).toDict();
    assertDeepEqual(res.a, [[2]]);
});

test("withColumns() preserves existing columns", () => {
    const df = $df.dataFrame({
        id: [1, 2],
        a: [[1, 2, 1], [3, 3, 4]]
    });
    const res = df.withColumns($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(Array.from(res.id as ArrayLike<number>), [1, 2]);
    assertDeepEqual(res.m, [[1], [3]]);
});

test("filter() integration", () => {
    const df = $df.dataFrame({
        id: [1, 2, 3],
        a: [[1, 1, 2], [], [5, 5, 6]]
    });
    const res = df.filter($df.col("a").arr.mode().isNull().not()).toDict();
    assertDeepEqual(Array.from(res.id as ArrayLike<number>), [1, 3]);
});

test("groupBy() aggregation with arr.mode()", () => {
    const df = $df.dataFrame({
        g: ["x", "x", "y"],
        a: [[1, 1, 2], [3, 3, 4], [9, 8, 9]]
    });
    const res = df.groupBy("g").agg($df.col("a").arr.mode().first().alias("m")).sort({ by: "g" }).toDict();
    assertDeepEqual(res.m, [[1], [9]]);
});

test("Window function .over()", () => {
    const df = $df.dataFrame({
        g: ["x", "x", "y"],
        a: [[1, 1, 2], [3, 3, 4], [7, 7, 8]]
    });
    const res = df.select($df.col("a").arr.mode().first().over("g").alias("m")).toDict();
    assertDeepEqual(res.m, [[1], [1], [7]]);
});

test("Chaining arr.mode() with arr.len()", () => {
    const df = $df.dataFrame({ a: [[1, 2, 1, 2, 3], [4, 4, 5]] });
    const res = df.select($df.col("a").arr.mode().arr.len().alias("nModes")).toDict();
    assertDeepEqual(Array.from(res.nModes as ArrayLike<number>), [2, 1]);
});

test("Large array (100,000+ elements)", () => {
    const size = 100_005;
    const big = new Array<number>(size);
    for (let i = 0; i < size; i++) {
        big[i] = i % 5 === 0 ? 42 : i % 7;
    }
    const df = $df.dataFrame({ a: [big] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [[42]]);
});

test("Date arrays with equal timestamps across distinct instances", () => {
    const df = $df.dataFrame({ a: [[new Date(0), new Date(1000), new Date(0)]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [[new Date(0)]]);
});

test("Mixed-type elements (1 vs \"1\" do not collide)", () => {
    const df = $df.dataFrame({ a: [[1, "1", 1, "1", 2]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    if (!Array.isArray(res.m[0]) || res.m[0].length !== 2) {
        throw new Error("Expected bimodal [1, '1'] without coercion");
    }
});

test("Duplicate vs distinct object references", () => {
    const shared = { x: 1 };
    const df = $df.dataFrame({ a: [[shared, { x: 1 }, shared]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [[{ x: 1 }]]);
});

test("Multimodal BigInt tie-breaking", () => {
    const df = $df.dataFrame({ a: [[10n, 2n, 10n, 2n]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    if (!Array.isArray(res.m[0]) || res.m[0].length !== 2 || res.m[0][0] !== 2n || res.m[0][1] !== 10n) {
        throw new Error(`Expected [2n, 10n], got ${String(res.m[0])}`);
    }
});

test("Multimodal BigUint64Array > Number.MAX_SAFE_INTEGER tie-breaking", () => {
    const hi = 18446744073709551615n;
    const lo = 18446744073709551614n;
    const df = $df.dataFrame({ a: [new BigUint64Array([hi, lo, hi, lo])] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    if (!Array.isArray(res.m[0]) || res.m[0].length !== 2 || res.m[0][0] !== lo || res.m[0][1] !== hi) {
        throw new Error(`Expected [${lo}, ${hi}], got ${String(res.m[0])}`);
    }
});

test("Multimodal Infinity / -Infinity tie-breaking", () => {
    const df = $df.dataFrame({ a: [[Infinity, -Infinity, Infinity, -Infinity]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    if (!Array.isArray(res.m[0]) || res.m[0][0] !== -Infinity || res.m[0][1] !== Infinity) {
        throw new Error(`Expected [-Infinity, Infinity], got ${String(res.m[0])}`);
    }
});

test("NaN inside Float64Array", () => {
    const df = $df.dataFrame({
        a: [new Float64Array([NaN, NaN, 2, 2, 1]), new Float64Array([NaN, NaN])]
    });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [[2], null]);
});

test("Multimodal Date tie-breaking", () => {
    const d1 = new Date(1000);
    const d2 = new Date(2000);
    const df = $df.dataFrame({ a: [[d2, d1, d2, d1]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    if (!Array.isArray(res.m[0]) || res.m[0].length !== 2 || res.m[0][0].getTime() !== 1000 || res.m[0][1].getTime() !== 2000) {
        throw new Error(`Expected chronological [1000, 2000] Date ties, got ${String(res.m[0])}`);
    }
});

test("Multimodal boolean tie-breaking", () => {
    const df = $df.dataFrame({ a: [[true, false, true, false]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [[false, true]]);
});

test("Invalid Date", () => {
    const df = $df.dataFrame({ a: [[new Date(NaN), new Date(0)], [new Date(NaN)]] });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    if (!Array.isArray(res.m[0]) || res.m[0].length < 1 || res.m[0][0].getTime() !== 0) {
        throw new Error(`Expected valid Date(0) in row 0, got ${String(res.m[0])}`);
    }
    if (res.m[1] !== null && !(Array.isArray(res.m[1]) && res.m[1].length === 1 && Number.isNaN(res.m[1][0]?.getTime?.()))) {
        throw new Error(`Unexpected result for all-invalid Date row: ${String(res.m[1])}`);
    }
});

test("All-hole sparse array and array-like plain object", () => {
    const df = $df.dataFrame({ a: [new Array(5), { length: 2, 0: 1, 1: 1 }] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.mode().alias("m")).toDict();
    assertDeepEqual(res.m, [null, null]);
});
