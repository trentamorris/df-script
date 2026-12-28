import { test } from "../testHelper";
import { $df, DataFrame } from "df-script";

console.log("Running dataframe/unpivot.test.ts...");

/** 1. Basic unpivot */
test("1. Basic unpivot", () => {
    const df = new DataFrame([
        { id: 1, math: 90, science: 85 },
        { id: 2, math: 80, science: 95 }
    ]);

    const dfUnpivoted = df.unpivot({ idVars: "id", valueVars: ["math", "science"], varName: "subject", valueName: "score" });

    if (dfUnpivoted.height !== 4) {
        throw new Error(`Expected height 4, got ${dfUnpivoted.height}`);
    }

    const schema = dfUnpivoted.schema;
    if (schema.id === undefined || schema.subject === undefined || schema.score === undefined) {
        throw new Error("Schema keys missing on unpivot");
    }
    if (schema.subject.name !== "Utf8") {
        throw new Error(`Expected subject type Utf8, got ${schema.subject.name}`);
    }

    const collected = dfUnpivoted.toDicts();
    const row1math = collected.find(r => r.id === 1 && r.subject === "math");
    const row2sci = collected.find(r => r.id === 2 && r.subject === "science");

    if (!row1math || row1math.score !== 90) {
        throw new Error("Row 1 math score mismatch");
    }
    if (!row2sci || row2sci.score !== 95) {
        throw new Error("Row 2 science score mismatch");
    }
});

