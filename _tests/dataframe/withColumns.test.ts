import { test } from "../testHelper";
import { DataFrame } from "df-script";
import { $df } from "df-script";

console.log("Running dataframe/withColumns.test.ts...");

const df = new DataFrame([
    { name: "Alice", age: 30 },
    { name: "Bob", age: 25 }
]);

/** 1. Add static values and expressions using a record */
test("1. Add static values and expressions using a record", () => {
    const dfWithRecord = df.withColumns({
        status: "active",
        doubleAge: $df.col("age").mul(2)
    });

    if (dfWithRecord.height !== 2) throw new Error("Expected height 2");

    const schemaRecord = dfWithRecord.schema;
    if (schemaRecord.status === undefined || schemaRecord.doubleAge === undefined) {
        throw new Error("New columns missing in schema from record input");
    }

    const collectedRecord = dfWithRecord.toDicts() as any[];
    if (
        collectedRecord[0].status !== "active" ||
        collectedRecord[0].doubleAge !== 60 ||
        collectedRecord[1].status !== "active" ||
        collectedRecord[1].doubleAge !== 50
    ) {
        throw new Error("Values mismatch from record input");
    }
});

/** 2. Add column using alias expression directly */
test("2. Add column using alias expression directly", () => {
    const dfWithExpr = df.withColumns(
        $df.col("age").add(5).alias("agePlusFive")
    );
    const schemaExpr = dfWithExpr.schema;
    if (schemaExpr.agePlusFive === undefined) {
        throw new Error("New column missing in schema from expression input");
    }
    const collectedExpr = dfWithExpr.toDicts() as any[];
    if (collectedExpr[0].agePlusFive !== 35 || collectedExpr[1].agePlusFive !== 30) {
        throw new Error("Values mismatch from expression input");
    }
});

/** 3. Multi-column modification via array ColumnExpr */
test("3. Multi-column modification via array ColumnExpr", () => {
    const dfMultiInput = new DataFrame([
        { name: "Alice", status: "active", age: 30 },
        { name: "Bob", status: "inactive", age: 25 }
    ]);

    const dfMultiOutput = dfMultiInput.withColumns(
        $df.col(["name", "status"]).str.toUpperCase()
    );

    const collectedMulti = dfMultiOutput.toDicts() as any[];
    if (
        collectedMulti[0].name !== "ALICE" ||
        collectedMulti[0].status !== "ACTIVE" ||
        collectedMulti[1].name !== "BOB" ||
        collectedMulti[1].status !== "INACTIVE"
    ) {
        throw new Error("Multi-column modification via array ColumnExpr failed");
    }
});

/** 4. Multiple variadic expressions */
test("4. Multiple variadic expressions", () => {
    const dfVariadic = df.withColumns(
        $df.col("age").add(1).alias("nextAge"),
        $df.lit("member").alias("role")
    );
    const collectedVariadic = dfVariadic.toDicts() as any[];
    if (
        collectedVariadic[0].nextAge !== 31 ||
        collectedVariadic[0].role !== "member" ||
        collectedVariadic[1].nextAge !== 26 ||
        collectedVariadic[1].role !== "member"
    ) {
        throw new Error("Variadic expressions in withColumns failed");
    }
});

/** 5. Array of expressions */
test("5. Array of expressions", () => {
    const dfArrayArgs = df.withColumns([
        $df.col("age").sub(1).alias("prevAge"),
        $df.col("name").str.toLowerCase().alias("lowerName")
    ]);
    const collectedArrayArgs = dfArrayArgs.toDicts() as any[];
    if (
        collectedArrayArgs[0].prevAge !== 29 ||
        collectedArrayArgs[0].lowerName !== "alice" ||
        collectedArrayArgs[1].prevAge !== 24 ||
        collectedArrayArgs[1].lowerName !== "bob"
    ) {
        throw new Error("Array of expressions in withColumns failed");
    }
});

/** 6. Overwriting an existing column (via alias and via record) */
test("6. Overwriting an existing column (via alias and via record)", () => {
    const dfOverwriteAlias = df.withColumns($df.col("age").mul(10).alias("age"));
    const collectedOverwriteAlias = dfOverwriteAlias.toDicts() as any[];
    if (collectedOverwriteAlias[0].age !== 300 || collectedOverwriteAlias[1].age !== 250) {
        throw new Error("Overwriting existing column via alias failed");
    }

    const dfOverwriteRecord = df.withColumns({ age: $df.col("age").add(100) });
    const collectedOverwriteRecord = dfOverwriteRecord.toDicts() as any[];
    if (collectedOverwriteRecord[0].age !== 130 || collectedOverwriteRecord[1].age !== 125) {
        throw new Error("Overwriting existing column via record failed");
    }
});

