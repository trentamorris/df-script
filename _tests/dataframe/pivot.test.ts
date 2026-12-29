import { test } from "../testHelper";
import { DataFrame } from "df-script";

console.log("Running pivot tests...");

/** 1. Basic pivot */
test("1. Basic pivot", () => {

    const df = new DataFrame([
        { year: 2020, month: "Jan", sales: 100 },
        { year: 2020, month: "Feb", sales: 150 },
        { year: 2021, month: "Jan", sales: 200 },
        { year: 2021, month: "Feb", sales: 250 },
    ]);

    const dfPivoted = df.pivot({ index: "year", columns: "month", values: "sales" });

    if (dfPivoted.height !== 2) throw new Error(`Expected height 2, got ${dfPivoted.height}`);

    const collected = dfPivoted.toDicts();
    const y2020 = collected.find(r => r.year === 2020);
    const y2021 = collected.find(r => r.year === 2021);

    if (!y2020 || y2020.Jan !== 100 || y2020.Feb !== 150) throw new Error("2020 pivoted values mismatch");
    if (!y2021 || y2021.Jan !== 200 || y2021.Feb !== 250) throw new Error("2021 pivoted values mismatch");
});

/** 2. null index key — forms its own distinct row */
test("2. null index key — forms its own distinct row", () => {
    // Previously null hashed to "" which could merge it with other rows.
    // Now null → "v:null" so it is correctly isolated as its own pivot row.

    const dfNullIdx = new DataFrame([
        { grp: null, col: "A", val: 10 },
        { grp: null, col: "B", val: 20 },
        { grp: "X",  col: "A", val: 30 },
        { grp: "X",  col: "B", val: 40 },
    ]);

    const dfNullPivot = dfNullIdx.pivot({ index: "grp", columns: "col", values: "val" });
    if (dfNullPivot.height !== 2) throw new Error(`null index: expected 2 rows, got ${dfNullPivot.height}`);

    const pivotRows = dfNullPivot.toDicts() as any[];
    const nullRow = pivotRows.find(r => r.grp === null);
    const xRow    = pivotRows.find(r => r.grp === "X");

    if (!nullRow) throw new Error("null index row missing from pivot result");
    if (nullRow.A !== 10 || nullRow.B !== 20) throw new Error("null index row values wrong");
    if (!xRow || xRow.A !== 30 || xRow.B !== 40) throw new Error("'X' index row values wrong");
});

/** 3. null vs empty string index — distinct rows */
test("3. null vs empty string index — distinct rows", () => {
    // null → "v:null", "" → "s:" — must produce separate index rows.

    const dfMixedIdx = new DataFrame([
        { grp: null, col: "A", val: 1 },
        { grp: "",   col: "A", val: 2 },
    ]);

    const dfMixedPivot = dfMixedIdx.pivot({ index: "grp", columns: "col", values: "val" });
    if (dfMixedPivot.height !== 2) throw new Error("null and empty string index must be separate pivot rows");

    const mixedRows = dfMixedPivot.toDicts() as any[];
    const mNullRow  = mixedRows.find(r => r.grp === null);
    const mEmptyRow = mixedRows.find(r => r.grp === "");

    if (!mNullRow  || mNullRow.A  !== 1) throw new Error("null index pivot value wrong");
    if (!mEmptyRow || mEmptyRow.A !== 2) throw new Error("empty-string index pivot value wrong");
});

/** 4. null vs string "null" index — distinct rows */
test("4. null vs string \"null\" index — distinct rows", () => {
    // null → "v:null", "null" (string) → "s:null" — must not collide.

    const dfStrNull = new DataFrame([
        { grp: null,   col: "A", val: 5 },
        { grp: "null", col: "A", val: 6 },
    ]);

    const dfStrNullPivot = dfStrNull.pivot({ index: "grp", columns: "col", values: "val" });
    if (dfStrNullPivot.height !== 2) throw new Error("null and string 'null' index must be separate pivot rows");

    const strNullRows   = dfStrNullPivot.toDicts() as any[];
    const sNullRow      = strNullRows.find(r => r.grp === null);
    const sStrNullRow   = strNullRows.find(r => r.grp === "null");

    if (!sNullRow    || sNullRow.A    !== 5) throw new Error("null index pivot value wrong (vs string 'null')");
    if (!sStrNullRow || sStrNullRow.A !== 6) throw new Error("string 'null' index pivot value wrong");
});

/** 5. Multi-key index with partial nulls */
test("5. Multi-key index with partial nulls", () => {
    // (a=1, b=null) and (a=1, b=2) must be distinct index rows.

    const dfMulti = new DataFrame([
        { a: 1, b: null, col: "X", val: 10 },
        { a: 1, b: 2,    col: "X", val: 20 },
    ]);

    const dfMultiPivot = dfMulti.pivot({ index: ["a", "b"], columns: "col", values: "val" });
    if (dfMultiPivot.height !== 2) throw new Error("Multi-key: (1,null) and (1,2) should be distinct pivot rows");

    const multiRows = dfMultiPivot.toDicts() as any[];
    const nullIdx   = multiRows.find(r => r.a === 1 && r.b === null);
    const twoIdx    = multiRows.find(r => r.a === 1 && r.b === 2);

    if (!nullIdx || nullIdx.X !== 10) throw new Error("Multi-key null index pivot value wrong");
    if (!twoIdx  || twoIdx.X  !== 20) throw new Error("Multi-key (1,2) index pivot value wrong");
});