/** 2. varName / valueName colliding with an idVars column */
test("2. varName / valueName colliding with an idVars column", () => {
    const df = $df.dataFrame([
        { variable: "id1", a: 1, b: 2 },
        { variable: "id2", a: 3, b: 4 },
    ]);
    let threw = false;
    try {
        df.unpivot({ idVars: ["variable"], valueVars: ["a", "b"] });
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("Expected error when varName collides with idVars");
});

/** 3. Overlapping idVars & valueVars, and duplicate valueVars */
test("3. Overlapping idVars & valueVars, and duplicate valueVars", () => {
    const df = $df.dataFrame([{ id: 1, a: 10, b: 20 }]);
    const resOverlap = df.unpivot({ idVars: ["id", "a"], valueVars: ["a", "b"] }).toDicts() as any[];
    if (resOverlap.length !== 2) throw new Error(`Expected 2 rows on overlap, got ${resOverlap.length}`);

    const resDup = df.unpivot({ idVars: ["id"], valueVars: ["a", "a"] }).toDicts() as any[];
    if (resDup.length !== 2 && resDup.length !== 1) throw new Error("Unexpected row count for duplicate valueVars");
});

/** 4. Heterogeneous valueVars dtypes throw under strict inference */
test("4. Heterogeneous valueVars dtypes throw under strict inference", () => {
    const dt = new Date("2026-01-01T00:00:00Z");
    const df = $df.dataFrame([
        { id: 1, num: 42, str: "hi", big: 9007199254740993n, flag: true, dt },
    ]);
    let threw = false;
    try {
        df.unpivot({
            idVars: ["id"],
            valueVars: ["num", "str", "big", "flag", "dt"],
        });
    } catch (e) {
        threw = e instanceof TypeError;
    }
    if (!threw) throw new Error("Expected heterogeneous unpivot() to throw TypeError under strict inference");
});

/** 5. Explicit empty valueVars: [] */
test("5. Explicit empty valueVars: []", () => {
    const df = $df.dataFrame([{ id: 1, a: 10, b: 20 }]);
    const explicitEmpty = df.unpivot({ idVars: ["id"], valueVars: [] });
    if (explicitEmpty.toDicts().length !== 0) {
        throw new Error("Explicit valueVars: [] must return 0 rows");
    }
    if (explicitEmpty.columns.join(",") !== "id,variable,value") {
        throw new Error(`Expected schema [id, variable, value], got [${explicitEmpty.columns.join(", ")}]`);
    }
});

/** 6. Empty idVars: [] (melt entire DataFrame) */
test("6. Empty idVars: [] (melt entire DataFrame)", () => {
    const df = $df.dataFrame([
        { a: 1, b: 2 },
        { a: 3, b: 4 },
    ]);
    const res = df.unpivot({ idVars: [], valueVars: ["a", "b"] }).toDicts() as any[];
    if (res.length !== 4) throw new Error(`Expected 4 rows, got ${res.length}`);
    if (Object.keys(res[0]).length !== 2) throw new Error("Expected only variable and value columns");
});

/** 7. Empty 0-row DataFrame preserves output schema */
test("7. Empty 0-row DataFrame preserves output schema", () => {
    const df = $df.dataFrame({ id: [] as number[], a: [] as number[], b: [] as number[] });
    const out = df.unpivot({
        idVars: ["id"],
        valueVars: ["a", "b"],
        varName: "metric",
        valueName: "amount",
    });
    if (out.toDicts().length !== 0) throw new Error("Empty input must yield 0 rows");
    if (out.columns.join(",") !== "id,metric,amount") {
        throw new Error(`Expected schema [id, metric, amount], got [${out.columns.join(", ")}]`);
    }
});

/** 8. Null & undefined propagation in both idVars and valueVars */
test("8. Null & undefined propagation in both idVars and valueVars", () => {
    const df = $df.dataFrame([
        { id: null, a: null, b: 5 },
        { id: "x", a: undefined, b: null },
    ]);
    const res = df.unpivot({ idVars: ["id"], valueVars: ["a", "b"] }).toDicts() as any[];
    if (res.length !== 4) throw new Error("Null valueVars must not be silently dropped");
    const nullIdRows = res.filter(r => r.id === null);
    if (nullIdRows.length !== 2) throw new Error("Null idVar was not repeated across melted rows");
});

/** 9. Nested arrays and objects in valueVars throw under strict inference */
test("9. Nested arrays and objects in valueVars throw under strict inference", () => {
    const df = $df.dataFrame([
        { id: 1, tags: ["x", "y"], meta: { k: 1 } },
    ]);
    let threw = false;
    try {
        df.unpivot({ idVars: ["id"], valueVars: ["tags", "meta"] });
    } catch (e) {
        threw = e instanceof TypeError;
    }
    if (!threw) throw new Error("Expected mixed array/object unpivot() to throw TypeError under strict inference");
});

/** 10. Non-existent column names in idVars or valueVars throw */
test("10. Non-existent column names in idVars or valueVars throw", () => {
    const df = $df.dataFrame([{ id: 1, a: 10 }]);
    let threwId = false;
    let threwVal = false;
    try {
        df.unpivot({ idVars: ["missing" as any], valueVars: ["a"] });
    } catch {
        threwId = true;
    }
    try {
        df.unpivot({ idVars: ["id"], valueVars: ["missing" as any] });
    } catch {
        threwVal = true;
    }
    if (!threwId || !threwVal) throw new Error("Missing column in idVars or valueVars must throw");
});

/** 11. Reserved JS property names and empty string column names */
test("11. Reserved JS property names and empty string column names", () => {
    const df = $df.dataFrame({ "constructor": [1], "a.b": [10], "": [20] });
    const res = df.unpivot({
        idVars: ["constructor"],
        valueVars: ["a.b", ""],
    }).toDicts() as any[];
    if (res.length !== 2) throw new Error("Special column names broke unpivot");
    if (res[0].constructor !== 1) throw new Error("idVar named 'constructor' was corrupted");
    if (!res.some(r => r.variable === "" && r.value === 20)) {
        throw new Error("Empty-string valueVar name was lost");
    }
});

/** 12. Row-major ordering (all valueVars for row 0 before row 1) */
test("12. Row-major ordering (all valueVars for row 0 before row 1)", () => {
    const df = $df.dataFrame([
        { id: 1, a: "a1", b: "b1" },
        { id: 2, a: "a2", b: "b2" },
    ]);
    const res = df.unpivot({ idVars: "id", valueVars: ["a", "b"] }).toDicts() as any[];
    const order = res.map(r => `${r.id}:${r.variable}:${r.value}`).join(",");
    if (order !== "1:a:a1,1:b:b1,2:a:a2,2:b:b2") {
        throw new Error(`Unexpected row-major order: ${order}`);
    }
});

/** 13. TypedArray columns and output dtypes */
test("13. TypedArray columns and output dtypes", () => {
    const df = $df.dataFrame({
        id: new Int32Array([1, 2]),
        x: new Float64Array([1.5, 2.5]),
        y: new Float64Array([3.5, 4.5]),
    });
    const out = df.unpivot({ idVars: "id", valueVars: ["x", "y"] });
    if (out.height !== 4) throw new Error("TypedArray unpivot row count mismatch");
    if (out.schema.variable !== $df.Utf8) throw new Error(`Expected variable dtype Utf8, got ${out.schema.variable}`);
});
