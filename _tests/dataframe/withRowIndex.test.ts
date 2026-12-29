import { test } from "../testHelper";
import { $df, DataFrame, DataTypeRegistry } from "df-script";

console.log("Running dataframe/withRowIndex.test.ts...");

const df = new DataFrame([
    { name: "Alice", age: 30 },
    { name: "Bob", age: 25 },
    { name: "Charlie", age: 35 }
]);

/** 1. Basic usage: defaults to "index" and offset 0 */
test("1. Basic usage: defaults to \"index\" and offset 0", () => {
    const dfIndex = df.withRowIndex();
    if (dfIndex.height !== 3) throw new Error("Expected height 3");
    const schemaIndex = dfIndex.schema;
    if (schemaIndex.index === undefined) throw new Error("Expected index column in schema");
    const colsIndex = dfIndex.columns;
    if (colsIndex[0] !== "index" || colsIndex[1] !== "name" || colsIndex[2] !== "age") {
        throw new Error(`Unexpected column order: ${JSON.stringify(colsIndex)}`);
    }
    const dictsIndex = dfIndex.toDicts() as any[];
    if (dictsIndex[0].index !== 0 || dictsIndex[1].index !== 1 || dictsIndex[2].index !== 2) {
        throw new Error("Incorrect index values");
    }
});

/** 2. Custom name and custom offset */
test("2. Custom name and custom offset", () => {
    const dfOffset = df.withRowIndex("row_nr", 10);
    const colsOffset = dfOffset.columns;
    if (colsOffset[0] !== "row_nr") throw new Error("Expected custom name 'row_nr'");
    const dictsOffset = dfOffset.toDicts() as any[];
    if (dictsOffset[0].row_nr !== 10 || dictsOffset[1].row_nr !== 11 || dictsOffset[2].row_nr !== 12) {
        throw new Error("Incorrect offset index values");
    }
});

/** 3. Overwriting existing column */
test("3. Overwriting existing column", () => {
    const dfOverwrite = df.withRowIndex("name", 1);
    const colsOverwrite = dfOverwrite.columns;
    if (colsOverwrite[0] !== "name" || colsOverwrite[1] !== "age") {
        throw new Error(`Expected overridden column first and others preserved, got: ${JSON.stringify(colsOverwrite)}`);
    }
    const dictsOverwrite = dfOverwrite.toDicts() as any[];
    if (dictsOverwrite[0].name !== 1 || dictsOverwrite[1].name !== 2 || dictsOverwrite[2].name !== 3) {
        throw new Error("Expected name column to be overwritten with row numbers starting from 1");
    }
});

/** 4. Preserves UInt32 schema dtype and exact index values */
test("4. Preserves UInt32 schema dtype and exact index values", () => {
    const res = df.withRowIndex("idx", 0);
    if (res.schema.idx !== DataTypeRegistry.UInt32) {
        throw new Error(`Expected UInt32 schema, got ${String(res.schema.idx)}`);
    }
    const col = res.toArray("idx");
    if (!Array.isArray(col) || col[0] !== 0 || col[1] !== 1 || col[2] !== 2) {
        throw new Error(`Expected [0, 1, 2], got ${JSON.stringify(col)}`);
    }
});

/** 5. Overwriting existing non-first column updates schema to UInt32 */
test("5. Overwriting existing non-first column updates schema to UInt32", () => {
    const res = df.withRowIndex("age", 5);
    if (res.schema.age !== DataTypeRegistry.UInt32) {
        throw new Error(`Expected overwritten age schema to be UInt32, got ${String(res.schema.age)}`);
    }
    if (res.columns[0] !== "age" || res.columns[1] !== "name") {
        throw new Error(`Unexpected column order: ${JSON.stringify(res.columns)}`);
    }
    const rows = res.toDicts() as any[];
    if (rows[0].age !== 5 || rows[1].age !== 6 || rows[2].age !== 7) {
        throw new Error(`Unexpected overwritten values: ${JSON.stringify(rows)}`);
    }
});

