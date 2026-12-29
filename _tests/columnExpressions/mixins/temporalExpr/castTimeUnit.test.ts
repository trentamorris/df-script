import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/castTimeUnit.test.ts...");

/** 1. castTimeUnit */
test("1. castTimeUnit", () => {
    const df = $df.dataFrame([
        { ts: "2026-05-20T10:00:00.123Z" },
        { ts: null }
    ], { ts: $df.Datetime });

    const res = df.withColumns($df.col("ts").dt.castTimeUnit("us").alias("ts_us")).toDicts() as any[];
    if (res[0].ts_us.getTime() !== new Date("2026-05-20T10:00:00.123Z").getTime()) throw new Error("castTimeUnit failed");
    if (res[1].ts_us !== null) throw new Error("castTimeUnit null failed");
});

/** 2. castTimeUnit handles undefined and Invalid Date as null */
test("2. castTimeUnit handles undefined and Invalid Date as null", () => {
    const df = $df.dataFrame([
        { ts: undefined },
        { ts: new Date("invalid") }
    ], { ts: $df.Datetime });

    const res = df.withColumns($df.col("ts").dt.castTimeUnit("ns").alias("ts_ns")).toDicts() as any[];
    if (res[0].ts_ns !== null) throw new Error(`Expected null for undefined, got ${res[0].ts_ns}`);
    if (res[1].ts_ns !== null) throw new Error(`Expected null for Invalid Date, got ${res[1].ts_ns}`);
});

/** 3. castTimeUnit supports ms, us, and ns while preserving timestamps */
test("3. castTimeUnit supports ms, us, and ns while preserving timestamps", () => {
    const df = $df.dataFrame([
        { ts: "1970-01-01T00:00:00.000Z" },
        { ts: "1969-12-31T23:59:59.500Z" },
        { ts: "2024-02-29T12:34:56.789Z" }
    ], { ts: $df.Datetime });

    const res = df.withColumns([
        $df.col("ts").dt.castTimeUnit("ms").alias("ts_ms"),
        $df.col("ts").dt.castTimeUnit("us").alias("ts_us"),
        $df.col("ts").dt.castTimeUnit("ns").alias("ts_ns")
    ]).toDicts() as any[];

    const expected = [0, -500, new Date("2024-02-29T12:34:56.789Z").getTime()];
    for (let i = 0; i < expected.length; i++) {
        if (res[i].ts_ms.getTime() !== expected[i]) throw new Error(`ms mismatch at row ${i}`);
        if (res[i].ts_us.getTime() !== expected[i]) throw new Error(`us mismatch at row ${i}`);
        if (res[i].ts_ns.getTime() !== expected[i]) throw new Error(`ns mismatch at row ${i}`);
    }
});

/** 4. castTimeUnit preserves year boundary and non-leap dates */
test("4. castTimeUnit preserves year boundary and non-leap dates", () => {
    const df = $df.dataFrame([
        { ts: "2023-01-01T00:00:00.000Z" },
        { ts: "2023-02-28T23:59:59.999Z" },
        { ts: "2023-12-31T23:59:59.999Z" }
    ], { ts: $df.Datetime });

    const res = df.withColumns($df.col("ts").dt.castTimeUnit("us").alias("ts_us")).toDicts() as any[];
    if (res[0].ts_us.toISOString() !== "2023-01-01T00:00:00.000Z") throw new Error("Jan 1 mismatch");
    if (res[1].ts_us.toISOString() !== "2023-02-28T23:59:59.999Z") throw new Error("2023-02-28 mismatch");
    if (res[2].ts_us.toISOString() !== "2023-12-31T23:59:59.999Z") throw new Error("Dec 31 mismatch");
});

/** 5. castTimeUnit on empty DataFrame */
test("5. castTimeUnit on empty DataFrame", () => {
    const df = $df.dataFrame([], { ts: $df.Datetime });
    const res = df.withColumns($df.col("ts").dt.castTimeUnit("us").alias("ts_us")).toDicts();
    if (res.length !== 0) throw new Error(`Expected 0 rows, got ${res.length}`);
});

/** 6. castTimeUnit on all-null column */
test("6. castTimeUnit on all-null column", () => {
    const df = $df.dataFrame([{ ts: null }, { ts: null }], { ts: $df.Datetime });
    const res = df.withColumns($df.col("ts").dt.castTimeUnit("ns").alias("ts_ns")).toDicts() as any[];
    if (res[0].ts_ns !== null || res[1].ts_ns !== null) throw new Error("Expected all nulls");
});

/** 7. castTimeUnit chaining with alias and withColumns */
test("7. castTimeUnit chaining with alias and withColumns", () => {
    const df = $df.dataFrame([{ ts: "2024-02-29T06:00:00.000Z" }], { ts: $df.Datetime });
    const res = df.withColumns([
        $df.col("ts").dt.castTimeUnit("us").alias("ts_us"),
        $df.col("ts").dt.castTimeUnit("ns").dt.year().alias("yr")
    ]).toDicts() as any[];
    if (res[0].ts_us.toISOString() !== "2024-02-29T06:00:00.000Z") throw new Error("Expected chained ts_us");
    if (res[0].yr !== 2024) throw new Error(`Expected yr 2024, got ${res[0].yr}`);
});