/** 7. Zero-argument withColumns preserves original schema and data */
test("7. Zero-argument withColumns preserves original schema and data", () => {
    const dfNoArgs = df.withColumns();
    if (dfNoArgs.height !== 2 || dfNoArgs.columns.length !== 2) {
        throw new Error("Zero-argument withColumns did not preserve DataFrame");
    }
});

/** 8. Mixing record and expression arguments */
test("8. Mixing record and expression arguments", () => {
    const dfMixed = df.withColumns(
        { tag: "v1" },
        $df.col("age").mul(2).alias("doubleAge")
    );
    const collectedMixed = dfMixed.toDicts() as any[];
    if (
        collectedMixed[0].tag !== "v1" ||
        collectedMixed[0].doubleAge !== 60 ||
        collectedMixed[1].tag !== "v1" ||
        collectedMixed[1].doubleAge !== 50
    ) {
        throw new Error("Mixing record and expression arguments in withColumns failed");
    }
});

/** 9. Literal expression and null values in record */
test("9. Literal expression and null values in record", () => {
    const dfLiterals = df.withColumns({
        score: $df.lit(100),
        empty: null
    });
    const collectedLiterals = dfLiterals.toDicts() as any[];
    if (
        collectedLiterals[0].score !== 100 ||
        collectedLiterals[0].empty !== null ||
        collectedLiterals[1].score !== 100 ||
        collectedLiterals[1].empty !== null
    ) {
        throw new Error("Literal and null values in withColumns record failed");
    }
});

/** 10. Empty DataFrame (height === 0) preserves 0 height and updates schema */
test("10. Empty DataFrame (height === 0) preserves 0 height and updates schema", () => {
    const dfEmpty = df.filter($df.lit(false)).withColumns({
        doubleAge: $df.col("age").mul(2),
        tag: "none"
    });
    if (dfEmpty.height !== 0 || dfEmpty.schema.doubleAge === undefined || dfEmpty.schema.tag === undefined) {
        throw new Error("Empty DataFrame withColumns failed");
    }
});

/** 11. Immutability: original DataFrame is not mutated */
test("11. Immutability: original DataFrame is not mutated", () => {
    const dfImmutableCheck = df.withColumns({ extra: 999 });
    if ((df.columns as string[]).includes("extra") || !dfImmutableCheck.columns.includes("extra")) {
        throw new Error("withColumns mutated original DataFrame");
    }
});

/** 12. Sequential chaining where later withColumns references earlier added column */
test("12. Sequential chaining where later withColumns references earlier added column", () => {
    const dfChained = df
        .withColumns({ step1: $df.col("age").add(10) })
        .withColumns({ step2: $df.col("step1").mul(2) });
    const collectedChained = dfChained.toDicts() as any[];
    if (collectedChained[0].step1 !== 40 || collectedChained[0].step2 !== 80) {
        throw new Error("Chained withColumns referencing newly added column failed");
    }
});

/** 13. Boolean comparison expression */
test("13. Boolean comparison expression", () => {
    const dfBool = df.withColumns({ isThirty: $df.col("age").eq(30) });
    const collectedBool = dfBool.toDicts() as any[];
    if (collectedBool[0].isThirty !== true || collectedBool[1].isThirty !== false) {
        throw new Error("Boolean comparison expression in withColumns failed");
    }
});

/** 14. Empty DataFrame (0 rows, 0 cols) adding static values and literals evaluates to 1 row */
test("14. Empty DataFrame (0 rows, 0 cols) adding static values and literals evaluates to 1 row", () => {
    const dfZero = new DataFrame([]);
    const res = dfZero.withColumns({ a: 1, b: $df.lit("x") });
    if (res.height !== 1 || res.width !== 2) {
        throw new Error(`Expected height 1 and width 2, got ${res.height}x${res.width}`);
    }
    if (res.schema.a === undefined || res.schema.b === undefined) {
        throw new Error("Expected schema to include newly added columns on 0x0 DataFrame");
    }
    const rows = res.toDicts() as any[];
    if (rows[0].a !== null || rows[0].b !== null) {
        throw new Error(`Expected { a: null, b: null }, got ${JSON.stringify(rows[0])}`);
    }
});