/** 6. Empty 0-row DataFrame with schema retains UInt32 index schema */
test("6. Empty 0-row DataFrame with schema retains UInt32 index schema", () => {
    const emptyDf = new DataFrame({ a: [], b: [] });
    const schemaBefore = emptyDf.schema;
    const res = emptyDf.withRowIndex("idx", 10);
    if (res.height !== 0 || res.width !== 3) {
        throw new Error(`Expected 0x3, got ${res.height}x${res.width}`);
    }
    if (res.schema.idx !== DataTypeRegistry.UInt32) {
        throw new Error(`Expected UInt32 schema on 0-row DF, got ${String(res.schema.idx)}`);
    }
    if (JSON.stringify(res.columns) !== JSON.stringify(["idx", "a", "b"])) {
        throw new Error(`Expected ["idx", "a", "b"], got ${JSON.stringify(res.columns)}`);
    }
    if (res.toArray("idx").length !== 0) {
        throw new Error(`Expected empty idx array, got length ${res.toArray("idx").length}`);
    }
    if (res.schema.a !== schemaBefore.a || res.schema.b !== schemaBefore.b) {
        throw new Error(`Expected a/b schemas to survive, got ${JSON.stringify(res.schema)}`);
    }
});

/** 7. Single-row DataFrame */
test("7. Single-row DataFrame", () => {
    const single = new DataFrame([{ x: "only" }]);
    const res = single.withRowIndex("i", 42);
    if (res.height !== 1 || res.schema.i !== DataTypeRegistry.UInt32) {
        throw new Error(`Unexpected single-row result: height=${res.height}, schema=${String(res.schema.i)}`);
    }
    const rows = res.toDicts() as any[];
    if (rows[0].i !== 42 || rows[0].x !== "only") {
        throw new Error(`Unexpected single-row values: ${JSON.stringify(rows[0])}`);
    }
});

/** 8. Does not mutate original DataFrame */
test("8. Does not mutate original DataFrame", () => {
    const snapshot = JSON.stringify(df.toDicts());
    const colsBefore = [...df.columns];
    const schemaBefore = { ...df.schema };
    const res = df.withRowIndex("idx", 0);
    if (JSON.stringify(df.columns) !== JSON.stringify(colsBefore)) {
        throw new Error("Original DataFrame columns were mutated");
    }
    if (JSON.stringify(df.toDicts()) !== snapshot) {
        throw new Error("Original DataFrame values were mutated");
    }
    if (df.schema.name !== schemaBefore.name || df.schema.age !== schemaBefore.age || df.schema.idx !== undefined) {
        throw new Error("Original DataFrame schema was mutated");
    }
    const resNames = res.toArray("name") as any[];
    resNames[0] = "MUTATED";
    if ((df.toArray("name") as any[])[0] !== "Alice") {
        throw new Error("Mutating res.toArray('name') leaked back into original df");
    }
});

/** 9. Chaining withRowIndex twice preserves both UInt32 columns */
test("9. Chaining withRowIndex twice preserves both UInt32 columns", () => {
    const res = df.withRowIndex("i1", 0).withRowIndex("i2", 100);
    if (res.width !== 4) {
        throw new Error(`Expected width 4, got ${res.width}`);
    }
    if (res.columns[0] !== "i2" || res.columns[1] !== "i1") {
        throw new Error(`Unexpected chained column order: ${JSON.stringify(res.columns)}`);
    }
    if (res.schema.i1 !== DataTypeRegistry.UInt32 || res.schema.i2 !== DataTypeRegistry.UInt32) {
        throw new Error("Expected both chained index columns to have UInt32 schema");
    }
    const rows = res.toDicts() as any[];
    if (
        rows[0].i1 !== 0 || rows[1].i1 !== 1 || rows[2].i1 !== 2 ||
        rows[0].i2 !== 100 || rows[1].i2 !== 101 || rows[2].i2 !== 102 ||
        rows[0].name !== "Alice" || rows[1].name !== "Bob" || rows[2].name !== "Charlie" ||
        rows[0].age !== 30 || rows[1].age !== 25 || rows[2].age !== 35
    ) {
        throw new Error(`Unexpected chained values: ${JSON.stringify(rows)}`);
    }
});

/** 10. Large offset near UInt32 range */
test("10. Large offset near UInt32 range", () => {
    const base = 4294967293;
    const res = df.withRowIndex("idx", base);
    if (res.schema.idx !== DataTypeRegistry.UInt32) {
        throw new Error(`Expected UInt32 schema, got ${String(res.schema.idx)}`);
    }
    const rows = res.toDicts() as any[];
    if (rows[0].idx !== base || rows[1].idx !== base + 1 || rows[2].idx !== base + 2) {
        throw new Error(`Unexpected large offset values: ${JSON.stringify(rows)}`);
    }
});

