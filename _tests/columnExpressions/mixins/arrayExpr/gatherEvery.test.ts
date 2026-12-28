import { test } from "../../../testHelper";
import { $df, Object as ObjectType } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/gatherEvery.test.ts...");

/** 1. Gather every Nth element with step */
test("1. Gather every Nth element with step", () => {
    const df = $df.dataFrame([
        { numbers: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] },
        { numbers: null }
    ]);

    const res = df.select([
        $df.col("numbers").arr.gatherEvery({ step: 2 }).alias("every_2")
    ]).toDicts() as any[];

    if (res[0].every_2.length !== 5 || res[0].every_2[1] !== 2) throw new Error("every_2 failed");
    if (res[1].every_2 !== null) throw new Error("null array failed");
});

/** 2. Gather every Nth element with offsetStart */
test("2. Gather every Nth element with offsetStart", () => {
    const df = $df.dataFrame([
        { numbers: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] }
    ]);

    const res = df.select([
        $df.col("numbers").arr.gatherEvery({ step: 3, offsetStart: 1 }).alias("every_3_off_1")
    ]).toDicts() as any[];

    if (res[0].every_3_off_1[0] !== 1 || res[0].every_3_off_1[1] !== 4) throw new Error("every_3_off_1 failed");
});

/** 3. Gather every Nth element with maxItemsGathered */
test("3. Gather every Nth element with maxItemsGathered", () => {
    const df = $df.dataFrame([
        { numbers: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] }
    ]);

    const res = df.select([
        $df.col("numbers").arr.gatherEvery({ step: 2, maxItemsGathered: 3 }).alias("every_2_lim_3")
    ]).toDicts() as any[];

    if (res[0].every_2_lim_3.length !== 3) throw new Error("every_2_lim_3 failed");
});

/** 4. step: 0 throws InvalidArgumentError */
test("4. step: 0 throws InvalidArgumentError", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    let threw = false;
    try {
        df.select($df.col("a").arr.gatherEvery({ step: 0 }).alias("g")).toDicts();
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("Expected throw for step: 0");
});

/** 5. Negative step (reverse slicing) */
test("5. Negative step (reverse slicing)", () => {
    const df = $df.dataFrame({ a: [[0, 1, 2, 3, 4]] });
    const r1 = df.select($df.col("a").arr.gatherEvery({ step: -1, offsetStart: -1 }).alias("g")).toDicts() as any[];
    if (JSON.stringify(r1[0].g) !== JSON.stringify([4, 3, 2, 1, 0])) throw new Error("step -1 failed");

    const r2 = df.select($df.col("a").arr.gatherEvery({ step: -2, offsetStart: -1 }).alias("g")).toDicts() as any[];
    if (JSON.stringify(r2[0].g) !== JSON.stringify([4, 2, 0])) throw new Error("step -2 failed");
});

/** 6. Out-of-bounds offsetStart with nullOnOob true vs false */
test("6. Out-of-bounds offsetStart with nullOnOob true vs false", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    const rNull = df.select($df.col("a").arr.gatherEvery({ offsetStart: 10, nullOnOob: true }).alias("g")).toDicts() as any[];
    if (rNull[0].g !== null) throw new Error("Expected null for OOB offsetStart");

    let threw = false;
    try {
        df.select($df.col("a").arr.gatherEvery({ offsetStart: 10, nullOnOob: false }).alias("g")).toDicts();
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("Expected throw for OOB offsetStart with nullOnOob: false");
});

/** 7. Empty source array */
test("7. Empty source array", () => {
    const df = $df.dataFrame({ a: [[]] as number[][] });
    const r0 = df.select($df.col("a").arr.gatherEvery({ offsetStart: 0 }).alias("g")).toDicts() as any[];
    if (JSON.stringify(r0[0].g) !== JSON.stringify([])) throw new Error("Expected [] for empty array offsetStart 0");

    const r1 = df.select($df.col("a").arr.gatherEvery({ offsetStart: 1 }).alias("g")).toDicts() as any[];
    if (r1[0].g !== null) throw new Error("Expected null for empty array offsetStart 1");
});

