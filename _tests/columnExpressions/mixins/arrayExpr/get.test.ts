import { $df, Object as ObjectType, Int32, ComputeError } from "df-script";
import { assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("Literal positive index", () => {
    const df = $df.dataFrame([
        { numbers: [10, 20, 30, 40] },
        { numbers: null }
    ]);

    const res = df.select([
        $df.col("numbers").arr.get(1).alias("idx_1")
    ]).toDicts() as any[];

    assertEqual(res[0].idx_1, 20);
    assertEqual(res[1].idx_1, null);
});

test("Literal negative index", () => {
    const df = $df.dataFrame([
        { numbers: [10, 20, 30, 40] }
    ]);

    const res = df.select([
        $df.col("numbers").arr.get(-1).alias("idx_neg_1")
    ]).toDicts() as any[];

    assertEqual(res[0].idx_neg_1, 40);
});

test("Out-of-bounds literal index", () => {
    const df = $df.dataFrame([
        { numbers: [10, 20, 30, 40] }
    ]);

    const res = df.select([
        $df.col("numbers").arr.get(100).alias("idx_oob")
    ]).toDicts() as any[];

    assertEqual(res[0].idx_oob, null);
});

test("Dynamic column expression index", () => {
    const dfDyn = $df.dataFrame([
        { arr: [100, 200, 300], idx: 0 },
        { arr: [100, 200, 300], idx: 2 },
        { arr: [100, 200, 300], idx: -1 }
    ], { arr: ObjectType, idx: Int32 });

    const resDyn = dfDyn.select([
        $df.col("arr").arr.get($df.col("idx")).alias("dyn_get")
    ]).toDicts() as any[];

    assertEqual(resDyn[0].dyn_get, 100);
    assertEqual(resDyn[1].dyn_get, 300);
    assertEqual(resDyn[2].dyn_get, 300);
});

test("BigInt literal index", () => {
    const dfBigInt = $df.dataFrame([
        { arr: [100, 200, 300] }
    ], { arr: ObjectType });

    const resBigInt = dfBigInt.select([
        $df.col("arr").arr.get(1n).alias("bigint_get")
    ]).toDicts() as any[];

    assertEqual(resBigInt[0].bigint_get, 200);
});

test("Null array and null index (Kleene logic)", () => {
    const dfNulls = $df.dataFrame([
        { arr: null, idx: 0 },
        { arr: [100, 200, 300], idx: null }
    ], { arr: ObjectType, idx: Int32 });

    const resNulls = dfNulls.select([
        $df.col("arr").arr.get($df.col("idx")).alias("dyn_get")
    ]).toDicts() as any[];

    assertEqual(resNulls[0].dyn_get, null);
    assertEqual(resNulls[1].dyn_get, null);
});

test("Zero and -0 index", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select([
        $df.col("a").arr.get(0).alias("pos_zero"),
        $df.col("a").arr.get(-0).alias("neg_zero")
    ]).toDicts() as any[];

    assertEqual(res[0].pos_zero, 10);
    assertEqual(res[0].neg_zero, 10);
});

test("Exact boundary indices (len - 1, len, -len, -len - 1)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select([
        $df.col("a").arr.get(2).alias("last"),
        $df.col("a").arr.get(3).alias("past_end"),
        $df.col("a").arr.get(-3).alias("neg_first"),
        $df.col("a").arr.get(-4).alias("past_start")
    ]).toDicts() as any[];

    assertEqual(res[0].last, 30);
    assertEqual(res[0].past_end, null);
    assertEqual(res[0].neg_first, 10);
    assertEqual(res[0].past_start, null);
});

test("Negative out-of-bounds literal index", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select($df.col("a").arr.get(-100).alias("neg_oob")).toDicts() as any[];
    assertEqual(res[0].neg_oob, null);
});

test("Dynamic out-of-bounds indices (positive and negative)", () => {
    const df = $df.dataFrame([
        { arr: [1, 2], idx: 2 },
        { arr: [1, 2], idx: -3 },
        { arr: [1, 2], idx: 1 }
    ], { arr: ObjectType, idx: Int32 });

    const res = df.select($df.col("arr").arr.get($df.col("idx")).alias("val")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.val), [null, null, 2]);
});

test("Computed expression index (.add(1))", () => {
    const df = $df.dataFrame([
        { arr: ["a", "b", "c"], idx: 0 },
        { arr: ["a", "b", "c"], idx: 1 },
        { arr: ["a", "b", "c"], idx: 2 }
    ], { arr: ObjectType, idx: Int32 });

    const res = df.select(
        $df.col("arr").arr.get($df.col("idx").add(1)).alias("next")
    ).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.next), ["b", "c", null]);
});