/** 11. Overflowing UInt32 max (4294967294, 4294967295, 4294967296) clamps at 4294967295 */
test("11. Overflowing UInt32 max (4294967294, 4294967295, 4294967296) clamps at 4294967295", () => {
    const UINT32_MAX = 4294967295;
    for (const base of [4294967294, 4294967295, 4294967296]) {
        const res = df.withRowIndex("idx", base);
        const col = res.toArray("idx") as number[];
        const e0 = Math.min(UINT32_MAX, base);
        const e1 = Math.min(UINT32_MAX, base + 1);
        const e2 = Math.min(UINT32_MAX, base + 2);
        if (col.length !== 3 || col[0] !== e0 || col[1] !== e1 || col[2] !== e2) {
            throw new Error(`Unexpected overflow values for base=${base}: ${JSON.stringify(col)}`);
        }
    }
});

/** 12. Negative offsets (-1, -10) clamp to 0 under UInt32 */
test("12. Negative offsets (-1, -10) clamp to 0 under UInt32", () => {
    const cases: Array<[number, number[]]> = [
        [-1, [0, 0, 1]],
        [-10, [0, 0, 0]]
    ];
    for (const [offset, expected] of cases) {
        const res = df.withRowIndex("idx", offset);
        const col = res.toArray("idx") as number[];
        if (JSON.stringify(col) !== JSON.stringify(expected)) {
            throw new Error(`Unexpected negative offset values for offset=${offset}: ${JSON.stringify(col)}`);
        }
    }
});

/** 13. Non-integer, -0, and non-finite offsets truncate/clamp under UInt32 */
test("13. Non-integer, -0, and non-finite offsets truncate/clamp under UInt32", () => {
    const cases: Array<[number, number[]]> = [
        [1.5, [1, 2, 3]],
        [0.9, [0, 1, 2]],
        [-0, [0, 1, 2]],
        [NaN, [0, 0, 0]],
        [Infinity, [0, 0, 0]],
        [-Infinity, [0, 0, 0]]
    ];
    for (const [offset, expected] of cases) {
        const res = df.withRowIndex("idx", offset);
        const col = res.toArray("idx") as number[];
        if (JSON.stringify(col) !== JSON.stringify(expected)) {
            throw new Error(`Unexpected values for offset=${String(offset)}: ${JSON.stringify(col)}`);
        }
    }
});

/** 14. Explicit undefined arguments */
test("14. Explicit undefined arguments", () => {
    const res1 = df.withRowIndex(undefined, 5);
    if (res1.columns[0] !== "index") {
        throw new Error(`Expected default name 'index', got ${JSON.stringify(res1.columns)}`);
    }
    const col1 = res1.toArray("index") as number[];
    if (col1[0] !== 5 || col1[1] !== 6 || col1[2] !== 7) {
        throw new Error(`Expected [5, 6, 7], got ${JSON.stringify(col1)}`);
    }

    const res2 = df.withRowIndex("i", undefined);
    if (res2.columns[0] !== "i") {
        throw new Error(`Expected name 'i', got ${JSON.stringify(res2.columns)}`);
    }
    const col2 = res2.toArray("i") as number[];
    if (col2[0] !== 0 || col2[1] !== 1 || col2[2] !== 2) {
        throw new Error(`Expected [0, 1, 2], got ${JSON.stringify(col2)}`);
    }
});

/** 15. Invalid runtime types for name and offset */
test("15. Invalid runtime types for name and offset", () => {
    const resNullName = df.withRowIndex(null as any, 0);
    if (resNullName.columns[0] !== "*literal*") {
        throw new Error(`Unexpected column name for null: ${JSON.stringify(resNullName.columns)}`);
    }
    const resNumName = df.withRowIndex(123 as any, 0);
    if (resNumName.columns[0] !== "name") {
        throw new Error(`Unexpected column name for 123: ${JSON.stringify(resNumName.columns)}`);
    }

    const offsetCases: Array<[any, number[]]> = [
        ["5", [50, 51, 52]],
        [null, [0, 1, 2]],
        [{}, [0, 0, 0]]
    ];
    for (const [badOffset, expected] of offsetCases) {
        const res = df.withRowIndex("idx", badOffset);
        const col = res.toArray("idx") as any[];
        if (JSON.stringify(col) !== JSON.stringify(expected)) {
            throw new Error(`Unexpected values for badOffset=${String(badOffset)}: ${JSON.stringify(col)}`);
        }
    }
});

/** 16. 0x0 DataFrame */
test("16. 0x0 DataFrame", () => {
    const empty = new DataFrame([]);
    const res = empty.withRowIndex("idx", 0);
    if (res.height !== 0 || res.width !== 1) {
        throw new Error(`Expected 0x1, got ${res.height}x${res.width}`);
    }
    if (res.columns[0] !== "idx") {
        throw new Error(`Expected ['idx'], got ${JSON.stringify(res.columns)}`);
    }
    if (res.schema.idx !== DataTypeRegistry.UInt32) {
        throw new Error(`Expected UInt32 schema, got ${String(res.schema.idx)}`);
    }
    if (res.toArray("idx").length !== 0) {
        throw new Error(`Expected empty idx array`);
    }
});