/** 8. maxItemsGathered <= 0 returns [] */
test("8. maxItemsGathered <= 0 returns []", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    const r0 = df.select($df.col("a").arr.gatherEvery({ maxItemsGathered: 0 }).alias("g")).toDicts() as any[];
    const rNeg = df.select($df.col("a").arr.gatherEvery({ maxItemsGathered: -1 }).alias("g")).toDicts() as any[];
    if (JSON.stringify(r0[0].g) !== JSON.stringify([])) throw new Error("Expected [] for maxItemsGathered 0");
    if (JSON.stringify(rNeg[0].g) !== JSON.stringify([])) throw new Error("Expected [] for maxItemsGathered -1");
});

/** 9. Default options and step > arr.length */
test("9. Default options and step > arr.length", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const rDef = df.select($df.col("a").arr.gatherEvery().alias("g")).toDicts() as any[];
    if (JSON.stringify(rDef[0].g) !== JSON.stringify([10, 20, 30])) throw new Error("default options failed");

    const rBig = df.select($df.col("a").arr.gatherEvery({ step: 100 }).alias("g")).toDicts() as any[];
    if (JSON.stringify(rBig[0].g) !== JSON.stringify([10])) throw new Error("step > length failed");
});

/** 10. TypedArray source column */
test("10. TypedArray source column", () => {
    const df = $df.dataFrame({ a: [new Float64Array([1.5, 2.5, 3.5, 4.5])] });
    const res = df.select($df.col("a").arr.gatherEvery({ step: 2 }).alias("g")).toDicts() as any[];
    if (JSON.stringify(Array.from(res[0].g)) !== JSON.stringify([1.5, 3.5])) throw new Error("Float64Array failed");
});

/** 11. Negative step with various offsetStart & maxItemsGathered combinations */
test("11. Negative step with various offsetStart & maxItemsGathered combinations", () => {
    const df = $df.dataFrame({ a: [[0, 1, 2, 3, 4]] });
    const res = df.select([
        $df.col("a").arr.gatherEvery({ step: -2, offsetStart: 3 }).alias("neg_pos_off"),
        $df.col("a").arr.gatherEvery({ step: -1, offsetStart: 0 }).alias("neg_zero_off"),
        $df.col("a").arr.gatherEvery({ step: -100, offsetStart: -1 }).alias("neg_big_step"),
        $df.col("a").arr.gatherEvery({ step: -1, offsetStart: -1, maxItemsGathered: 2 }).alias("neg_lim")
    ]).toDicts() as any[];

    if (JSON.stringify(res[0].neg_pos_off) !== JSON.stringify([3, 1])) throw new Error("11. neg step + pos offset failed");
    if (JSON.stringify(res[0].neg_zero_off) !== JSON.stringify([0])) throw new Error("11. neg step + offset 0 failed");
    if (JSON.stringify(res[0].neg_big_step) !== JSON.stringify([4])) throw new Error("11. neg step > len failed");
    if (JSON.stringify(res[0].neg_lim) !== JSON.stringify([4, 3])) throw new Error("11. neg step + maxItems failed");
});