test("Special numeric indices: NaN, Infinity, -Infinity, floats", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select([
        $df.col("a").arr.get(NaN).alias("nan_idx"),
        $df.col("a").arr.get(Infinity).alias("inf_idx"),
        $df.col("a").arr.get(-Infinity).alias("neg_inf_idx"),
        $df.col("a").arr.get(1.9).alias("pos_float"),
        $df.col("a").arr.get(-1.1).alias("neg_float")
    ]).toDicts() as any[];

    assertEqual(res[0].nan_idx, 10);
    assertEqual(res[0].inf_idx, null);
    assertEqual(res[0].neg_inf_idx, null);
    assertEqual(res[0].pos_float, 20);
    assertEqual(res[0].neg_float, 30);
});

test("Negative, zero, and OOB BigInt indices", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select([
        $df.col("a").arr.get(0n).alias("b_zero"),
        $df.col("a").arr.get(-1n).alias("b_neg"),
        $df.col("a").arr.get(-3n).alias("b_neg_start"),
        $df.col("a").arr.get(10n).alias("b_pos_oob"),
        $df.col("a").arr.get(-10n).alias("b_neg_oob")
    ]).toDicts() as any[];

    assertEqual(res[0].b_zero, 10);
    assertEqual(res[0].b_neg, 30);
    assertEqual(res[0].b_neg_start, 10);
    assertEqual(res[0].b_pos_oob, null);
    assertEqual(res[0].b_neg_oob, null);
});

test("Explicit nullOnOob: true", () => {
    const df = $df.dataFrame({ a: [[10, 20]] });
    const res = df.select([
        $df.col("a").arr.get(5, true).alias("pos"),
        $df.col("a").arr.get(-5, true).alias("neg")
    ]).toDicts() as any[];

    assertEqual(res[0].pos, null);
    assertEqual(res[0].neg, null);
});

test("nullOnOob: false throws ComputeError for OOB cases", () => {
    const assertThrowsComputeError = (fn: () => unknown, label: string) => {
        let threw = false;
        try {
            fn();
        } catch (err) {
            if (!(err instanceof ComputeError)) {
                throw new Error(`${label}: expected ComputeError, got ${err}`);
            }
            threw = true;
        }
        if (!threw) throw new Error(`${label}: expected ComputeError to be thrown`);
    };

    const df = $df.dataFrame({ a: [[10, 20]] });
    assertThrowsComputeError(() => df.select($df.col("a").arr.get(2, false)), "pos OOB");
    assertThrowsComputeError(() => df.select($df.col("a").arr.get(-3, false)), "neg OOB");
    assertThrowsComputeError(() => df.select($df.col("a").arr.get(Infinity, false)), "Infinity OOB");
    assertThrowsComputeError(() => df.select($df.col("a").arr.get(-Infinity, false)), "-Infinity OOB");

    const dfEmpty = $df.dataFrame({ a: [[]] });
    assertThrowsComputeError(() => dfEmpty.select($df.col("a").arr.get(0, false)), "empty array");

    const dfDynOob = $df.dataFrame([
        { arr: [1, 2], idx: 0 },
        { arr: [1, 2], idx: 5 }
    ], { arr: ObjectType, idx: Int32 });
    assertThrowsComputeError(() => dfDynOob.select($df.col("arr").arr.get($df.col("idx"), false)), "dynamic OOB");
});

test("nullOnOob: false still returns null for null array row or null index", () => {
    const df = $df.dataFrame([
        { arr: null, idx: 0 },
        { arr: [10, 20], idx: null }
    ], { arr: ObjectType, idx: Int32 });

    const res = df.select($df.col("arr").arr.get($df.col("idx"), false).alias("val")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.val), [null, null]);
});

test("Empty arrays", () => {
    const df = $df.dataFrame({ a: [[]] });
    const res = df.select([
        $df.col("a").arr.get(0).alias("z"),
        $df.col("a").arr.get(-1).alias("n")
    ]).toDicts() as any[];

    assertEqual(res[0].z, null);
    assertEqual(res[0].n, null);
});

test("Non-array rows: undefined, scalars, plain array-like objects", () => {
    const df = $df.dataFrame({
        a: [undefined, 42, "hello", true, { 0: "x", length: 1 }, [99]]
    }, { a: ObjectType });

    const res = df.select($df.col("a").arr.get(0).alias("first")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.first), [null, null, null, null, null, 99]);
});