/** 15. Empty object and empty array arguments preserve original DataFrame */
test("15. Empty object and empty array arguments preserve original DataFrame", () => {
    const resObj = df.withColumns({});
    const resArr = df.withColumns([]);
    if (resObj.height !== 2 || resObj.width !== 2) {
        throw new Error("withColumns({}) did not preserve DataFrame");
    }
    if (resArr.height !== 2 || resArr.width !== 2) {
        throw new Error("withColumns([]) did not preserve DataFrame");
    }
    const rows = resObj.toDicts() as any[];
    if (rows[0].name !== "Alice" || rows[1].age !== 25) {
        throw new Error("withColumns({}) altered data");
    }
});

/** 16. Overwriting an existing column with a different dtype */
test("16. Overwriting an existing column with a different dtype", () => {
    const resStr = df.withColumns({ age: $df.col("name") });
    const rowsStr = resStr.toDicts() as any[];
    if (rowsStr[0].age !== "Alice" || rowsStr[1].age !== "Bob") {
        throw new Error(`Expected string ages, got ${JSON.stringify(rowsStr)}`);
    }
    const resNumToBool = df.withColumns({ age: $df.col("age").gt(26) });
    const rowsBool = resNumToBool.toDicts() as any[];
    if (rowsBool[0].age !== true || rowsBool[1].age !== false) {
        throw new Error(`Expected boolean ages, got ${JSON.stringify(rowsBool)}`);
    }
});

/** 17. Column order preservation when overwriting existing columns and appending new ones */
test("17. Column order preservation when overwriting existing columns and appending new ones", () => {
    const res = df.withColumns({
        name: $df.col("name").str.toUpperCase(),
        extra: 1
    });
    const cols = res.columns as string[];
    if (cols.join(",") !== "name,age,extra") {
        throw new Error(`Expected column order name,age,extra, got ${cols.join(",")}`);
    }
});

/** 18. Duplicate output column names / alias collisions (last one wins) */
test("18. Duplicate output column names / alias collisions (last one wins)", () => {
    const res = df.withColumns(
        $df.lit(1).alias("dup"),
        $df.lit(2).alias("dup"),
        $df.lit(3).alias("dup")
    );
    if (res.width !== 3) {
        throw new Error(`Expected width 3 after alias collision, got ${res.width}`);
    }
    const rows = res.toDicts() as any[];
    if (rows[0].dup !== 3 || rows[1].dup !== 3) {
        throw new Error(`Expected last alias value 3, got ${JSON.stringify(rows)}`);
    }
});

/** 19. Alias collision between record and trailing expression (last one wins) */
test("19. Alias collision between record and trailing expression (last one wins)", () => {
    const res = df.withColumns(
        { score: 10 },
        $df.lit(99).alias("score")
    );
    const rows = res.toDicts() as any[];
    if (rows[0].score !== 99 || rows[1].score !== 99) {
        throw new Error(`Expected trailing expression value 99, got ${JSON.stringify(rows)}`);
    }
});

/** 20. Expression referencing a newly added column in the same withColumns call throws */
test("20. Expression referencing a newly added column in the same withColumns call throws", () => {
    let threw = false;
    try {
        df.withColumns(
            $df.col("age").add(1).alias("a1"),
            $df.col("a1").mul(2).alias("a2")
        );
    } catch {
        threw = true;
    }
    if (!threw) {
        throw new Error("Expected referencing a newly added column in same withColumns to throw");
    }
});

/** 21. Expression referencing a non-existent column throws */
test("21. Expression referencing a non-existent column throws", () => {
    let threw = false;
    try {
        df.withColumns({ bad: $df.col("doesNotExist").add(1) });
    } catch {
        threw = true;
    }
    if (!threw) {
        throw new Error("Expected referencing non-existent column to throw");
    }
});

/** 22. Scalar broadcasting of undefined, NaN, -0, and Infinity */
test("22. Scalar broadcasting of undefined, NaN, -0, and Infinity", () => {
    const res = df.withColumns({
        u: undefined as any,
        nan: NaN,
        negZero: -0,
        inf: Infinity,
        negInf: -Infinity
    });
    const rows = res.toDicts() as any[];
    if (rows[0].u !== null && rows[0].u !== undefined) {
        throw new Error(`Expected null or undefined for u, got ${rows[0].u}`);
    }
    if (!Number.isNaN(rows[0].nan) && rows[0].nan !== null) {
        throw new Error(`Expected NaN or null for nan, got ${rows[0].nan}`);
    }
    if (rows[0].negZero !== 0) {
        throw new Error(`Expected 0/-0 for negZero, got ${rows[0].negZero}`);
    }
    if (rows[0].inf !== Infinity || rows[0].negInf !== -Infinity) {
        throw new Error(`Expected Infinity/-Infinity, got ${rows[0].inf}, ${rows[0].negInf}`);
    }
});