/** 12. Negative offsetStart with positive step and exact boundaries */
test("12. Negative offsetStart with positive step and exact boundaries", () => {
    const df = $df.dataFrame({ a: [[0, 1, 2, 3, 4]] });
    const res = df.select([
        $df.col("a").arr.gatherEvery({ step: 2, offsetStart: -3 }).alias("neg_off_pos_step"),
        $df.col("a").arr.gatherEvery({ step: 2, offsetStart: -5 }).alias("exact_neg_bound"),
        $df.col("a").arr.gatherEvery({ step: 2, offsetStart: -6, nullOnOob: true }).alias("neg_oob_null")
    ]).toDicts() as any[];

    if (JSON.stringify(res[0].neg_off_pos_step) !== JSON.stringify([2, 4])) throw new Error("12. neg offset + pos step failed");
    if (JSON.stringify(res[0].exact_neg_bound) !== JSON.stringify([0, 2, 4])) throw new Error("12. exact -len bound failed");
    if (res[0].neg_oob_null !== null) throw new Error("12. -len-1 OOB should return null");

    let threw = false;
    try {
        df.select($df.col("a").arr.gatherEvery({ step: 2, offsetStart: -6, nullOnOob: false }).alias("g")).toDicts();
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("12. Expected throw for -len-1 OOB with nullOnOob: false");
});

/** 13. nullOnOob: false on null row and empty array boundaries */
test("13. nullOnOob: false on null row and empty array boundaries", () => {
    const dfNull = $df.dataFrame({ a: [null, [1, 2, 3]] });
    const resNull = dfNull.select(
        $df.col("a").arr.gatherEvery({ offsetStart: 0, nullOnOob: false }).alias("g")
    ).toDicts() as any[];
    if (resNull[0].g !== null) throw new Error("13. null row should return null even with nullOnOob: false");
    if (JSON.stringify(resNull[1].g) !== JSON.stringify([1, 2, 3])) throw new Error("13. valid row failed");

    const dfEmpty = $df.dataFrame({ a: [[]] as number[][] });
    const r0 = dfEmpty.select($df.col("a").arr.gatherEvery({ offsetStart: 0, nullOnOob: false }).alias("g")).toDicts() as any[];
    if (JSON.stringify(r0[0].g) !== JSON.stringify([])) throw new Error("13. empty array offsetStart 0 failed");

    for (const offsetStart of [1, -1]) {
        let threw = false;
        try {
            dfEmpty.select($df.col("a").arr.gatherEvery({ offsetStart, nullOnOob: false }).alias("g")).toDicts();
        } catch {
            threw = true;
        }
        if (!threw) throw new Error(`13. Expected throw for empty array with offsetStart: ${offsetStart}`);
    }
});

/** 14. Invalid / special numeric options (NaN, Infinity, -0) */
test("14. Invalid / special numeric options (NaN, Infinity, -0)", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4]] });

    for (const badStep of [NaN, Infinity, -Infinity, -0]) {
        let threw = false;
        try {
            df.select($df.col("a").arr.gatherEvery({ step: badStep }).alias("g")).toDicts();
        } catch {
            threw = true;
        }
        if (!threw) throw new Error(`14. Expected throw for invalid step: ${badStep}`);
    }

    const resMax = df.select([
        $df.col("a").arr.gatherEvery({ step: 1, maxItemsGathered: 1000 }).alias("huge_max"),
        $df.col("a").arr.gatherEvery({ step: 1, offsetStart: -0 }).alias("neg_zero_off")
    ]).toDicts() as any[];
    if (JSON.stringify(resMax[0].huge_max) !== JSON.stringify([1, 2, 3, 4])) throw new Error("14. huge maxItemsGathered failed");
    if (JSON.stringify(resMax[0].neg_zero_off) !== JSON.stringify([1, 2, 3, 4])) throw new Error("14. -0 offsetStart failed");
});

/** 15. TypedArray subarray with non-zero byteOffset (positive & negative step) */
test("15. TypedArray subarray with non-zero byteOffset (positive & negative step)", () => {
    const backing = new Int32Array([99, 10, 20, 30, 40, 88]);
    const view = backing.subarray(1, 5); // [10, 20, 30, 40]
    const emptyView = backing.subarray(2, 2); // []
    const df = $df.dataFrame({ a: [view, emptyView] });

    const res = df.select([
        $df.col("a").arr.gatherEvery({ step: 2 }).alias("fwd"),
        $df.col("a").arr.gatherEvery({ step: -2, offsetStart: -1 }).alias("rev")
    ]).toDicts() as any[];

    if (JSON.stringify(Array.from(res[0].fwd)) !== JSON.stringify([10, 30])) throw new Error("15. subarray fwd failed");
    if (JSON.stringify(Array.from(res[0].rev)) !== JSON.stringify([40, 20])) throw new Error("15. subarray rev failed");
    if (JSON.stringify(Array.from(res[1].fwd)) !== JSON.stringify([])) throw new Error("15. empty subarray failed");
});

/** 16. BigInt64Array & BigUint64Array (> MAX_SAFE_INTEGER) */
test("16. BigInt64Array & BigUint64Array (> MAX_SAFE_INTEGER)", () => {
    const big = 18446744073709551615n;
    const df = $df.dataFrame({
        i64: [new BigInt64Array([1n, 2n, 3n, 4n])],
        u64: [new BigUint64Array([0n, 1n, big])]
    });
    const res = df.select([
        $df.col("i64").arr.gatherEvery({ step: 2 }).alias("i"),
        $df.col("u64").arr.gatherEvery({ step: 2 }).alias("u")
    ]).toDicts() as any[];

    if (res[0].i.length !== 2 || res[0].i[0] !== 1n || res[0].i[1] !== 3n) throw new Error("16. BigInt64Array failed");
    if (res[0].u.length !== 2 || res[0].u[0] !== 0n || res[0].u[1] !== big) throw new Error("16. BigUint64Array failed");
});

