import { test } from "../../../testHelper";
import { $df, Object as ObjectType, Int32 } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/gather.test.ts...");

/** 1. Literal index array */
test("1. Literal index array", () => {
    const df = $df.dataFrame([
        { numbers: [10, 20, 30, 40, 50] },
        { numbers: null }
    ]);

    const res = df.select([
        $df.col("numbers").arr.gather([0, 2, -1]).alias("g1")
    ]).toDicts() as any[];

    if (res[0].g1[0] !== 10 || res[0].g1[1] !== 30 || res[0].g1[2] !== 50) throw new Error("gather g1 failed");
    if (res[1].g1 !== null) throw new Error("gather null failed");
});

/** 2. Int32Array index array */
test("2. Int32Array index array", () => {
    const df = $df.dataFrame([
        { numbers: [10, 20, 30, 40, 50] }
    ]);

    const res = df.select([
        $df.col("numbers").arr.gather(new Int32Array([1, 3])).alias("g2")
    ]).toDicts() as any[];

    if (res[0].g2[0] !== 20 || res[0].g2[1] !== 40) throw new Error("gather g2 failed");
});

/** 3. Dynamic column expression index array */
test("3. Dynamic column expression index array", () => {
    const dfDyn = $df.dataFrame([
        { arr: [100, 200, 300, 400], target_idxs: [1, 3] },
        { arr: [100, 200, 300, 400], target_idxs: [0] }
    ], { arr: ObjectType, target_idxs: ObjectType });

    const resDyn = dfDyn.select([
        $df.col("arr").arr.gather($df.col("target_idxs")).alias("dyn_gather")
    ]).toDicts() as any[];

    if (resDyn[0].dyn_gather[0] !== 200 || resDyn[0].dyn_gather[1] !== 400) throw new Error("dyn_gather row 0 failed");
    if (resDyn[1].dyn_gather[0] !== 100) throw new Error("dyn_gather row 1 failed");
});

/** 4. Dynamic single scalar index column */
test("4. Dynamic single scalar index column", () => {
    const dfSingle = $df.dataFrame([
        { arr: [100, 200, 300, 400], single_idx: 2 },
        { arr: [100, 200, 300, 400], single_idx: -1 }
    ], { arr: ObjectType, single_idx: Int32 });

    const resSingle = dfSingle.select([
        $df.col("arr").arr.gather($df.col("single_idx")).alias("dyn_single")
    ]).toDicts() as any[];

    if (resSingle[0].dyn_single[0] !== 300) throw new Error("dyn_single row 0 failed");
    if (resSingle[1].dyn_single[0] !== 400) throw new Error("dyn_single row 1 failed");
});

/** 5. BigInt scalar index */
test("5. BigInt scalar index", () => {
    const dfBigInt = $df.dataFrame([
        { arr: [100, 200, 300, 400] }
    ], { arr: ObjectType });

    const resBigInt = dfBigInt.select([
        $df.col("arr").arr.gather(1n).alias("bigint_gather")
    ]).toDicts() as any[];

    if (resBigInt[0].bigint_gather[0] !== 200) throw new Error("bigint_gather row 0 failed");
});

/** 6. Null array and null index column (Kleene logic) */
test("6. Null array and null index column (Kleene logic)", () => {
    const dfNulls = $df.dataFrame([
        { arr: null, target_idxs: [0, 1], single_idx: 0 },
        { arr: [100, 200], target_idxs: null, single_idx: null }
    ], { arr: ObjectType, target_idxs: ObjectType, single_idx: Int32 });

    const resNulls = dfNulls.select([
        $df.col("arr").arr.gather($df.col("target_idxs")).alias("dyn_gather"),
        $df.col("arr").arr.gather($df.col("single_idx")).alias("dyn_single")
    ]).toDicts() as any[];

    if (resNulls[0].dyn_gather !== null) throw new Error("Expected null for null arr with dyn_gather");
    if (resNulls[0].dyn_single !== null) throw new Error("Expected null for null arr with dyn_single");
    if (resNulls[1].dyn_gather !== null) throw new Error("Expected null for null target_idxs (Kleene logic)");
    if (resNulls[1].dyn_single !== null) throw new Error("Expected null for null single_idx (Kleene logic)");
});

/** 7. Out-of-bounds with nullOnOob: false throws */
test("7. Out-of-bounds with nullOnOob: false throws", () => {
    const df = $df.dataFrame({ a: [[10, 20]] });
    for (const idxs of [[2], [-3]]) {
        let threw = false;
        try {
            df.select($df.col("a").arr.gather(idxs, false).alias("g")).toDicts();
        } catch {
            threw = true;
        }
        if (!threw) throw new Error(`Expected OOB throw for ${JSON.stringify(idxs)}`);
    }
});