/** 6. Unmatched pivot cells filled with null */
test("6. Unmatched pivot cells filled with null", () => {
    // A pivot column that only exists for one index row should be null for others.

    const dfSparse = new DataFrame([
        { grp: "A", col: "X", val: 1 },
        { grp: "B", col: "Y", val: 2 },
    ]);

    const dfSparsePivot = dfSparse.pivot({ index: "grp", columns: "col", values: "val" });
    if (dfSparsePivot.height !== 2) throw new Error("Sparse pivot height mismatch");

    const sparseRows = dfSparsePivot.toDicts() as any[];
    const aRow = sparseRows.find(r => r.grp === "A");
    const bRow = sparseRows.find(r => r.grp === "B");

    if (!aRow || aRow.X !== 1 || aRow.Y !== null) throw new Error("Sparse pivot row A wrong");
    if (!bRow || bRow.Y !== 2 || bRow.X !== null) throw new Error("Sparse pivot row B wrong");
});

/** 7. Empty DataFrame pivot */
test("7. Empty DataFrame pivot", () => {
    const dfEmpty = new DataFrame([]);
    const dfEmptyPivot = dfEmpty.pivot({ index: "a", columns: "b", values: "c" });
    if (dfEmptyPivot.height !== 0 || dfEmptyPivot.width !== 0) {
        throw new Error("7. Empty DataFrame pivot failed");
    }
});

/** 8. Numeric and Date pivot column keys */
test("8. Numeric and Date pivot column keys", () => {
    const dfNumCols = new DataFrame([
        { grp: "item1", quarter: 1, amount: 100 },
        { grp: "item1", quarter: 2, amount: 200 },
        { grp: "item2", quarter: 1, amount: 300 },
    ]);
    const dfNumPivot = dfNumCols.pivot({ index: "grp", columns: "quarter", values: "amount" });
    if (dfNumPivot.height !== 2 || !dfNumPivot.columns.includes("1") || !dfNumPivot.columns.includes("2")) {
        throw new Error("8. Numeric column key pivot failed");
    }
    const numPivDicts = dfNumPivot.toDicts() as any[];
    const item2 = numPivDicts.find(r => r.grp === "item2");
    if (!item2 || item2["1"] !== 300 || item2["2"] !== null) {
        throw new Error("8. Numeric pivot values mismatch");
    }

    const d1 = new Date("2023-01-01T00:00:00.000Z");
    const d2 = new Date("2023-06-01T00:00:00.000Z");
    const dfDateCols = new DataFrame([
        { grp: "A", dt: d1, amount: 10 },
        { grp: "A", dt: d2, amount: 20 },
        { grp: "B", dt: d1, amount: 30 },
    ]);
    const dfDatePivot = dfDateCols.pivot({ index: "grp", columns: "dt", values: "amount" });
    const k1 = String(d1);
    const k2 = String(d2);
    if (dfDatePivot.height !== 2 || !dfDatePivot.columns.includes(k1) || !dfDatePivot.columns.includes(k2)) {
        throw new Error(`8. Date column key pivot failed: got columns ${dfDatePivot.columns.join(", ")}`);
    }
    const dateDicts = dfDatePivot.toDicts() as any[];
    const rowB = dateDicts.find(r => r.grp === "B");
    if (!rowB || rowB[k1] !== 30 || rowB[k2] !== null) {
        throw new Error("8. Date column key pivot values mismatch");
    }
});

/** 9. Multi-index with 3 columns and Date values */
test("9. Multi-index with 3 columns and Date values", () => {
    const d1 = new Date("2023-01-01");
    const d2 = new Date("2023-06-01");
    const dfMultiDate = new DataFrame([
        { org: "Acme", region: "US", dept: "HR", eventDate: d1 },
        { org: "Acme", region: "US", dept: "IT", eventDate: d2 },
        { org: "Acme", region: "EU", dept: "HR", eventDate: d2 },
    ]);
    const dfDatePivot = dfMultiDate.pivot({
        index: ["org", "region"],
        columns: "dept",
        values: "eventDate"
    });
    if (dfDatePivot.height !== 2 || dfDatePivot.width !== 4) {
        throw new Error(`9. Multi-index Date pivot shape mismatch: expected (2, 4), got ${dfDatePivot.shape}`);
    }
    const dateDicts = dfDatePivot.toDicts() as any[];
    const euRow = dateDicts.find(r => r.org === "Acme" && r.region === "EU");
    if (!euRow || euRow.HR !== d2 || euRow.IT !== null) {
        throw new Error("9. Date pivot cell values mismatch");
    }
});