/** 17. Non-array and undefined row cells return null */
test("17. Non-array and undefined row cells return null", () => {
    const df = $df.dataFrame({
        num: [42],
        str: ["abc"],
        obj: [{ 0: "trap", length: 1 }],
        undef: [undefined] as any[]
    });
    const res = df.select([
        $df.col("num").arr.gatherEvery({ step: 1 }).alias("n"),
        $df.col("str").arr.gatherEvery({ step: 1 }).alias("s"),
        $df.col("obj").arr.gatherEvery({ step: 1 }).alias("o"),
        $df.col("undef").arr.gatherEvery({ step: 1 }).alias("u")
    ]).toDicts() as any[];

    if (res[0].n !== null || res[0].s !== null || res[0].o !== null || res[0].u !== null) {
        throw new Error("17. Expected null for non-array cells");
    }
});

/** 18. Internal falsy, null, NaN, -0, Infinity preservation */
test("18. Internal falsy, null, NaN, -0, Infinity preservation", () => {
    const df = $df.dataFrame({
        a: [[0, "skip", -0, "skip", false, "skip", "", "skip", null, "skip", NaN, "skip", Infinity]]
    }, { a: ObjectType });
    const res = df.select($df.col("a").arr.gatherEvery({ step: 2 }).alias("g")).toDicts() as any[];
    const g = res[0].g;

    if (g.length !== 7) throw new Error("18. Expected 7 elements");
    if (g[0] !== 0) throw new Error("18. 0 failed");
    if (!Object.is(g[1], -0)) throw new Error("18. -0 not preserved");
    if (g[2] !== false) throw new Error("18. false failed");
    if (g[3] !== "") throw new Error("18. empty string failed");
    if (g[4] !== null) throw new Error("18. null failed");
    if (!Number.isNaN(g[5])) throw new Error("18. NaN not preserved");
    if (g[6] !== Infinity) throw new Error("18. Infinity failed");
});

/** 19. Sparse array holes */
test("19. Sparse array holes", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [1, , 3, , 5];
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select([
        $df.col("a").arr.gatherEvery({ step: 2, offsetStart: 0 }).alias("evens"),
        $df.col("a").arr.gatherEvery({ step: 2, offsetStart: 1 }).alias("odds")
    ]).toDicts() as any[];

    if (JSON.stringify(res[0].evens) !== JSON.stringify([1, 3, 5])) throw new Error("19. sparse evens failed");
    if (JSON.stringify(res[0].odds) !== JSON.stringify([null, null])) throw new Error("19. sparse holes failed");
});

/** 20. 0-row DataFrame and all-null column */
test("20. 0-row DataFrame and all-null column", () => {
    const empty = $df.dataFrame({ a: [] as number[][] });
    if (empty.select($df.col("a").arr.gatherEvery({ step: 2 }).alias("g")).toDicts().length !== 0) {
        throw new Error("20. 0-row DataFrame failed");
    }

    const allNull = $df.dataFrame({ a: [null, null] });
    const resNull = allNull.select($df.col("a").arr.gatherEvery({ step: 2 }).alias("g")).toDicts() as any[];
    if (resNull[0].g !== null || resNull[1].g !== null) throw new Error("20. all-null column failed");
});

/** 21. Immutability, Object.freeze(), df.slice(), and large array (100k) */
test("21. Immutability, Object.freeze(), df.slice(), and large array (100k)", () => {
    const frozen = Object.freeze([10, 20, 30, 40]);
    const df = $df.dataFrame({ a: [[1, 2], frozen, [5, 6, 7, 8]] });
    const sliced = df.slice(1, 3).select($df.col("a").arr.gatherEvery({ step: 2 }).alias("g")).toDicts() as any[];
    if (JSON.stringify(sliced[0].g) !== JSON.stringify([10, 30])) throw new Error("21. frozen/slice row 0 failed");
    if (JSON.stringify(sliced[1].g) !== JSON.stringify([5, 7])) throw new Error("21. slice row 1 failed");

    const N = 100_000;
    const big = Array.from({ length: N }, (_, i) => i);
    const resBig = $df.dataFrame({ a: [big] })
        .select($df.col("a").arr.gatherEvery({ step: 10_000 }).alias("g"))
        .toDicts() as any[];
    if (resBig[0].g.length !== 10 || resBig[0].g[0] !== 0 || resBig[0].g[9] !== 90_000) {
        throw new Error("21. large array gatherEvery failed");
    }
});
