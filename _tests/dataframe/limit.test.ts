import { test } from "../testHelper";
import { DataFrame } from "df-script";

console.log("Running limit tests...");

const df = new DataFrame([
    { val: 1 },
    { val: 2 },
    { val: 3 },
    { val: 4 },
    { val: 5 }
]);

/** 1. Basic limit */
test("1. Basic limit", () => {
    const dfLim = df.limit(2);
    if (dfLim.height !== 2) throw new Error("Limit height mismatch");
});

/** 2. Limit with offset / from end */
test("2. Limit with offset / from end", () => {
    const dfLimPartial = df.limit(3, { from: "end" });
    if (dfLimPartial.height !== 3) throw new Error("Limit with partial options height mismatch");
    const collectedLimPartial = dfLimPartial.toDicts();
    if (collectedLimPartial[0].val !== 3 || collectedLimPartial[2].val !== 5) {
        throw new Error("Limit with partial options values mismatch");
    }
});

/** 3. Limit with NaN handling */
test("3. Limit with NaN handling", () => {
    const dfLimNaN = df.limit(NaN, { offset: NaN });
    if (dfLimNaN.height !== 0) throw new Error("Limit with NaN height mismatch");
});

/** 4. Limit with offset from start */
test("4. Limit with offset from start", () => {
    const dfLimOffsetStart = df.limit(2, { offset: 2 });
    const rowsOffsetStart = dfLimOffsetStart.toDicts();
    if (dfLimOffsetStart.height !== 2 || rowsOffsetStart[0].val !== 3 || rowsOffsetStart[1].val !== 4) {
        throw new Error("Limit with offset from start mismatch");
    }
});

/** 5. Limit with offset from end */
test("5. Limit with offset from end", () => {
    const dfLimOffsetEnd = df.limit(2, { offset: 1, from: "end" });
    const rowsOffsetEnd = dfLimOffsetEnd.toDicts();
    if (dfLimOffsetEnd.height !== 2 || rowsOffsetEnd[0].val !== 3 || rowsOffsetEnd[1].val !== 4) {
        throw new Error("Limit with offset from end mismatch");
    }
});

/** 6. Zero and negative n */
test("6. Zero and negative n", () => {
    if (df.limit(0).height !== 0 || df.limit(-5).height !== 0) {
        throw new Error("Limit with 0 or negative n should return 0 rows");
    }
});

/** 7. Limit with n > height returns all rows */
test("7. Limit with n > height returns all rows", () => {
    if (df.limit(100).height !== 5) {
        throw new Error("Limit with n > height should return all rows");
    }
});

/** 8. Limit with offset >= height returns 0 rows */
test("8. Limit with offset >= height returns 0 rows", () => {
    if (df.limit(2, { offset: 10 }).height !== 0 || df.limit(2, { offset: 10, from: "end" }).height !== 0) {
        throw new Error("Limit with offset >= height should return 0 rows");
    }
});

/** 9. Fractional n and offset are floored */
test("9. Fractional n and offset are floored", () => {
    const dfLimFrac = df.limit(2.9, { offset: 1.7 });
    const rowsFrac = dfLimFrac.toDicts();
    if (dfLimFrac.height !== 2 || rowsFrac[0].val !== 2 || rowsFrac[1].val !== 3) {
        throw new Error("Limit with fractional n/offset mismatch");
    }
});

/** 10. Empty DataFrame */
test("10. Empty DataFrame", () => {
    const emptyDf = new DataFrame({ val: [] as number[] });
    if (emptyDf.limit(5).height !== 0 || emptyDf.limit(5, { from: "end" }).height !== 0) {
        throw new Error("Limit on empty DataFrame should return 0 rows");
    }
});

console.log("✓ limit tests passed!");
