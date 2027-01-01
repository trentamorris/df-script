import { test } from "../testHelper";
import { DataFrame } from "df-script";


const df = new DataFrame([
    { val: 1 },
    { val: 2 },
    { val: 3 },
    { val: 4 },
    { val: 5 }
]);

test("Basic slice", () => {
    const dfSlice = df.slice(1, 4);
    if (dfSlice.height !== 3) throw new Error("Slice height mismatch");
    const collectedSlice = dfSlice.toDicts();
    if (collectedSlice[0].val !== 2 || collectedSlice[2].val !== 4) {
        throw new Error("Slice values mismatch");
    }
});

test("Omitted end & negative indices", () => {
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

test("Inverted, equal, and out-of-bounds empty ranges", () => {
    if (df.slice(3, 1).height !== 0) throw new Error("slice(3, 1) should return 0 rows");
    if (df.slice(2, 2).height !== 0) throw new Error("slice(2, 2) should return 0 rows");
    if (df.slice(10, 20).height !== 0) throw new Error("slice(10, 20) should return 0 rows");
    if (df.slice(-10, -10).height !== 0) throw new Error("slice(-10, -10) should return 0 rows");
    if (df.slice(3, 1).columns.join(",") !== "val") throw new Error("Empty slice should preserve columns");
});

test("Empty DataFrame (0 rows)", () => {
    const empty = new DataFrame({ val: [] as number[], name: [] as string[] });
    const s1 = empty.slice(0);
    const s2 = empty.slice(-1, 1);
    if (s1.height !== 0 || s2.height !== 0) throw new Error("Empty DataFrame slice should have 0 rows");
    if (s1.columns.join(",") !== "val,name") throw new Error("Empty DataFrame slice should preserve schema");
});

test("Float, Infinity, -Infinity, and NaN indices", () => {
    const floatSlice = df.slice(1.7, 3.9).toDicts();
    if (floatSlice.length !== 2 || floatSlice[0].val !== 2 || floatSlice[1].val !== 3) {
        throw new Error(`Float slice(1.7, 3.9) failed: got ${JSON.stringify(floatSlice)}`);
    }

    const infSlice = df.slice(-Infinity, Infinity);
    if (infSlice.height !== 5) throw new Error("slice(-Infinity, Infinity) should return all 5 rows");

    const nanSlice = df.slice(NaN, 2);
    if (nanSlice.height !== 2) throw new Error(`slice(NaN, 2) expected 2 rows, got ${nanSlice.height}`);
});

test("TypedArray backing & schema preservation", () => {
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

test("Source immutability", () => {
    const sliced = df.slice(0, 2);
    if (df.height !== 5) throw new Error("Source DataFrame height was mutated");
    if (sliced.height !== 2) throw new Error("Sliced DataFrame height mismatch");
});