/** 8. Out-of-bounds with default nullOnOob: true */
test("8. Out-of-bounds with default nullOnOob: true", () => {
    const df = $df.dataFrame({ a: [[10, 20]] });
    const res = df.select($df.col("a").arr.gather([0, 5, -5, 1]).alias("g")).toDicts() as any[];
    if (JSON.stringify(res[0].g) !== JSON.stringify([10, null, null, 20])) {
        throw new Error("Expected [10, null, null, 20] for mixed OOB");
    }
});

/** 9. Empty source array and empty index array */
test("9. Empty source array and empty index array", () => {
    const df = $df.dataFrame({ a: [[], [1, 2]] });
    const res1 = df.select($df.col("a").arr.gather([0]).alias("g")).toDicts() as any[];
    if (JSON.stringify(res1[0].g) !== JSON.stringify([null])) throw new Error("Expected [null] on empty source");
    const res2 = df.select($df.col("a").arr.gather([]).alias("g")).toDicts() as any[];
    if (JSON.stringify(res2[0].g) !== JSON.stringify([]) || JSON.stringify(res2[1].g) !== JSON.stringify([])) {
        throw new Error("Expected [] for empty indices");
    }
});

/** 10. Duplicate indices and reverse ordering */
test("10. Duplicate indices and reverse ordering", () => {
    const df = $df.dataFrame({ a: [["a", "b", "c"]] });
    const res = df.select($df.col("a").arr.gather([2, 2, -1, 0]).alias("g")).toDicts() as any[];
    if (JSON.stringify(res[0].g) !== JSON.stringify(["c", "c", "c", "a"])) {
        throw new Error("Expected ['c','c','c','a']");
    }
});

/** 11. Sparse / undefined / null elements inside source array */
test("11. Sparse / undefined / null elements inside source array", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [1, , null, 4];
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select($df.col("a").arr.gather([0, 1, 2, 3]).alias("g")).toDicts() as any[];
    if (JSON.stringify(res[0].g) !== JSON.stringify([1, null, null, 4])) {
        throw new Error("Expected [1, null, null, 4] for sparse array");
    }
});

/** 12. Non-array dynamic index value returns null */
test("12. Non-array dynamic index value returns null", () => {
    const df = $df.dataFrame({ arr: [[1, 2]], idx: [{ bad: 1 }] }, { arr: ObjectType, idx: ObjectType });
    const res = df.select($df.col("arr").arr.gather($df.col("idx")).alias("g")).toDicts() as any[];
    if (res[0].g !== null) throw new Error("Expected null for non-array dynamic index");
});

/** 13. TypedArray source column and Float64Array indices */
test("13. TypedArray source column and Float64Array indices", () => {
    const df = $df.dataFrame({ a: [new Int32Array([10, 20, 30])] });
    const res = df.select($df.col("a").arr.gather(new Float64Array([2, 0])).alias("g")).toDicts() as any[];
    if (JSON.stringify(Array.from(res[0].g)) !== JSON.stringify([30, 10])) {
        throw new Error("Expected [30, 10] for TypedArray gather");
    }
});

/** 14. Exact boundary indices and signed zero */
test("14. Exact boundary indices and signed zero", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select($df.col("a").arr.gather([-0, 0, 2, -1, -3, 3, -4]).alias("g")).toDicts() as any[];
    if (JSON.stringify(res[0].g) !== JSON.stringify([10, 10, 30, 30, 10, null, null])) {
        throw new Error("Boundary indices failed");
    }
});

/** 15. Internal null/undefined inside index array and sparse index array */
test("15. Internal null/undefined inside index array and sparse index array", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparseIdx = [0, , 2];
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select(
        $df.col("a").arr.gather([0, null, 2] as any).alias("g_null"),
        $df.col("a").arr.gather(sparseIdx as any).alias("g_sparse")
    ).toDicts() as any[];
    if (JSON.stringify(res[0].g_null) !== JSON.stringify([10, null, 30])) throw new Error("Internal null idx failed");
    if (JSON.stringify(res[0].g_sparse) !== JSON.stringify([10, null, 30])) throw new Error("Sparse idx failed");
});

/** 16. Gather more elements than source length */
test("16. Gather more elements than source length", () => {
    const df = $df.dataFrame({ a: [[10, 20]] });
    const res = df.select($df.col("a").arr.gather([0, 0, 1, 0, 1]).alias("g")).toDicts() as any[];
    if (JSON.stringify(res[0].g) !== JSON.stringify([10, 10, 20, 10, 20])) {
        throw new Error("Gather more than source length failed");
    }
});

/** 17. nullOnOob: false on null row, empty [] with [], and 0-row DataFrame */
test("17. nullOnOob: false on null row, empty [] with [], and 0-row DataFrame", () => {
    const df = $df.dataFrame({ a: [null, []] }, { a: ObjectType });
    const rNull = df.select($df.col("a").arr.gather([], false).alias("g")).toDicts() as any[];
    if (rNull[0].g !== null) throw new Error("Expected null for null row with nullOnOob: false");
    if (JSON.stringify(rNull[1].g) !== JSON.stringify([])) throw new Error("Expected [] for empty row with []");

    const empty = $df.dataFrame({ a: [] as number[][] });
    if (empty.select($df.col("a").arr.gather([0], false).alias("g")).toDicts().length !== 0) {
        throw new Error("Expected [] for 0-row DataFrame");
    }
});