test("Sparse arrays (holes) and Object.freeze() arrays", () => {
    const sparse = new Array(3);
    sparse[1] = 200;
    const frozen = Object.freeze([10, 20, 30]);

    const df = $df.dataFrame({ a: [sparse, frozen] }, { a: ObjectType });
    const res = df.select([
        $df.col("a").arr.get(0).alias("i0"),
        $df.col("a").arr.get(1).alias("i1"),
        $df.col("a").arr.get(2).alias("i2")
    ]).toDicts() as any[];

    assertEqual(res[0].i0, null);
    assertEqual(res[0].i1, 200);
    assertEqual(res[0].i2, null);
    assertEqual(res[1].i0, 10);
    assertEqual(res[1].i1, 20);
    assertEqual(res[1].i2, 30);
});

test("Inner falsy and special values", () => {
    const df = $df.dataFrame({
        a: [[0, -0, 0n, "", false, NaN, Infinity, -Infinity]]
    }, { a: ObjectType });

    const res = df.select([
        $df.col("a").arr.get(0).alias("i0"),
        $df.col("a").arr.get(1).alias("i1"),
        $df.col("a").arr.get(2).alias("i2"),
        $df.col("a").arr.get(3).alias("i3"),
        $df.col("a").arr.get(4).alias("i4"),
        $df.col("a").arr.get(5).alias("i5"),
        $df.col("a").arr.get(6).alias("i6"),
        $df.col("a").arr.get(7).alias("i7")
    ]).toDicts() as any[];

    assertEqual(res[0].i0, 0);
    assertEqual(res[0].i1, -0);
    assertEqual(res[0].i2, 0n);
    assertEqual(res[0].i3, "");
    assertEqual(res[0].i4, false);
    assertEqual(Number.isNaN(res[0].i5), true);
    assertEqual(res[0].i6, Infinity);
    assertEqual(res[0].i7, -Infinity);
});

test("Inner null and undefined values", () => {
    const df = $df.dataFrame({ a: [[null, undefined, 7]] }, { a: ObjectType });
    const res = df.select([
        $df.col("a").arr.get(0).alias("i0"),
        $df.col("a").arr.get(1).alias("i1"),
        $df.col("a").arr.get(2).alias("i2")
    ]).toDicts() as any[];

    assertEqual(res[0].i0, null);
    assertEqual(res[0].i1, null);
    assertEqual(res[0].i2, 7);
});

test("Date, emoji/unicode, nested 2D arrays, and structs", () => {
    const d = new Date("2025-01-15T00:00:00.000Z");
    const df = $df.dataFrame({
        a: [[d, "🚀🎉", [1, 2], { name: "Alice" }]]
    }, { a: ObjectType });

    const res = df.select([
        $df.col("a").arr.get(0).alias("dt"),
        $df.col("a").arr.get(1).alias("emoji"),
        $df.col("a").arr.get(2).alias("nested"),
        $df.col("a").arr.get(3).alias("obj")
    ]).toDicts() as any[];

    assertEqual(res[0].dt.getTime(), d.getTime());
    assertEqual(res[0].emoji, "🚀🎉");
    assertDeepEqual(res[0].nested, [1, 2]);
    assertDeepEqual(res[0].obj, { name: "Alice" });
});

test("TypedArrays (Int32, Float64, BigInt64, BigUint64, subarray, empty)", () => {
    const base = new Int32Array([10, 20, 30, 40]);
    const sub = base.subarray(2); // non-zero byteOffset -> [30, 40]
    const df = $df.dataFrame({
        a: [
            new Int32Array([1, 2, 3]),
            new Float64Array([1.5, 2.5]),
            new BigInt64Array([10n, -20n]),
            new BigUint64Array([100n, 200n]),
            sub,
            new Int32Array(0)
        ]
    }, { a: ObjectType });

    let threw = false;
    try {
        df.select($df.col("a").arr.get(-1).alias("last"));
    } catch (e) {
        threw = e instanceof TypeError;
    }
    assertEqual(threw, true, "mixed number/bigint TypedArray elements should throw TypeError under strict inference");
});

test("0-row DataFrame", () => {
    const df = $df.dataFrame([], { a: ObjectType });
    const res = df.select($df.col("a").arr.get(0).alias("first"));
    assertEqual(res.height, 0);
});

test("All-null and all-empty columns", () => {
    const df = $df.dataFrame({
        n: [null, null],
        e: [[], []]
    }, { n: ObjectType, e: ObjectType });

    const res = df.select([
        $df.col("n").arr.get(0).alias("gn"),
        $df.col("e").arr.get(0).alias("ge")
    ]).toDicts() as any[];

    assertDeepEqual(res.map((r) => r.gn), [null, null]);
    assertDeepEqual(res.map((r) => r.ge), [null, null]);
});