/** 17. 0-row DataFrame overwriting an existing column */
test("17. 0-row DataFrame overwriting an existing column", () => {
    const empty = new DataFrame({ a: [], b: [] });
    const res = empty.withRowIndex("b", 5);
    if (res.height !== 0 || res.width !== 2) {
        throw new Error(`Expected 0x2, got ${res.height}x${res.width}`);
    }
    if (JSON.stringify(res.columns) !== JSON.stringify(["b", "a"])) {
        throw new Error(`Expected ["b", "a"], got ${JSON.stringify(res.columns)}`);
    }
    if (res.schema.b !== DataTypeRegistry.UInt32) {
        throw new Error(`Expected UInt32 schema for overwritten b, got ${String(res.schema.b)}`);
    }
});

/** 18. Overwriting a middle column */
test("18. Overwriting a middle column", () => {
    const mid = new DataFrame({ a: [10, 20], b: ["x", "y"], c: [true, false] });
    const res = mid.withRowIndex("b", 1);
    if (JSON.stringify(res.columns) !== JSON.stringify(["b", "a", "c"])) {
        throw new Error(`Expected ["b", "a", "c"], got ${JSON.stringify(res.columns)}`);
    }
    if (res.schema.b !== DataTypeRegistry.UInt32) {
        throw new Error(`Expected UInt32 schema for b, got ${String(res.schema.b)}`);
    }
    const col = res.toArray("b") as number[];
    if (col[0] !== 1 || col[1] !== 2) {
        throw new Error(`Expected [1, 2], got ${JSON.stringify(col)}`);
    }
});

/** 19. Overwriting default "index" column when "index" is at position 2 */
test("19. Overwriting default \"index\" column when \"index\" is at position 2", () => {
    const withIdx = new DataFrame({ a: [10, 20], b: [30, 40], index: ["x", "y"] });
    const res = withIdx.withRowIndex();
    if (JSON.stringify(res.columns) !== JSON.stringify(["index", "a", "b"])) {
        throw new Error(`Expected ["index", "a", "b"], got ${JSON.stringify(res.columns)}`);
    }
    if (res.schema.index !== DataTypeRegistry.UInt32) {
        throw new Error(`Expected UInt32 schema for index, got ${String(res.schema.index)}`);
    }
    const col = res.toArray("index") as number[];
    if (col[0] !== 0 || col[1] !== 1) {
        throw new Error(`Expected [0, 1], got ${JSON.stringify(col)}`);
    }
});

/** 20. Chaining with the same column name */
test("20. Chaining with the same column name", () => {
    const res = df.withRowIndex("idx", 0).withRowIndex("idx", 100);
    if (res.width !== 3 || res.columns[0] !== "idx") {
        throw new Error(`Expected width 3 with idx first, got width=${res.width}, cols=${JSON.stringify(res.columns)}`);
    }
    const col = res.toArray("idx") as number[];
    if (col[0] !== 100 || col[1] !== 101 || col[2] !== 102) {
        throw new Error(`Expected [100, 101, 102], got ${JSON.stringify(col)}`);
    }
});

/** 21. Prototype-property names */
test("21. Prototype-property names", () => {
    const protoRes = df.withRowIndex("__proto__", 1);
    if (JSON.stringify(protoRes.columns) !== JSON.stringify(["name", "age"])) {
        throw new Error(`Expected __proto__ to be filtered out, got ${JSON.stringify(protoRes.columns)}`);
    }

    const safeNames = ["constructor", "toString", "hasOwnProperty"];
    for (const name of safeNames) {
        const res = df.withRowIndex(name, 1);
        if (res.columns[0] !== name) {
            throw new Error(`Expected column '${name}' first, got ${JSON.stringify(res.columns)}`);
        }
        const col = res.toArray(name) as number[];
        if (col[0] !== 1 || col[1] !== 2 || col[2] !== 3) {
            throw new Error(`Expected [1, 2, 3] for '${name}', got ${JSON.stringify(col)}`);
        }
    }
});

