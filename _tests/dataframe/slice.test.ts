import { test } from "../testHelper";
import { DataFrame } from "df-script";

console.log("Running dataframe/slice.test.ts...");

const df = new DataFrame([
    { val: 1 },
    { val: 2 },
    { val: 3 },
    { val: 4 },
    { val: 5 }
]);

/** 1. Basic slice */
test("1. Basic slice", () => {
    const dfSlice = df.slice(1, 4);
    if (dfSlice.height !== 3) throw new Error("Slice height mismatch");
    const collectedSlice = dfSlice.toDicts();
    if (collectedSlice[0].val !== 2 || collectedSlice[2].val !== 4) {
        throw new Error("Slice values mismatch");
    }
});

/** 2. Omitted end & negative indices */
test("2. Omitted end & negative indices", () => {
    const tail = df.slice(-2).toDicts();
    if (tail.length !== 2 || tail[0].val !== 4 || tail[1].val !== 5) {
        throw new Error("slice(-2) tail failed");
    }

    const middle = df.slice(1, -1).toDicts();
    if (middle.length !== 3 || middle[0].val !== 2 || middle[2].val !== 4) {
        throw new Error("slice(1, -1) mixed positive/negative failed");
    }

    const clampedNeg = df.slice(-10, -2).toDicts();
    if (clampedNeg.length !== 3 || clampedNeg[0].val !== 1 || clampedNeg[2].val !== 3) {
        throw new Error("slice(-10, -2) negative start clamping failed");
    }
});

/** 3. Inverted, equal, and out-of-bounds empty ranges */
test("3. Inverted, equal, and out-of-bounds empty ranges", () => {
    if (df.slice(3, 1).height !== 0) throw new Error("slice(3, 1) should return 0 rows");
    if (df.slice(2, 2).height !== 0) throw new Error("slice(2, 2) should return 0 rows");
    if (df.slice(10, 20).height !== 0) throw new Error("slice(10, 20) should return 0 rows");
    if (df.slice(-10, -10).height !== 0) throw new Error("slice(-10, -10) should return 0 rows");
    if (df.slice(3, 1).columns.join(",") !== "val") throw new Error("Empty slice should preserve columns");
});

/** 4. Empty DataFrame (0 rows) */
test("4. Empty DataFrame (0 rows)", () => {
    const empty = new DataFrame({ val: [] as number[], name: [] as string[] });
    const s1 = empty.slice(0);
    const s2 = empty.slice(-1, 1);
    if (s1.height !== 0 || s2.height !== 0) throw new Error("Empty DataFrame slice should have 0 rows");
    if (s1.columns.join(",") !== "val,name") throw new Error("Empty DataFrame slice should preserve schema");
});

/** 5. Float, Infinity, -Infinity, and NaN indices */
test("5. Float, Infinity, -Infinity, and NaN indices", () => {
    const floatSlice = df.slice(1.7, 3.9).toDicts();
    if (floatSlice.length !== 2 || floatSlice[0].val !== 2 || floatSlice[1].val !== 3) {
        throw new Error(`Float slice(1.7, 3.9) failed: got ${JSON.stringify(floatSlice)}`);
    }

    const infSlice = df.slice(-Infinity, Infinity);
    if (infSlice.height !== 5) throw new Error("slice(-Infinity, Infinity) should return all 5 rows");

    const nanSlice = df.slice(NaN, 2);
    if (nanSlice.height !== 2) throw new Error(`slice(NaN, 2) expected 2 rows, got ${nanSlice.height}`);
});

/** 6. TypedArray backing & schema preservation */
test("6. TypedArray backing & schema preservation", () => {
    const typedDf = new DataFrame({
        id: new Int32Array([10, 20, 30, 40]),
        score: new Float64Array([1.5, 2.5, 3.5, 4.5]),
    });
    const sliced = typedDf.slice(1, 3);
    if (sliced.height !== 2) throw new Error("TypedArray slice height mismatch");
    if (sliced.schema.id !== typedDf.schema.id || sliced.schema.score !== typedDf.schema.score) {
        throw new Error("TypedArray slice did not preserve schema");
    }
    const rows = sliced.toDicts();
    if (rows[0].id !== 20 || rows[1].score !== 3.5) throw new Error("TypedArray slice values mismatch");
});

/** 7. Source immutability */
test("7. Source immutability", () => {
    const sliced = df.slice(0, 2);
    if (df.height !== 5) throw new Error("Source DataFrame height was mutated");
    if (sliced.height !== 2) throw new Error("Sliced DataFrame height mismatch");
});