test("df.slice()", () => {
    const df = $df.dataFrame({
        a: [[1, 2], [3, 4], [5, 6], [7, 8]]
    }).slice(1, 3);

    const res = df.select($df.col("a").arr.get(1).alias("second")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.second), [4, 6]);
});

test("Chaining .arr.get(0).arr.get(1)", () => {
    const df = $df.dataFrame({
        m: [[[10, 20], [30, 40]], [[50, 60]], []]
    }, { m: ObjectType });

    const res = df.select($df.col("m").arr.get(0).arr.get(1).alias("val")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.val), [20, 60, null]);
});

test("Default column name (no .alias())", () => {
    const df = $df.dataFrame({ a: [[10, 20]] });
    const res = df.select($df.col("a").arr.get(1));
    assertDeepEqual(res.columns, ["a"]);
    assertEqual((res.toDicts() as any[])[0].a, 20);
});

test("Integration with withColumns()", () => {
    const df = $df.dataFrame([
        { g: "x", a: [1, 2] },
        { g: "x", a: [3, 4] },
        { g: "y", a: [5, 6] }
    ], { g: ObjectType, a: ObjectType });

    const withRes = df.withColumns($df.col("a").arr.get(0).alias("first"));
    assertDeepEqual(withRes.toDict()["first"], [1, 3, 5]);
});

test("Integration with filter()", () => {
    const df = $df.dataFrame([
        { g: "x", a: [1, 2] },
        { g: "x", a: [3, 4] },
        { g: "y", a: [5, 6] }
    ], { g: ObjectType, a: ObjectType });

    const filtRes = df.filter($df.col("a").arr.get(0).gt(2)).toDicts() as any[];
    assertEqual(filtRes.length, 2);
});

test("Integration with .over()", () => {
    const df = $df.dataFrame([
        { g: "x", a: [1, 2] },
        { g: "x", a: [3, 4] },
        { g: "y", a: [5, 6] }
    ], { g: ObjectType, a: ObjectType });

    const overRes = df.select([
        $df.col("g"),
        $df.col("a").arr.get(0).sum().over("g").alias("g_sum")
    ]).toDicts() as any[];
    assertDeepEqual(overRes.map((r) => r.g_sum), [4, 4, 5]);
});

test("Integration with groupBy()", () => {
    const df = $df.dataFrame([
        { g: "x", a: [1, 2] },
        { g: "x", a: [3, 4] },
        { g: "y", a: [5, 6] }
    ], { g: ObjectType, a: ObjectType });

    const grpRes = df.groupBy("g").agg(
        $df.col("a").arr.get(1).sum().alias("second_sum")
    ).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(grpRes.map((r) => r.second_sum), [6, 6]);
});

test("Large array (100k+ elements)", () => {
    const big = Array.from({ length: 100_005 }, (_, i) => i);
    const df = $df.dataFrame({ a: [big] }, { a: ObjectType });
    const res = df.select([
        $df.col("a").arr.get(0).alias("first"),
        $df.col("a").arr.get(100_000).alias("mid"),
        $df.col("a").arr.get(-1).alias("last")
    ]).toDicts() as any[];

    assertEqual(res[0].first, 0);
    assertEqual(res[0].mid, 100_000);
    assertEqual(res[0].last, 100_004);
});

test("Dynamic BigInt column index", () => {
    const df = $df.dataFrame({
        a: [[10, 20, 30], [40, 50]],
        idx: [2n, -1n]
    }, { a: ObjectType, idx: ObjectType });
    const res = df.select($df.col("a").arr.get($df.col("idx")).alias("val")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.val), [30, 50]);
});

test("Dynamic NaN / Infinity / -Infinity index column", () => {
    const df = $df.dataFrame({
        a: [[10, 20], [10, 20], [10, 20]],
        idx: [NaN, Infinity, -Infinity]
    });
    const res = df.select($df.col("a").arr.get($df.col("idx")).alias("val")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.val), [10, null, null]);
});

test("nullOnOob: false with non-array / undefined row returns null", () => {
    const df = $df.dataFrame({ num: [42], undef: [undefined] as any[] });
    const res = df.select(
        $df.col("num").arr.get(0, false).alias("n"),
        $df.col("undef").arr.get(0, false).alias("u")
    ).toDicts() as any[];
    assertDeepEqual(res[0], { n: null, u: null });
});

test("nullOnOob: false with BigInt OOB index throws", () => {
    const df = $df.dataFrame({ a: [[10, 20]] });
    for (const badIdx of [10n, -10n]) {
        let threw = false;
        try {
            df.select($df.col("a").arr.get(badIdx, false).alias("v")).toDicts();
        } catch {
            threw = true;
        }
        if (!threw) throw new Error(`Expected throw for BigInt OOB index ${badIdx}`);
    }
});
