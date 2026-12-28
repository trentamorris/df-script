import { test } from "../testHelper";
import { $df, ShapeError } from "df-script";

console.log("Running functions/data.test.ts...");

/** 1. From column dictionary */
test("1. From column dictionary", () => {
    const dfFromDict = $df.dataFrame({
        a: [1, 2, 3],
        b: ["x", "y", "z"]
    });
    if (dfFromDict.height !== 3 || dfFromDict.width !== 2) {
        throw new Error("$df.dataFrame() from column dict dimensions mismatch");
    }
});

/** 2. From row records array */
test("2. From row records array", () => {
    const dfFromRows = $df.dataFrame([
        { a: 10, b: "foo" },
        { a: 20, b: "bar" }
    ]);
    if (dfFromRows.height !== 2 || dfFromRows.width !== 2 || dfFromRows.toDicts()[1].b !== "bar") {
        throw new Error("$df.dataFrame() from row records failed");
    }
});

/** 3. With explicit schema on column dict */
test("3. With explicit schema on column dict", () => {
    const dfWithSchema = $df.dataFrame(
        { id: ["1", "2"], flag: [1, 0] },
        { id: $df.Int32, flag: $df.Boolean }
    );
    const rows = dfWithSchema.toDicts();
    if (rows[0].id !== 1 || rows[0].flag !== true || rows[1].id !== 2 || rows[1].flag !== false) {
        throw new Error("$df.dataFrame() with explicit schema coercion failed: " + JSON.stringify(rows));
    }
});

/** 4. With explicit generic type parameter <T> and row records + schema */
test("4. With explicit generic type parameter <T> and row records + schema", () => {
    interface UserRow {
        id: number;
        name: string;
        active?: boolean | null;
    }
    const typedDf = $df.dataFrame<UserRow>(
        [
            { id: 1, name: "Alice", active: true },
            { id: 2, name: "Bob" }
        ],
        { id: $df.Int32, name: $df.Utf8, active: $df.Boolean }
    );
    const typedRows = typedDf.toDicts();
    if (typedDf.height !== 2 || typedDf.width !== 3 || typedRows[1].active !== null) {
        throw new Error("$df.dataFrame<UserRow>() with sparse rows and schema failed: " + JSON.stringify(typedRows));
    }
});

/** 5. Empty row array returns 0x0 DataFrame */
test("5. Empty row array returns 0x0 DataFrame", () => {
    const emptyRowsDf = $df.dataFrame([]);
    if (emptyRowsDf.height !== 0 || emptyRowsDf.width !== 0) {
        throw new Error("$df.dataFrame([]) failed");
    }
});

/** 6. Empty column dictionary returns 0x0 DataFrame */
test("6. Empty column dictionary returns 0x0 DataFrame", () => {
    const emptyDictDf = $df.dataFrame({});
    if (emptyDictDf.height !== 0 || emptyDictDf.width !== 0) {
        throw new Error("$df.dataFrame({}) failed");
    }
});

/** 7. Empty row array with explicit schema returns 0-row DataFrame with schema columns */
test("7. Empty row array with explicit schema returns 0-row DataFrame with schema columns", () => {
    const emptySchemaDf = $df.dataFrame([], { a: $df.Int32, b: $df.Utf8 });
    if (emptySchemaDf.height !== 0 || emptySchemaDf.width !== 2 || emptySchemaDf.columns.length !== 2) {
        throw new Error("$df.dataFrame([], schema) failed");
    }
});

/** 8. TypedArray columns inside column dictionary */
test("8. TypedArray columns inside column dictionary", () => {
    const typedArrDf = $df.dataFrame({
        i32: new Int32Array([10, 20, 30]),
        f64: new Float64Array([1.5, 2.5, 3.5])
    });
    if (typedArrDf.height !== 3 || typedArrDf.item(2, "f64") !== 3.5) {
        throw new Error("$df.dataFrame() with TypedArray columns failed");
    }
});

/** 9. Mismatched column lengths in dictionary should throw ShapeError */
test("9. Mismatched column lengths in dictionary should throw ShapeError", () => {
    let threwShape = false;
    try {
        $df.dataFrame({ a: [1, 2], b: [1, 2, 3] });
    } catch (e) {
        if (e instanceof ShapeError) threwShape = true;
    }
    if (!threwShape) {
        throw new Error("Expected ShapeError for mismatched column lengths in $df.dataFrame()");
    }
});