/** 18. TypedArray source + OOB null degrades cleanly to [10, null] */
test("18. TypedArray source + OOB null degrades cleanly to [10, null]", () => {
    const df = $df.dataFrame({ a: [new Int32Array([10, 20])] });
    const res = df.select($df.col("a").arr.gather([0, 5]).alias("g")).toDicts() as any[];
    if (JSON.stringify(res[0].g) !== JSON.stringify([10, null])) {
        throw new Error("Expected [10, null] for TypedArray OOB");
    }
});

/** 19. Source and index subarrays with non-zero byteOffset */
test("19. Source and index subarrays with non-zero byteOffset", () => {
    const srcView = new Int32Array([99, 10, 20, 30, 88]).subarray(1, 4); // [10, 20, 30]
    const idxView = new Int32Array([99, 0, 2, 88]).subarray(1, 3); // [0, 2]
    const df = $df.dataFrame({ a: [srcView] });
    const res = df.select($df.col("a").arr.gather(idxView).alias("g")).toDicts() as any[];
    if (JSON.stringify(Array.from(res[0].g)) !== JSON.stringify([10, 30])) {
        throw new Error("Expected [10, 30] for subarray source + index");
    }
});

/** 20. Non-array source cells and array-like plain object */
test("20. Non-array source cells and array-like plain object", () => {
    const df = $df.dataFrame({ num: [42], str: ["abc"], obj: [{ 0: "a", length: 1 }] });
    const res = df.select(
        $df.col("num").arr.gather([0]).alias("n"),
        $df.col("str").arr.gather([0]).alias("s"),
        $df.col("obj").arr.gather([0]).alias("o")
    ).toDicts() as any[];
    if (res[0].n !== null || res[0].s !== null || res[0].o !== null) {
        throw new Error("Expected null for non-array / array-like cells");
    }
});

/** 21. Object.freeze() source and index arrays */
test("21. Object.freeze() source and index arrays", () => {
    const df = $df.dataFrame({ a: [Object.freeze([10, 20, 30])] });
    const res = df.select($df.col("a").arr.gather(Object.freeze([2, 0]) as number[]).alias("g")).toDicts() as any[];
    if (JSON.stringify(res[0].g) !== JSON.stringify([30, 10])) {
        throw new Error("Expected [30, 10] for frozen arrays");
    }
});

/** 22. Computed index expression & default column name */
test("22. Computed index expression & default column name", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]], idx: [0] });
    const res = df.select($df.col("a").arr.gather($df.col("idx").add(1))).toDicts() as any[];
    if (JSON.stringify(res[0].a) !== JSON.stringify([20])) {
        throw new Error("Expected { a: [20] } for computed idx and default col name");
    }
});

/** 23. df.slice(1, 3) before .arr.gather($df.col("idxs")) */
test("23. df.slice(1, 3) before .arr.gather($df.col(\"idxs\"))", () => {
    const df = $df.dataFrame({
        a: [[1, 2], [10, 20], [100, 200], [1000, 2000]],
        idxs: [[0], [1], [0, 1], [1]]
    }).slice(1, 3);
    const res = df.select($df.col("a").arr.gather($df.col("idxs")).alias("g")).toDicts() as any[];
    if (JSON.stringify(res.map((r) => r.g)) !== JSON.stringify([[20], [100, 200]])) {
        throw new Error("df.slice before gather failed");
    }
});

/** 24. Chaining before and after .arr.gather() */
test("24. Chaining before and after .arr.gather()", () => {
    const df = $df.dataFrame({ a: [[-1, 5, 10, -2, 20]] });
    const res = df.select(
        $df.col("a").arr.filter($df.element().gt(0)).arr.gather([0, -1]).arr.sum().alias("s")
    ).toDicts() as any[];
    if (res[0].s !== 25) throw new Error("Expected 25 for filter + gather + sum");
});

/** 25. Large array (100,000 elements) and large index array (10,000 indices) */
test("25. Large array (100,000 elements) and large index array (10,000 indices)", () => {
    const N = 100_000;
    const M = 10_000;
    const big = new Array<number>(N);
    for (let i = 0; i < N; i++) big[i] = i;
    const idxs = new Array<number>(M);
    for (let i = 0; i < M; i++) idxs[i] = (i * 7) % N;
    const df = $df.dataFrame({ a: [big] });
    const res = df.select($df.col("a").arr.gather(idxs).alias("g")).toDicts() as any[];
    if (res[0].g.length !== M || res[0].g[0] !== 0 || res[0].g[1] !== 7) {
        throw new Error("Large gather failed");
    }
});