/** 23. Scalar broadcasting of BigInt, Date, boolean, and empty string */
test("23. Scalar broadcasting of BigInt, Date, boolean, and empty string", () => {
    const d = new Date("2025-01-01T00:00:00.000Z");
    const res = df.withColumns({
        big: BigInt(42),
        dt: d,
        flag: false,
        emptyStr: ""
    });
    const rows = res.toDicts() as any[];
    if (rows[0].big !== BigInt(42)) {
        throw new Error(`Expected BigInt 42, got ${rows[0].big}`);
    }
    if (!(rows[0].dt instanceof Date) || rows[0].dt.getTime() !== d.getTime()) {
        throw new Error(`Expected Date ${d.toISOString()}, got ${rows[0].dt}`);
    }
    if (rows[0].flag !== false || rows[1].flag !== false) {
        throw new Error("Expected boolean false broadcast");
    }
    if (rows[0].emptyStr !== "" || rows[1].emptyStr !== "") {
        throw new Error("Expected empty string broadcast");
    }
});

/** 24. All-null derived column via null and $df.lit(null) */
test("24. All-null derived column via null and $df.lit(null)", () => {
    const res = df.withColumns({
        n1: null,
        n2: $df.lit(null)
    });
    const rows = res.toDicts() as any[];
    if (rows[0].n1 !== null || rows[1].n1 !== null || rows[0].n2 !== null || rows[1].n2 !== null) {
        throw new Error(`Expected all nulls, got ${JSON.stringify(rows)}`);
    }
});

/** 25. Plain array in record is broadcast as an array literal to every row */
test("25. Plain array in record is broadcast as an array literal to every row", () => {
    const res = df.withColumns({ arr: [100, 200] });
    const rows = res.toDicts() as any[];
    if (
        !Array.isArray(rows[0].arr) ||
        rows[0].arr[0] !== 100 ||
        rows[0].arr[1] !== 200 ||
        !Array.isArray(rows[1].arr) ||
        rows[1].arr[0] !== 100 ||
        rows[1].arr[1] !== 200
    ) {
        throw new Error(`Expected broadcast array [100, 200], got ${JSON.stringify(rows)}`);
    }
});

/** 26. TypedArray in record is broadcast as a literal value to every row */
test("26. TypedArray in record is broadcast as a literal value to every row", () => {
    const res = df.withColumns({
        i32: new Int32Array([7, 8]),
        f64: new Float64Array([1.5, 2.5])
    });
    const rows = res.toDicts() as any[];
    if (
        rows[0].i32[0] !== 7 ||
        rows[0].i32[1] !== 8 ||
        rows[1].i32[0] !== 7 ||
        rows[0].f64[0] !== 1.5 ||
        rows[1].f64[1] !== 2.5
    ) {
        throw new Error(`Expected broadcast TypedArray values, got ${JSON.stringify(rows)}`);
    }
});

/** 27. Plain array of mismatched length is also broadcast as an array literal */
test("27. Plain array of mismatched length is also broadcast as an array literal", () => {
    const res = df.withColumns({ badArr: [1, 2, 3] });
    const rows = res.toDicts() as any[];
    if (rows[0].badArr.length !== 3 || rows[1].badArr.length !== 3) {
        throw new Error(`Expected broadcast array of length 3, got ${JSON.stringify(rows)}`);
    }
});

/** 28. TypedArray of mismatched length is also broadcast as a literal value */
test("28. TypedArray of mismatched length is also broadcast as a literal value", () => {
    const res = df.withColumns({ badTyped: new Int32Array([1, 2, 3, 4]) });
    const rows = res.toDicts() as any[];
    if (rows[0].badTyped.length !== 4 || rows[1].badTyped.length !== 4) {
        throw new Error(`Expected broadcast TypedArray of length 4, got ${JSON.stringify(rows)}`);
    }
});

/** 29. Special column names: empty string maps to *literal* and unicode keys are preserved */
test("29. Special column names: empty string maps to *literal* and unicode keys are preserved", () => {
    const res = df.withColumns({
        "": "emptyKey",
        "日本語": 123,
        "café": true,
        "🚀": "rocket"
    });
    const rows = res.toDicts() as any[];
    if (
        rows[0]["*literal*"] !== "emptyKey" ||
        rows[0]["日本語"] !== 123 ||
        rows[0]["café"] !== true ||
        rows[0]["🚀"] !== "rocket"
    ) {
        throw new Error(`Special column names failed: ${JSON.stringify(rows[0])}`);
    }
});