/** 10. Single row DataFrame */
test("10. Single row DataFrame", () => {
    const df = new DataFrame([{ k: "only", c: "colA", v: 42 }]);
    const pivoted = df.pivot({ index: "k", columns: "c", values: "v" });
    if (pivoted.height !== 1 || pivoted.width !== 2) {
        throw new Error(`Expected shape (1, 2), got (${pivoted.height}, ${pivoted.width})`);
    }
    const rows = pivoted.toDicts() as any[];
    if (rows[0].k !== "only" || rows[0].colA !== 42) {
        throw new Error("Single row pivot values mismatch");
    }
});

/** 11. Duplicate (index, column) pairs — last value wins */
test("11. Duplicate (index, column) pairs — last value wins", () => {
    const df = new DataFrame([
        { idx: "A", col: "X", val: 1 },
        { idx: "A", col: "X", val: 2 },
        { idx: "A", col: "X", val: 3 },
    ]);
    const pivoted = df.pivot({ index: "idx", columns: "col", values: "val" });
    if (pivoted.height !== 1 || pivoted.width !== 2) {
        throw new Error(`Expected shape (1, 2), got (${pivoted.height}, ${pivoted.width})`);
    }
    const rows = pivoted.toDicts() as any[];
    if (rows[0].X !== 3) {
        throw new Error(`Expected last value 3, got ${rows[0].X}`);
    }
});

