import { $df, Object as ObjectType } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/splice.test.ts...");

/** 1. Basic arr.splice() on populated and null arrays */
{
const df = $df.dataFrame([
    { numbers: [1, 2, 3, 4, 5] },
    { numbers: null }
]);

const res = df.select([
    $df.col("numbers").arr.splice(1, 2, 99, 100).alias("spliced")
]).toDicts() as any[];

if (res[0].spliced[0] !== 1 || res[0].spliced[1] !== 99 || res[0].spliced[2] !== 100 || res[0].spliced[3] !== 4) {
    throw new Error("splice failed");
}
if (res[1].spliced !== null) throw new Error("null array splice failed");
}

/** 2. Pure deletion without deleteCount (deletes to end from start index) */
{
const df = $df.dataFrame([{ arr: [10, 20, 30, 40, 50] }], { arr: ObjectType });
const res = df.select([$df.col("arr").arr.splice(2).alias("delete_to_end")]).toDicts() as any[];
const r0 = res[0].delete_to_end;
if (r0.length !== 2 || r0[0] !== 10 || r0[1] !== 20) throw new Error("Edge 1 failed for row 0");
}

/** 3. Pure insertion (deleteCount = 0) */
{
const df = $df.dataFrame([{ arr: [10, 20, 30, 40, 50] }], { arr: ObjectType });
const res = df.select([$df.col("arr").arr.splice(1, 0, 999, 888).alias("pure_insertion")]).toDicts() as any[];
const r0 = res[0].pure_insertion;
if (r0.length !== 7 || r0[1] !== 999 || r0[2] !== 888 || r0[3] !== 20) throw new Error("Edge 2 failed for row 0");
}

/** 4. Negative start index (-2 from end) */
{
const df = $df.dataFrame([{ arr: [10, 20, 30, 40, 50] }], { arr: ObjectType });
const res = df.select([$df.col("arr").arr.splice(-2, 1, 777).alias("negative_start")]).toDicts() as any[];
const r0 = res[0].negative_start;
if (r0.length !== 5 || r0[3] !== 777 || r0[4] !== 50) throw new Error("Edge 3 failed for row 0");
}

/** 5. Start index exceeds array bounds (> length) */
{
const df = $df.dataFrame([{ arr: [10, 20, 30, 40, 50] }], { arr: ObjectType });
const res = df.select([$df.col("arr").arr.splice(100, 0, 999).alias("start_out_of_bounds")]).toDicts() as any[];
const r0 = res[0].start_out_of_bounds;
if (r0.length !== 6 || r0[5] !== 999) throw new Error("Edge 4 failed for row 0");
}

/** 6. Large negative start exceeding length (< -length) */
{
const df = $df.dataFrame([{ arr: [10, 20, 30, 40, 50] }], { arr: ObjectType });
const res = df.select([$df.col("arr").arr.splice(-100, 2, 111).alias("negative_start_oob")]).toDicts() as any[];
const r0 = res[0].negative_start_oob;
if (r0.length !== 4 || r0[0] !== 111 || r0[1] !== 30) throw new Error("Edge 5 failed for row 0");
}

/** 7. deleteCount larger than remaining length */
{
const df = $df.dataFrame([{ arr: [10, 20, 30, 40, 50] }], { arr: ObjectType });
const res = df.select([$df.col("arr").arr.splice(1, 999).alias("excess_delete_count")]).toDicts() as any[];
const r0 = res[0].excess_delete_count;
if (r0.length !== 1 || r0[0] !== 10) throw new Error("Edge 6 failed for row 0");
}

/** 8. Negative deleteCount (treated as 0) */
{
const df = $df.dataFrame([{ arr: [10, 20, 30, 40, 50] }], { arr: ObjectType });
const res = df.select([$df.col("arr").arr.splice(1, -5, 555).alias("negative_delete_count")]).toDicts() as any[];
const r0 = res[0].negative_delete_count;
if (r0.length !== 6 || r0[1] !== 555 || r0[2] !== 20) throw new Error("Edge 7 failed for row 0");
}

/** 9. Inserting scalar types including null, boolean, bigint, string */
{
const df = $df.dataFrame([{ arr: [10, 20, 30, 40, 50] }], { arr: ObjectType });
const res = df.select([$df.col("arr").arr.splice(0, 1, null, true, 42n, "test").alias("heterogeneous_insertion")]).toDicts() as any[];
const r0 = res[0].heterogeneous_insertion;
if (r0[0] !== null || r0[1] !== true || r0[2] !== 42n || r0[3] !== "test" || r0[4] !== 20) {
    throw new Error("Edge 8 failed for row 0");
}
}

/** 10. No-op splice (deleteCount = 0 and no items) */
{
const df = $df.dataFrame([{ arr: [10, 20, 30, 40, 50] }], { arr: ObjectType });
const res = df.select([$df.col("arr").arr.splice(0, 0).alias("noop_splice")]).toDicts() as any[];
const r0 = res[0].noop_splice;
if (r0.length !== 5 || r0[4] !== 50) throw new Error("Edge 9 failed for row 0");
}

/** 11. Empty array splice edge cases */
{
const df = $df.dataFrame([{ arr: [] }], { arr: ObjectType });
const res = df.select([
    $df.col("arr").arr.splice(2).alias("delete_to_end"),
    $df.col("arr").arr.splice(1, 0, 999, 888).alias("pure_insertion"),
    $df.col("arr").arr.splice(0, 0).alias("noop_splice")
]).toDicts() as any[];
if (res[0].delete_to_end.length !== 0) throw new Error("Empty array delete_to_end should be []");
if (res[0].pure_insertion.length !== 2 || res[0].pure_insertion[0] !== 999) throw new Error("Empty array pure_insertion failed");
if (res[0].noop_splice.length !== 0) throw new Error("Empty array noop failed");
}

/** 12. TypedArray (Uint8Array) splice */
{
const df = $df.dataFrame([{ arr: new Uint8Array([1, 2, 3]) }], { arr: ObjectType });
const res = df.select([$df.col("arr").arr.splice(1, 0, 999, 888).alias("pure_insertion")]).toDicts() as any[];
const r0 = res[0].pure_insertion;
if (!Array.isArray(r0) || r0.length !== 5 || r0[0] !== 1 || r0[1] !== 999) throw new Error("TypedArray pure_insertion failed");
}

/** 13. Array with heterogeneous element types (null, string, Date) */
{
const df = $df.dataFrame([{ arr: [null, "hello", new Date(1700000000000)] }], { arr: ObjectType });
const res = df.select([$df.col("arr").arr.splice(2).alias("delete_to_end")]).toDicts() as any[];
const r0 = res[0].delete_to_end;
if (r0.length !== 2 || r0[0] !== null || r0[1] !== "hello") throw new Error("Heterogeneous row delete_to_end failed");
}

/** 14. Null array preserves null across splice operations */
{
const df = $df.dataFrame([{ arr: null }], { arr: ObjectType });
const res = df.select([
    $df.col("arr").arr.splice(2).alias("delete_to_end"),
    $df.col("arr").arr.splice(1, 0, 999, 888).alias("pure_insertion"),
    $df.col("arr").arr.splice(0, 1, null, true, 42n, "test").alias("heterogeneous_insertion")
]).toDicts() as any[];
if (res[0].delete_to_end !== null) throw new Error("Null row delete_to_end must be null");
if (res[0].pure_insertion !== null) throw new Error("Null row pure_insertion must be null");
if (res[0].heterogeneous_insertion !== null) throw new Error("Null row heterogeneous_insertion must be null");
}