/** 30. Prototype-property column names: constructor and toString */
test("30. Prototype-property column names: constructor and toString", () => {
    const res = df.withColumns(
        $df.lit("ctor").alias("constructor"),
        $df.lit("tostr").alias("toString")
    );
    const cols = res.columns as string[];
    if (!cols.includes("constructor") || !cols.includes("toString")) {
        throw new Error(`Missing prototype-property column names in ${cols.join(",")}`);
    }
    const rows = res.toDicts() as any[];
    if (rows[0].constructor !== "ctor" || rows[0].toString !== "tostr") {
        throw new Error(`Prototype-property values mismatch: ${JSON.stringify(rows[0])}`);
    }
});

/** 31. Column name __proto__ via alias expression is safely ignored */
test("31. Column name __proto__ via alias expression is safely ignored", () => {
    const res = df.withColumns($df.lit("safe").alias("__proto__"));
    const cols = res.columns as string[];
    if (cols.includes("__proto__") || cols.join(",") !== "name,age") {
        throw new Error(`Expected __proto__ to be ignored and columns name,age, got ${cols.join(",")}`);
    }
});

/** 32. Deeply chained withColumns calls */
test("32. Deeply chained withColumns calls", () => {
    const res = df
        .withColumns({ c1: $df.col("age").add(1) })
        .withColumns({ c2: $df.col("c1").add(1) })
        .withColumns({ c3: $df.col("c2").add(1) })
        .withColumns({ c4: $df.col("c3").add(1) })
        .withColumns({ c5: $df.col("c4").add(1) });
    const rows = res.toDicts() as any[];
    if (rows[0].c5 !== 35 || rows[1].c5 !== 30) {
        throw new Error(`Expected c5 values 35, 30, got ${rows[0].c5}, ${rows[1].c5}`);
    }
});

/** 33. Overwriting a column using itself and another column */
test("33. Overwriting a column using itself and another column", () => {
    const dfNum = new DataFrame([
        { a: 10, b: 3 },
        { a: 20, b: 5 }
    ]);
    const res = dfNum.withColumns({
        a: $df.col("a").add($df.col("b"))
    });
    const rows = res.toDicts() as any[];
    if (rows[0].a !== 13 || rows[1].a !== 25 || rows[0].b !== 3 || rows[1].b !== 5) {
        throw new Error(`Expected 13, 25, got ${JSON.stringify(rows)}`);
    }
});

/** 34. Non-mutation of original DataFrame data values when overwriting a column */
test("34. Non-mutation of original DataFrame data values when overwriting a column", () => {
    df.withColumns({ age: 0, name: "OVERWRITTEN" });
    const rows = df.toDicts() as any[];
    if (rows[0].age !== 30 || rows[1].age !== 25 || rows[0].name !== "Alice" || rows[1].name !== "Bob") {
        throw new Error(`Original DataFrame data was mutated: ${JSON.stringify(rows)}`);
    }
});

/** 35. Empty DataFrame with schema (0 rows, non-zero cols) adding derived and literal columns */
test("35. Empty DataFrame with schema (0 rows, non-zero cols) adding derived and literal columns", () => {
    const dfEmptyWithSchema = df.slice(0, 0);
    const res = dfEmptyWithSchema.withColumns({
        doubled: $df.col("age").mul(2),
        note: "empty"
    });
    if (res.height !== 0 || res.width !== 4) {
        throw new Error(`Expected 0x4, got ${res.height}x${res.width}`);
    }
    if (res.schema.doubled === undefined || res.schema.note === undefined) {
        throw new Error("Expected new columns in schema for empty DataFrame");
    }
});

/** 36. Wide withColumns adding 50 columns at once */
test("36. Wide withColumns adding 50 columns at once", () => {
    const spec: Record<string, any> = {};
    for (let i = 0; i < 50; i++) {
        spec[`col_${i}`] = i;
    }
    const res = df.withColumns(spec);
    if (res.width !== 52) {
        throw new Error(`Expected width 52, got ${res.width}`);
    }
    const rows = res.toDicts() as any[];
    if (rows[0].col_0 !== 0 || rows[0].col_49 !== 49) {
        throw new Error("Wide withColumns values mismatch");
    }
});