/** 12. Missing index column throws */
test("12. Missing index column throws", () => {
    const df = new DataFrame([{ a: 1, b: "x", c: 10 }]);
    let threw = false;
    try {
        df.pivot({ index: "nonexistent" as any, columns: "b", values: "c" });
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("Expected pivot to throw for missing index column");
});

/** 13. Missing pivot column throws */
test("13. Missing pivot column throws", () => {
    const df = new DataFrame([{ a: 1, b: "x", c: 10 }]);
    let threw = false;
    try {
        df.pivot({ index: "a", columns: "nonexistent" as any, values: "c" });
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("Expected pivot to throw for missing pivot column");
});

/** 14. Missing values column throws */
test("14. Missing values column throws", () => {
    const df = new DataFrame([{ a: 1, b: "x", c: 10 }]);
    let threw = false;
    try {
        df.pivot({ index: "a", columns: "b", values: "nonexistent" as any });
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("Expected pivot to throw for missing values column");
});

/** 15. Empty DataFrame does not throw even for missing column names */
test("15. Empty DataFrame does not throw even for missing column names", () => {
    const df = new DataFrame([]);
    const pivoted = df.pivot({ index: "missingIdx", columns: "missingCol", values: "missingVal" });
    if (pivoted.height !== 0 || pivoted.width !== 0) {
        throw new Error("Expected empty DataFrame with shape (0, 0)");
    }
});

/** 16. Special values in values column: NaN, Infinity, -Infinity, 0, -0, false, "" */
test("16. Special values in values column", () => {
    const dfNum = new DataFrame([
        { k: "row1", c: "nan", v: NaN },
        { k: "row1", c: "inf", v: Infinity },
        { k: "row1", c: "ninf", v: -Infinity },
        { k: "row1", c: "zero", v: 0 },
        { k: "row1", c: "negZero", v: -0 },
    ]);
    const rowNum = (dfNum.pivot({ index: "k", columns: "c", values: "v" }).toDicts() as any[])[0];
    if (!Number.isNaN(rowNum.nan)) throw new Error(`Expected NaN, got ${rowNum.nan}`);
    if (rowNum.inf !== Infinity) throw new Error(`Expected Infinity, got ${rowNum.inf}`);
    if (rowNum.ninf !== -Infinity) throw new Error(`Expected -Infinity, got ${rowNum.ninf}`);
    if (rowNum.zero !== 0) throw new Error(`Expected 0, got ${rowNum.zero}`);
    if (!Object.is(rowNum.negZero, -0)) throw new Error(`Expected -0, got ${rowNum.negZero}`);

    const dfBool = new DataFrame([{ k: "row1", c: "boolFalse", v: false }]);
    const rowBool = (dfBool.pivot({ index: "k", columns: "c", values: "v" }).toDicts() as any[])[0];
    if (rowBool.boolFalse !== false) throw new Error(`Expected false, got ${rowBool.boolFalse}`);

    const dfStr = new DataFrame([{ k: "row1", c: "emptyStr", v: "" }]);
    const rowStr = (dfStr.pivot({ index: "k", columns: "c", values: "v" }).toDicts() as any[])[0];
    if (rowStr.emptyStr !== "") throw new Error(`Expected empty string, got ${rowStr.emptyStr}`);
});

/** 17. Boolean pivot column keys */
test("17. Boolean pivot column keys", () => {
    const df = new DataFrame([
        { id: 1, flag: true, val: "yes" },
        { id: 1, flag: false, val: "no" },
        { id: 2, flag: true, val: "maybe" },
    ]);
    const pivoted = df.pivot({ index: "id", columns: "flag", values: "val" });
    if (!pivoted.columns.includes("true") || !pivoted.columns.includes("false")) {
        throw new Error(`Expected 'true' and 'false' columns, got ${pivoted.columns}`);
    }
    const rows = pivoted.toDicts() as any[];
    const r2 = rows.find(r => r.id === 2);
    if (!r2 || r2["true"] !== "maybe" || r2["false"] !== null) {
        throw new Error("Boolean pivot column values mismatch");
    }
});

/** 18. Unicode and special characters in column names and index values */
test("18. Unicode and special characters in column names and index values", () => {
    const df = new DataFrame([
        { grp: "café 🚀", col: "日本語", val: 10 },
        { grp: "café 🚀", col: "a.b/c:d e", val: 20 },
        { grp: "a\nb\tc", col: "日本語", val: 30 },
    ]);
    const pivoted = df.pivot({ index: "grp", columns: "col", values: "val" });
    if (pivoted.height !== 2 || pivoted.width !== 3) {
        throw new Error(`Expected shape (2, 3), got (${pivoted.height}, ${pivoted.width})`);
    }
    const rows = pivoted.toDicts() as any[];
    const cafe = rows.find(r => r.grp === "café 🚀");
    const nl = rows.find(r => r.grp === "a\nb\tc");
    if (!cafe || cafe["日本語"] !== 10 || cafe["a.b/c:d e"] !== 20) {
        throw new Error("Unicode/special char row mismatch");
    }
    if (!nl || nl["日本語"] !== 30 || nl["a.b/c:d e"] !== null) {
        throw new Error("Newline/tab index row mismatch");
    }
});

/** 19. All null values in values column */
test("19. All null values in values column", () => {
    const df = new DataFrame([
        { k: "a", c: "x", v: null },
        { k: "b", c: "y", v: null },
    ]);
    const pivoted = df.pivot({ index: "k", columns: "c", values: "v" });
    const rows = pivoted.toDicts() as any[];
    const a = rows.find(r => r.k === "a");
    const b = rows.find(r => r.k === "b");
    if (!a || a.x !== null || a.y !== null) throw new Error("Row a should be all null");
    if (!b || b.x !== null || b.y !== null) throw new Error("Row b should be all null");
});

/** 20. null and undefined in pivot column (normalized to null) */
test("20. null and undefined in pivot column", () => {
    const df = new DataFrame([
        { k: "a", c: null, v: 1 },
        { k: "a", c: undefined, v: 2 },
        { k: "a", c: "ok", v: 3 },
    ]);
    const pivoted = df.pivot({ index: "k", columns: "c", values: "v" });
    const row = (pivoted.toDicts() as any[])[0];
    if (row["null"] !== 2 || row["ok"] !== 3) {
        throw new Error(`Expected null->2 (undefined normalized to null, last wins), ok->3, got ${JSON.stringify(row)}`);
    }
});

/** 21. BigInt values in values column (preserved as stored by DataFrame) */
test("21. BigInt values in values column", () => {
    const big1 = BigInt("9007199254740993");
    const big2 = BigInt("123456789012345678901234567890");
    const df = new DataFrame([
        { k: "r1", c: "b1", v: big1 },
        { k: "r1", c: "b2", v: big2 },
    ]);
    const inputVals = (df.toDicts() as any[]).map(r => r.v);
    const pivoted = df.pivot({ index: "k", columns: "c", values: "v" });
    const row = (pivoted.toDicts() as any[])[0];
    // Note: DataFrame constructor stores big1 (9007199254740993n) accurately and coerces
    // out-of-range big2 (>64-bit) to null. pivot faithfully preserves the stored values.
    if (row.b1 !== inputVals[0] || row.b2 !== inputVals[1]) {
        throw new Error(`BigInt pivot values mismatch: expected (${inputVals[0]}, ${inputVals[1]}), got (${row.b1}, ${row.b2})`);
    }
    if (String(row.b1) !== String(big1)) {
        throw new Error(`BigInt pivot value b1 lost precision: got ${row.b1}`);
    }
});

/** 22. All rows share the same index key */
test("22. All rows share the same index key", () => {
    const df = new DataFrame([
        { k: "same", c: "c1", v: 10 },
        { k: "same", c: "c2", v: 20 },
        { k: "same", c: "c3", v: 30 },
    ]);
    const pivoted = df.pivot({ index: "k", columns: "c", values: "v" });
    if (pivoted.height !== 1 || pivoted.width !== 4) {
        throw new Error(`Expected shape (1, 4), got (${pivoted.height}, ${pivoted.width})`);
    }
    const row = (pivoted.toDicts() as any[])[0];
    if (row.k !== "same" || row.c1 !== 10 || row.c2 !== 20 || row.c3 !== 30) {
        throw new Error("Single-group pivot values mismatch");
    }
});

/** 23. All rows share the same pivot column value */
test("23. All rows share the same pivot column value", () => {
    const df = new DataFrame([
        { k: "r1", c: "only", v: 1 },
        { k: "r2", c: "only", v: 2 },
        { k: "r3", c: "only", v: 3 },
    ]);
    const pivoted = df.pivot({ index: "k", columns: "c", values: "v" });
    if (pivoted.height !== 3 || pivoted.width !== 2) {
        throw new Error(`Expected shape (3, 2), got (${pivoted.height}, ${pivoted.width})`);
    }
    const rows = pivoted.toDicts() as any[];
    if (rows[0].only !== 1 || rows[1].only !== 2 || rows[2].only !== 3) {
        throw new Error("Single pivot column values mismatch");
    }
});

/** 24. Preserves first-seen order of index rows and pivot columns */
test("24. Preserves first-seen order of index rows and pivot columns", () => {
    const df = new DataFrame([
        { k: "second", c: "Z", v: 1 },
        { k: "first", c: "A", v: 2 },
        { k: "second", c: "M", v: 3 },
        { k: "third", c: "A", v: 4 },
    ]);
    const pivoted = df.pivot({ index: "k", columns: "c", values: "v" });
    const cols = pivoted.columns;
    if (cols[0] !== "k" || cols[1] !== "Z" || cols[2] !== "A" || cols[3] !== "M") {
        throw new Error(`Unexpected column order: ${cols.join(", ")}`);
    }
    const keys = (pivoted.toDicts() as any[]).map(r => r.k);
    if (keys[0] !== "second" || keys[1] !== "first" || keys[2] !== "third") {
        throw new Error(`Unexpected row order: ${keys.join(", ")}`);
    }
});

/** 25. Multi-key index passed as 3-element array */
test("25. Multi-key index passed as 3-element array", () => {
    const df = new DataFrame([
        { a: "x", b: 1, c: true, col: "P", val: 100 },
        { a: "x", b: 1, c: false, col: "P", val: 200 },
        { a: "x", b: 1, c: true, col: "Q", val: 300 },
    ]);
    const pivoted = df.pivot({ index: ["a", "b", "c"], columns: "col", values: "val" });
    if (pivoted.height !== 2 || pivoted.width !== 5) {
        throw new Error(`Expected shape (2, 5), got (${pivoted.height}, ${pivoted.width})`);
    }
    const rows = pivoted.toDicts() as any[];
    const rTrue = rows.find(r => r.c === true);
    const rFalse = rows.find(r => r.c === false);
    if (!rTrue || rTrue.P !== 100 || rTrue.Q !== 300) throw new Error("rTrue mismatch");
    if (!rFalse || rFalse.P !== 200 || rFalse.Q !== null) throw new Error("rFalse mismatch");
});

/** 26. Pivot does not mutate the original DataFrame */
test("26. Pivot does not mutate the original DataFrame", () => {
    const df = new DataFrame([
        { k: "a", c: "x", v: 1 },
        { k: "b", c: "y", v: 2 },
    ]);
    const origCols = [...df.columns];
    const origHeight = df.height;
    const origDicts = JSON.stringify(df.toDicts());
    df.pivot({ index: "k", columns: "c", values: "v" });
    if (df.height !== origHeight || df.columns.join(",") !== origCols.join(",")) {
        throw new Error("Original DataFrame shape/columns mutated by pivot");
    }
    if (JSON.stringify(df.toDicts()) !== origDicts) {
        throw new Error("Original DataFrame cell values mutated by pivot");
    }
});

/** 27. Duplicate (index, column) where later value is null overwrites earlier non-null value */
test("27. Duplicate (index, column) with trailing null overwrites earlier value", () => {
    const df = new DataFrame([
        { k: "a", c: "x", v: 99 },
        { k: "a", c: "x", v: null },
    ]);
    const pivoted = df.pivot({ index: "k", columns: "c", values: "v" });
    const row = (pivoted.toDicts() as any[])[0];
    if (row.x !== null) {
        throw new Error(`Expected trailing null to overwrite 99, got ${row.x}`);
    }
});


/** 28. Cross-type collisions in index: literal "v:null" vs null */
test("28. Literal 'v:null' vs actual null in index", () => {
    const df = new DataFrame([
        { grp: null, col: "A", val: 1 },
        { grp: "v:null", col: "A", val: 2 },
    ]);
    const pivoted = df.pivot({ index: "grp", columns: "col", values: "val" });
    if (pivoted.height !== 2) {
        throw new Error(`Expected 2 rows for null vs 'v:null', got ${pivoted.height}`);
    }
    const rows = pivoted.toDicts() as any[];
    const nullRow = rows.find(r => r.grp === null);
    const litRow = rows.find(r => r.grp === "v:null");
    if (!nullRow || nullRow.A !== 1) throw new Error("null row mismatch");
    if (!litRow || litRow.A !== 2) throw new Error("'v:null' row mismatch");
});

/** 29. Composite-key delimiter injection (|, ,, :, \\0) */
test("29. Composite-key delimiter injection", () => {
    const delimiters = ["|", ",", ":", "\0"];
    for (const d of delimiters) {
        const df = new DataFrame([
            { a: `x${d}y`, b: "z", col: "C", val: 1 },
            { a: "x", b: `y${d}z`, col: "C", val: 2 },
        ]);
        const pivoted = df.pivot({ index: ["a", "b"], columns: "col", values: "val" });
        if (pivoted.height !== 2) {
            throw new Error(`Delimiter collision for ${JSON.stringify(d)}: expected 2 rows, got ${pivoted.height}`);
        }
    }
});

/** 30. Swapped multi-key order produces distinct rows */
test("30. Swapped multi-key order produces distinct rows", () => {
    const df = new DataFrame([
        { a: "x", b: "y", col: "C", val: 1 },
        { a: "y", b: "x", col: "C", val: 2 },
    ]);
    const pivoted = df.pivot({ index: ["a", "b"], columns: "col", values: "val" });
    if (pivoted.height !== 2) {
        throw new Error(`Expected 2 rows for swapped keys, got ${pivoted.height}`);
    }
    const rows = pivoted.toDicts() as any[];
    const r1 = rows.find(r => r.a === "x" && r.b === "y");
    const r2 = rows.find(r => r.a === "y" && r.b === "x");
    if (!r1 || r1.C !== 1 || !r2 || r2.C !== 2) {
        throw new Error("Swapped multi-key values mismatch");
    }
});

/** 31. Special numeric index keys: NaN groups together, 0 and -0 group together */
test("31. Special numeric index keys (NaN, 0 vs -0)", () => {
    const dfNaN = new DataFrame([
        { k: NaN, c: "A", v: 1 },
        { k: NaN, c: "B", v: 2 },
    ]);
    const pNaN = dfNaN.pivot({ index: "k", columns: "c", values: "v" });
    if (pNaN.height !== 1) throw new Error(`Expected NaN keys to group into 1 row, got ${pNaN.height}`);

    const dfZero = new DataFrame([
        { k: 0, c: "A", v: 10 },
        { k: -0, c: "B", v: 20 },
    ]);
    const pZero = dfZero.pivot({ index: "k", columns: "c", values: "v" });
    if (pZero.height !== 1) throw new Error(`Expected 0 and -0 to group into 1 row, got ${pZero.height}`);
    const row = (pZero.toDicts() as any[])[0];
    if (row.A !== 10 || row.B !== 20) throw new Error("0/-0 grouped values mismatch");
});

/** 32. Date index keys: same timestamp groups together, Invalid Date */
test("32. Date index keys (same timestamp & Invalid Date)", () => {
    const dfSame = new DataFrame([
        { d: new Date(1000), c: "A", v: 1 },
        { d: new Date(1000), c: "B", v: 2 },
    ]);
    const pSame = dfSame.pivot({ index: "d", columns: "c", values: "v" });
    if (pSame.height !== 1) throw new Error(`Expected identical Date timestamps to group into 1 row, got ${pSame.height}`);
    const rSame = (pSame.toDicts() as any[])[0];
    if (rSame.A !== 1 || rSame.B !== 2) throw new Error("Same timestamp Date row mismatch");

    const dfInv = new DataFrame([
        { d: new Date(NaN), c: "A", v: 5 },
        { d: new Date(NaN), c: "B", v: 6 },
    ]);
    const pInv = dfInv.pivot({ index: "d", columns: "c", values: "v" });
    if (pInv.height !== 1) throw new Error(`Expected Invalid Date rows to group into 1 row, got ${pInv.height}`);
});

/** 33. Distinct objects in index */
test("33. Distinct objects in index", () => {
    const df = new DataFrame([
        { obj: { id: 1 }, c: "A", v: 10 },
        { obj: { id: 2 }, c: "A", v: 20 },
    ]);
    const pivoted = df.pivot({ index: "obj", columns: "c", values: "v" });
    if (pivoted.height !== 2) {
        throw new Error(`Expected 2 distinct object index rows, got ${pivoted.height}`);
    }
});


/** 34. Prototype-property pivot column values */
test("34. Prototype-property pivot column values", () => {
    const df = new DataFrame([
        { k: "r1", c: "constructor", v: 2 },
        { k: "r1", c: "toString", v: 3 },
        { k: "r1", c: "valueOf", v: 4 },
        { k: "r1", c: "hasOwnProperty", v: 5 },
    ]);
    const pivoted = df.pivot({ index: "k", columns: "c", values: "v" });
    const row = (pivoted.toDicts() as any[])[0];
    if (row.constructor !== 2 || row.toString !== 3 || row.valueOf !== 4 || row.hasOwnProperty !== 5) {
        throw new Error(`Prototype-property pivot columns mismatch: ${JSON.stringify(row)}`);
    }
});

/** 35. Empty string as a pivot column value */
test("35. Empty string as a pivot column value", () => {
    const df = new DataFrame([
        { k: "a", c: "", v: 42 },
        { k: "b", c: "other", v: 7 },
    ]);
    const pivoted = df.pivot({ index: "k", columns: "c", values: "v" });
    if (!pivoted.columns.includes("")) {
        throw new Error(`Expected empty string column name in ${JSON.stringify(pivoted.columns)}`);
    }
    const rows = pivoted.toDicts() as any[];
    const rowA = rows.find(r => r.k === "a");
    if (!rowA || rowA[""] !== 42 || rowA.other !== null) {
        throw new Error("Empty string pivot column value mismatch");
    }
});

/** 36. Pivot column value equals index column name (last-write overwrites index) */
test("36. Pivot column value equals index column name", () => {
    const df = new DataFrame([
        { id: "r1", k: "id", v: 99 },
        { id: "r1", k: "other", v: 1 },
    ]);
    const pivoted = df.pivot({ index: "id", columns: "k", values: "v" });
    const row = (pivoted.toDicts() as any[])[0];
    // Documenting current behavior: pivot overwrites newColumns["id"] with null-filled value array.
    if (pivoted.height !== 1 || row.other !== 1) {
        throw new Error(`Unexpected result when pivot col collides with index: ${JSON.stringify(row)}`);
    }
});

/** 37. JS integer-like pivot column keys (10, 2, 1) */
test("37. JS integer-like pivot column keys (10, 2, 1)", () => {
    const df = new DataFrame([
        { k: "a", c: "10", v: 10 },
        { k: "a", c: "2", v: 2 },
        { k: "a", c: "1", v: 1 },
    ]);
    const pivoted = df.pivot({ index: "k", columns: "c", values: "v" });
    const row = (pivoted.toDicts() as any[])[0];
    if (row["10"] !== 10 || row["2"] !== 2 || row["1"] !== 1) {
        throw new Error(`Integer-like pivot column values mismatch: ${JSON.stringify(row)}`);
    }
    if (pivoted.width !== 4) {
        throw new Error(`Expected width 4, got ${pivoted.width}`);
    }
});


/** 38. Partial missing column in multi-key index throws */
test("38. Partial missing column in multi-key index throws", () => {
    const df = new DataFrame([{ a: 1, b: "x", c: 10 }]);
    let threw = false;
    try {
        df.pivot({ index: ["a", "nonexistent"] as any, columns: "b", values: "c" });
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("Expected pivot to throw for partial missing index column");
});

/** 39. Empty index array groups all rows into one row */
test("39. Empty index array", () => {
    const df = new DataFrame([
        { c: "X", v: 1 },
        { c: "Y", v: 2 },
    ]);
    const pivoted = df.pivot({ index: [], columns: "c", values: "v" });
    if (pivoted.height !== 1 || pivoted.width !== 2) {
        throw new Error(`Expected shape (1, 2) for empty index array, got (${pivoted.height}, ${pivoted.width})`);
    }
    const row = (pivoted.toDicts() as any[])[0];
    if (row.X !== 1 || row.Y !== 2) throw new Error("Empty index array values mismatch");
});

/** 40. Duplicate column inside index array */
test("40. Duplicate column inside index array", () => {
    const df = new DataFrame([
        { a: 1, b: "X", c: 10 },
        { a: 2, b: "Y", c: 20 },
    ]);
    const pivoted = df.pivot({ index: ["a", "a"], columns: "b", values: "c" });
    if (pivoted.height !== 2) {
        throw new Error(`Expected height 2 for duplicate index column, got ${pivoted.height}`);
    }
});

/** 41. Single-element array index matches string index */
test("41. Single-element array index matches string index", () => {
    const df = new DataFrame([
        { year: 2020, month: "Jan", sales: 100 },
        { year: 2021, month: "Feb", sales: 200 },
    ]);
    const pStr = df.pivot({ index: "year", columns: "month", values: "sales" });
    const pArr = df.pivot({ index: ["year"], columns: "month", values: "sales" });
    if (JSON.stringify(pStr.toDicts()) !== JSON.stringify(pArr.toDicts())) {
        throw new Error("Single-element array index should match string index");
    }
});

/** 42. Overlapping role arguments (columns === values) */
test("42. Overlapping role arguments (columns === values)", () => {
    const df = new DataFrame([
        { id: "r1", x: "A" },
        { id: "r2", x: "B" },
    ]);
    const pivoted = df.pivot({ index: "id", columns: "x", values: "x" });
    if (pivoted.height !== 2 || pivoted.width !== 3) {
        throw new Error(`Expected shape (2, 3), got (${pivoted.height}, ${pivoted.width})`);
    }
    const rows = pivoted.toDicts() as any[];
    if (rows[0].A !== "A" || rows[0].B !== null || rows[1].B !== "B" || rows[1].A !== null) {
        throw new Error(`columns===values mismatch: ${JSON.stringify(rows)}`);
    }
});

/** 43. 0-row DataFrame with defined columns */
test("43. 0-row DataFrame with defined columns", () => {
    const df = new DataFrame({ a: [], b: [], c: [] });
    const pivoted = df.pivot({ index: "a", columns: "b", values: "c" });
    if (pivoted.height !== 0 || pivoted.width !== 0) {
        throw new Error(`Expected (0, 0) for 0-row typed DataFrame, got (${pivoted.height}, ${pivoted.width})`);
    }
});

/** 44. Extra unused columns are dropped cleanly */
test("44. Extra unused columns are dropped cleanly", () => {
    const df = new DataFrame([
        { id: 1, col: "A", val: 10, extra1: "foo", extra2: 999 },
        { id: 1, col: "B", val: 20, extra1: "bar", extra2: 888 },
    ]);
    const pivoted = df.pivot({ index: "id", columns: "col", values: "val" });
    if (pivoted.width !== 3 || pivoted.columns.includes("extra1") || pivoted.columns.includes("extra2")) {
        throw new Error(`Unused columns were not dropped: ${pivoted.columns.join(", ")}`);
    }
});


/** 45. undefined in index is normalized to null */
test("45. undefined in index", () => {
    const df = new DataFrame([
        { grp: undefined, col: "A", val: 1 },
        { grp: null, col: "B", val: 2 },
    ]);
    const pivoted = df.pivot({ index: "grp", columns: "col", values: "val" });
    if (pivoted.height !== 1) {
        throw new Error(`Expected undefined and null in index to merge to 1 row, got ${pivoted.height}`);
    }
    const row = (pivoted.toDicts() as any[])[0];
    if (row.A !== 1 || row.B !== 2) throw new Error("undefined/null index row values mismatch");
});

/** 46. Trailing undefined in values overwrites earlier non-null value (as null) */
test("46. Trailing undefined in values overwrites earlier value", () => {
    const df = new DataFrame([
        { k: "a", c: "x", v: 42 },
        { k: "a", c: "x", v: undefined },
    ]);
    const pivoted = df.pivot({ index: "k", columns: "c", values: "v" });
    const row = (pivoted.toDicts() as any[])[0];
    if (row.x !== null) {
        throw new Error(`Expected trailing undefined (normalized to null) to overwrite 42, got ${row.x}`);
    }
});

/** 47. Output schema propagates value column type to pivoted columns */
test("47. Output schema propagates value column type", () => {
    const df = new DataFrame([
        { k: "a", c: "x", v: 10 },
        { k: "b", c: "y", v: 20 },
    ]);
    const pivoted = df.pivot({ index: "k", columns: "c", values: "v" });
    if (!pivoted.schema.x || !pivoted.schema.y) {
        throw new Error(`Expected schema entries for pivoted columns x and y, got ${JSON.stringify(pivoted.schema)}`);
    }
});

/** 48. Nested objects and arrays in values survive intact */
test("48. Nested objects and arrays in values survive intact", () => {
    const nestedObj = { inner: [1, 2, 3] };
    const dfObj = new DataFrame([{ k: "r1", c: "obj", v: nestedObj }]);
    const rowObj = (dfObj.pivot({ index: "k", columns: "c", values: "v" }).toDicts() as any[])[0];
    if (JSON.stringify(rowObj.obj) !== JSON.stringify(nestedObj)) {
        throw new Error(`Nested object corrupted: ${JSON.stringify(rowObj.obj)}`);
    }

    const nestedArr = ["a", "b", "c"];
    const dfArr = new DataFrame([{ k: "r1", c: "arr", v: nestedArr }]);
    const rowArr = (dfArr.pivot({ index: "k", columns: "c", values: "v" }).toDicts() as any[])[0];
    if (JSON.stringify(rowArr.arr) !== JSON.stringify(nestedArr)) {
        throw new Error(`Nested array corrupted: ${JSON.stringify(rowArr.arr)}`);
    }
});


/** 49. Wide pivot correctness test (200 unique pivot columns) */
test("49. Wide pivot correctness test (200 unique pivot columns)", () => {
    const n = 200;
    const ids = new Array(n);
    const cols = new Array(n);
    const vals = new Array(n);
    for (let i = 0; i < n; i++) {
        ids[i] = "row1";
        cols[i] = `c${i}`;
        vals[i] = i;
    }
    const df = new DataFrame({ id: ids, col: cols, val: vals });
    const pivoted = df.pivot({ index: "id", columns: "col", values: "val" });
    if (pivoted.height !== 1 || pivoted.width !== n + 1) {
        throw new Error(`Expected shape (1, ${n + 1}), got (${pivoted.height}, ${pivoted.width})`);
    }
    const row = (pivoted.toDicts() as any[])[0];
    if (row.c0 !== 0 || row[`c${n - 1}`] !== n - 1) {
        throw new Error("Wide pivot boundary values mismatch");
    }
});

console.log("✓ pivot tests passed!");