/** 22. Empty string and unicode/special characters as column name */
test("22. Empty string and unicode/special characters as column name", () => {
    const emptyRes = df.withRowIndex("", 7);
    if ((emptyRes.columns as string[])[0] !== "*literal*") {
        throw new Error(`Expected '' to fall back to '*literal*', got ${JSON.stringify(emptyRes.columns)}`);
    }
    const emptyCol = emptyRes.toArray("*literal*" as any) as number[];
    if (emptyCol[0] !== 7 || emptyCol[1] !== 8 || emptyCol[2] !== 9) {
        throw new Error(`Expected [7, 8, 9] for '*literal*', got ${JSON.stringify(emptyCol)}`);
    }

    const names = ["日本語", "café 🚀", "a.b,c", "a\nb"];
    for (const name of names) {
        const res = df.withRowIndex(name, 7);
        if (res.columns[0] !== name) {
            throw new Error(`Expected column '${name}' first, got ${JSON.stringify(res.columns)}`);
        }
        const col = res.toArray(name) as number[];
        if (col[0] !== 7 || col[1] !== 8 || col[2] !== 9) {
            throw new Error(`Expected [7, 8, 9] for '${name}', got ${JSON.stringify(col)}`);
        }
    }
});

/** 23. After .slice(...), .filter(...), and .sort(...) */
test("23. After .slice(...), .filter(...), and .sort(...)", () => {
    const sliced = df.slice(1, 3).withRowIndex("idx", 0);
    if (JSON.stringify(sliced.toArray("idx")) !== JSON.stringify([0, 1])) {
        throw new Error(`Unexpected idx after slice: ${JSON.stringify(sliced.toArray("idx"))}`);
    }

    const filtered = df.filter($df.col("age").ge(30)).withRowIndex("idx", 10);
    if (JSON.stringify(filtered.toArray("idx")) !== JSON.stringify([10, 11])) {
        throw new Error(`Unexpected idx after filter: ${JSON.stringify(filtered.toArray("idx"))}`);
    }

    const sorted = df.sort({ by: "age" }).withRowIndex("idx", 0);
    if (JSON.stringify(sorted.toArray("idx")) !== JSON.stringify([0, 1, 2])) {
        throw new Error(`Unexpected idx after sort: ${JSON.stringify(sorted.toArray("idx"))}`);
    }
    if ((sorted.toArray("name") as string[])[0] !== "Bob") {
        throw new Error(`Expected Bob first after sort by age, got ${JSON.stringify(sorted.toArray("name"))}`);
    }
});

/** 24. TypedArray-backed sibling column (Int32Array) with nulls */
test("24. TypedArray-backed sibling column (Int32Array) with nulls", () => {
    const typed = new DataFrame({
        vals: new Int32Array([10, 20, 30]),
        opt: [1, null, 3]
    });
    const res = typed.withRowIndex("idx", 0);
    if (res.columns[0] !== "idx" || res.height !== 3) {
        throw new Error(`Unexpected shape/cols: ${JSON.stringify(res.columns)}`);
    }
    if (JSON.stringify(res.toArray("idx")) !== JSON.stringify([0, 1, 2])) {
        throw new Error(`Unexpected idx values: ${JSON.stringify(res.toArray("idx"))}`);
    }
    const opt = res.toArray("opt");
    if (opt[0] !== 1 || opt[1] !== null || opt[2] !== 3) {
        throw new Error(`Unexpected opt values: ${JSON.stringify(opt)}`);
    }
});

/** 25. Downstream expression check (filter with col("idx").ge(1)) */
test("25. Downstream expression check (filter with col('idx').ge(1))", () => {
    const res = df.withRowIndex("idx", 0).filter($df.col("idx").ge(1));
    if (res.height !== 2) {
        throw new Error(`Expected height 2 after filter, got ${res.height}`);
    }
    if (JSON.stringify(res.toArray("idx")) !== JSON.stringify([1, 2])) {
        throw new Error(`Expected [1, 2], got ${JSON.stringify(res.toArray("idx"))}`);
    }
});

/** 26. Large-scale DataFrame (100,000 rows) */
test("26. Large-scale DataFrame (100,000 rows)", () => {
    const n = 100000;
    const vals = new Int32Array(n);
    const large = new DataFrame({ v: vals });
    const res = large.withRowIndex("idx", 0);
    if (res.height !== n) {
        throw new Error(`Expected height ${n}, got ${res.height}`);
    }
    const col = res.toArray("idx") as number[];
    if (col[0] !== 0 || col[50000] !== 50000 || col[n - 1] !== n - 1) {
        throw new Error(`Unexpected large-scale values: first=${col[0]}, mid=${col[50000]}, last=${col[n - 1]}`);
    }
});
