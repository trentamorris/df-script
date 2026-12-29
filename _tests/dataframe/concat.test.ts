import { test } from "../testHelper";
import { DataFrame } from "df-script";
import { $df } from "df-script";

console.log("Running dataframe/concat.test.ts...");

const df1 = new DataFrame([{ id: 1, name: "Alice" }]);
const df2 = new DataFrame([{ id: 2, name: "Bob" }]);

/** 1. Vertical Concat (Top-Level) */
test("1. Vertical Concat (Top-Level)", () => {
    const dfVert = $df.concat([df1, df2], { how: "vertical" });
    if (dfVert.height !== 2) throw new Error("Vertical concat height mismatch");
    const collectedVert = dfVert.toDicts();
    if (collectedVert[1].name !== "Bob") throw new Error("Vertical concat value mismatch");
});

/** 2. Horizontal Concat (Instance-Level, verifying that 'this' is prepended) */
test("2. Horizontal Concat (Instance-Level, verifying that 'this' is prepended)", () => {
    const df3 = new DataFrame([{ age: 25 }]);
    const dfHoriz = df1.concat([df3], { how: "horizontal" });
    if (dfHoriz.height !== 1) throw new Error("Horizontal concat height mismatch");
    const collectedHoriz = dfHoriz.toDicts() as any[];
    if (collectedHoriz[0].age !== 25 || collectedHoriz[0].name !== "Alice") {
        throw new Error("Horizontal concat values mismatch");
    }
});

/** 3. Diagonal Concat (Top-Level) */
test("3. Diagonal Concat (Top-Level)", () => {
    const df4 = new DataFrame([{ age: 30, city: "Paris" }]);
    const dfDiag = $df.concat([df1, df4], { how: "diagonal" });
    if (dfDiag.height !== 2) throw new Error("Diagonal concat height mismatch");
    const collectedDiag = dfDiag.toDicts() as any[];
    if (collectedDiag[0].age !== null || collectedDiag[1].name !== null || collectedDiag[1].city !== "Paris") {
        throw new Error("Diagonal concat values mismatch");
    }
});

/** 4. Horizontal Concat Strictness: strict true throws on height mismatch */
test("4. Horizontal Concat Strictness: strict true throws on height mismatch", () => {
    const dfHorizShort = new DataFrame([{ val: "X" }]);
    const dfHorizTall = new DataFrame([{ other: 10 }, { other: 20 }]);

    let didThrow = false;
    try {
        $df.concat([dfHorizShort, dfHorizTall], { how: "horizontal", horizontal: { strict: true } });
    } catch (e: any) {
        if (e.message.includes("Row count mismatch")) {
            didThrow = true;
        }
    }
    if (!didThrow) throw new Error("Expected horizontal strict check to throw on height mismatch");
});

/** 5. Horizontal Concat Strictness: strict false pads shorter DataFrame with null */
test("5. Horizontal Concat Strictness: strict false pads shorter DataFrame with null", () => {
    const dfHorizShort = new DataFrame([{ val: "X" }]);
    const dfHorizTall = new DataFrame([{ other: 10 }, { other: 20 }]);

    const dfHorizPadded = $df.concat([dfHorizShort, dfHorizTall], { how: "horizontal", horizontal: { strict: false } });
    if (dfHorizPadded.height !== 2) throw new Error("Padded horizontal concat should have height of tallest DataFrame");
    const collectedHorizPadded = dfHorizPadded.toDicts() as any[];
    if (collectedHorizPadded[0].val !== "X" || collectedHorizPadded[0].other !== 10) {
        throw new Error("Padded horizontal concat row 0 mismatch");
    }
    if (collectedHorizPadded[1].val !== null || collectedHorizPadded[1].other !== 20) {
        throw new Error("Padded horizontal concat row 1 mismatch");
    }
});

/** 6. Generalized concat with single DataFrame */
test("6. Generalized concat with single DataFrame", () => {
    const dfGen1 = $df.concat(df1);
    if (dfGen1.height !== 1 || dfGen1.toDicts()[0].name !== "Alice") {
        throw new Error("Generalized concat with single DataFrame failed");
    }
});

/** 7. Generalized instance horizontal concat with single DataFrame */
test("7. Generalized instance horizontal concat with single DataFrame", () => {
    const dfGen2 = df1.concat($df.dataFrame({ age: [25] }), { how: "horizontal" });
    if (dfGen2.height !== 1 || (dfGen2.toDicts() as any[])[0].age !== 25) {
        throw new Error("Generalized instance concat with DataFrame failed");
    }
});

/** 8. Generalized instance vertical concat with single DataFrame */
test("8. Generalized instance vertical concat with single DataFrame", () => {
    const dfGen3 = df1.concat($df.dataFrame([{ id: 2, name: "Bob" }]), { how: "vertical" });
    if (dfGen3.height !== 2 || dfGen3.toDicts()[1].name !== "Bob") {
        throw new Error("Generalized instance concat with DataFrame failed");
    }
});

/** 9. Generalized top-level diagonal concat with different schemas */
test("9. Generalized top-level diagonal concat with different schemas", () => {
    const dfGen4 = $df.concat([df1, $df.dataFrame({ id: [2], score: [99.5] })], { how: "diagonal" });
    if (dfGen4.height !== 2) throw new Error("Generalized top-level diagonal concat height mismatch");
    const rows = dfGen4.toDicts() as any[];
    if (rows[0].id !== 1 || rows[0].name !== "Alice" || rows[0].score !== null) {
        throw new Error("Generalized diagonal concat row 0 mismatch");
    }
    if (rows[1].id !== 2 || rows[1].name !== null || rows[1].score !== 99.5) {
        throw new Error("Generalized diagonal concat row 1 mismatch");
    }
});

/** 10. Defensive verification: concat(null) throws */
test("10. Defensive verification: concat(null) throws", () => {
    let threw = false;
    try {
        $df.concat(null as any);
    } catch (e: any) {
        if (e.message.includes("cannot be null or undefined")) threw = true;
    }
    if (!threw) throw new Error("Expected concat(null) to throw");
});

/** 11. Defensive verification: concat([df, null]) throws */
test("11. Defensive verification: concat([df, null]) throws", () => {
    let threw = false;
    try {
        $df.concat([df1, null as any]);
    } catch (e: any) {
        if (e.name === "DataFrameError" && e.message.includes("index 1") && e.message.includes("expected DataFrame")) threw = true;
    }
    if (!threw) throw new Error("Expected concat([df, null]) to throw DataFrameError at index 1");
});

/** 12. Defensive verification: non-DataFrame array element throws */
test("12. Defensive verification: non-DataFrame array element throws", () => {
    let threw = false;
    try {
        $df.concat([{ a: [1] } as any]);
    } catch (e: any) {
        if (e.name === "DataFrameError" && e.message.includes("index 0") && e.message.includes("expected DataFrame")) threw = true;
    }
    if (!threw) throw new Error("Expected non-DataFrame item to throw DataFrameError at index 0");
});

/** 13. Defensive verification: invalid input type throws */
test("13. Defensive verification: invalid input type throws", () => {
    let threw = false;
    try {
        $df.concat("invalid" as any);
    } catch (e: any) {
        if (e.message.includes("expected DataFrame")) threw = true;
    }
    if (!threw) throw new Error("Expected invalid input type to throw");
});

// --- Complex Edge Cases & Robustness ---

/** 14. TypedArray vs Non-TypedArray Vertical Concatenation */
test("14. TypedArray vs Non-TypedArray Vertical Concatenation", () => {
    const dfTyped1 = new DataFrame({
        a: new Int32Array([10, 20]),
        b: ["x", "y"]
    });
    const dfTyped2 = new DataFrame({
        a: new Int32Array([30, 40]),
        b: ["z", "w"]
    });
    const dfTypedConcat = $df.concat([dfTyped1, dfTyped2], { how: "vertical" });
    if (dfTypedConcat.height !== 4) throw new Error("Typed vertical concat height mismatch");
    const collectedTyped = dfTypedConcat.toDicts();
    if (collectedTyped[0].a !== 10 || collectedTyped[3].a !== 40 || collectedTyped[3].b !== "w") {
        throw new Error("Typed vertical concat values mismatch");
    }
});

/** 15. Mixed TypedArray and Nullable / Standard Array Vertical Concatenation */
test("15. Mixed TypedArray and Nullable / Standard Array Vertical Concatenation", () => {
    const dfTyped1 = new DataFrame({
        a: new Int32Array([10, 20]),
        b: ["x", "y"]
    });
    const dfTypedWithNull = new DataFrame({
        a: [50, null],
        b: ["m", "n"]
    });
    const dfMixedConcat = $df.concat([dfTyped1, dfTypedWithNull], { how: "vertical" });
    if (dfMixedConcat.height !== 4) throw new Error("Mixed vertical concat height mismatch");
    const collectedMixed = dfMixedConcat.toDicts();
    if (collectedMixed[2].a !== 50 || collectedMixed[3].a !== null) {
        throw new Error("Mixed typed/null vertical concat values mismatch");
    }
});

/** 16. Multiple Empty DataFrames Interspersed with Non-Empty DataFrames */
test("16. Multiple Empty DataFrames Interspersed with Non-Empty DataFrames", () => {
    const dfEmpty1 = new DataFrame({ a: [] as number[], b: [] as string[] });
    const dfEmpty2 = new DataFrame({ a: [] as number[], b: [] as string[] });
    const dfNonEmpty = new DataFrame({ a: [100], b: ["first"] });
    const dfInterspersed = $df.concat([dfEmpty1, dfNonEmpty, dfEmpty2], { how: "vertical" });
    if (dfInterspersed.height !== 1 || dfInterspersed.toDicts()[0].a !== 100) {
        throw new Error("Interspersed empty dataframe concat failed");
    }
});

/** 17. Diagonal Concatenation with 4+ Multi-way DataFrames & Typed Columns */
test("17. Diagonal Concatenation with 4+ Multi-way DataFrames & Typed Columns", () => {
    const dfDiagA = new DataFrame({ colA: new Float64Array([1.1, 2.2]) });
    const dfDiagB = new DataFrame({ colB: ["alpha", "beta"] });
    const dfDiagC = new DataFrame({ colC: [true, false] });
    const dfDiagD = new DataFrame({ colA: new Float64Array([3.3]), colD: [999] });
    const dfMultiDiag = $df.concat([dfDiagA, dfDiagB, dfDiagC, dfDiagD], { how: "diagonal" });
    if (dfMultiDiag.height !== 7) throw new Error("Multi-way diagonal concat height mismatch");
    const diagRows = dfMultiDiag.toDicts() as any[];
    if (
        diagRows[0].colA !== 1.1 || diagRows[0].colB !== null ||
        diagRows[2].colB !== "alpha" || diagRows[2].colA !== null ||
        diagRows[4].colC !== true || diagRows[4].colA !== null ||
        diagRows[6].colA !== 3.3 || diagRows[6].colD !== 999
    ) {
        throw new Error("Multi-way diagonal concat content mismatch");
    }
});

/** 18. Horizontal Concatenation with Non-Strict Padding of Varying Heights */
test("18. Horizontal Concatenation with Non-Strict Padding of Varying Heights", () => {
    const dfPaddedH1 = new DataFrame({ h_a: [1, 2, 3] });
    const dfPaddedH2 = new DataFrame({ h_b: ["single"] });
    const dfPaddedH3 = new DataFrame({ h_c: new Int32Array([10, 20]) });
    const dfHConcat = $df.concat([dfPaddedH1, dfPaddedH2, dfPaddedH3], { how: "horizontal", horizontal: { strict: false } });
    if (dfHConcat.height !== 3) throw new Error("Horizontal non-strict padding height mismatch");
    const hRows = dfHConcat.toDicts() as any[];
    if (
        hRows[0].h_a !== 1 || hRows[0].h_b !== "single" || hRows[0].h_c !== 10 ||
        hRows[1].h_a !== 2 || hRows[1].h_b !== null || hRows[1].h_c !== 20 ||
        hRows[2].h_a !== 3 || hRows[2].h_b !== null || hRows[2].h_c !== null
    ) {
        throw new Error("Horizontal non-strict padding values mismatch");
    }
});

// --- Extreme 10/10 Difficulty Edge Cases ---

/** 19. Zero-Row TypedArray DataFrames Stacked with Non-Empty Typed DataFrames */
test("19. Zero-Row TypedArray DataFrames Stacked with Non-Empty Typed DataFrames", () => {
    const dfEmptyTyped1 = new DataFrame({ a: new Int32Array(0), b: new Float64Array(0) });
    const dfEmptyTyped2 = new DataFrame({ a: new Int32Array(0), b: new Float64Array(0) });
    const dfNonEmptyTyped = new DataFrame({ a: new Int32Array([100, 200]), b: new Float64Array([1.5, 2.5]) });
    const dfZeroStack = $df.concat([dfEmptyTyped1, dfEmptyTyped2, dfNonEmptyTyped, dfEmptyTyped1], { how: "vertical" });
    if (dfZeroStack.height !== 2) throw new Error("Zero-row typed stack height mismatch");
    if ((dfZeroStack.toDicts() as any[])[1].a !== 200 || (dfZeroStack.toDicts() as any[])[1].b !== 2.5) {
        throw new Error("Zero-row typed stack value mismatch");
    }
});

/** 20. All-Zero Height DataFrames Vertical & Diagonal (Preserving Schema) */
test("20. All-Zero Height DataFrames Vertical & Diagonal (Preserving Schema)", () => {
    const dfAllZeroVert = $df.concat([
        new DataFrame({ colA: new Int32Array(0) }),
        new DataFrame({ colA: new Int32Array(0) })
    ], { how: "vertical" });
    if (dfAllZeroVert.height !== 0) throw new Error("All-zero vertical concat should have height 0");

    const dfAllZeroDiag = $df.concat([
        new DataFrame({ colA: new Int32Array(0) }),
        new DataFrame({ colB: [] as string[] }),
        new DataFrame({ colC: new Float64Array(0) })
    ], { how: "diagonal" });
    if (dfAllZeroDiag.height !== 0) throw new Error("All-zero diagonal concat should have height 0");
    if (!dfAllZeroDiag.schema.colA || !dfAllZeroDiag.schema.colB || !dfAllZeroDiag.schema.colC) {
        throw new Error("All-zero diagonal concat failed to retain merged schema");
    }
});

/** 21. Deep Complex Nested Structs and Arrays in Diagonal Concat */
test("21. Deep Complex Nested Structs and Arrays in Diagonal Concat", () => {
    const dfNestedA = new DataFrame([{
        meta: { user: { id: 1, roles: ["admin", "editor"] }, active: true },
        matrix: [[1, 2], [3, 4]],
        flags: [true, false]
    }]);
    const dfNestedB = new DataFrame([{
        meta: { user: { id: 2, roles: ["viewer"] }, active: false },
        extra_field: "special",
        matrix: [[5, 6]]
    }]);
    const dfNestedDiag = $df.concat([dfNestedA, dfNestedB], { how: "diagonal" });
    if (dfNestedDiag.height !== 2) throw new Error("Nested struct diagonal concat height mismatch");
    const nestedRows = dfNestedDiag.toDicts() as any[];
    if (
        nestedRows[0].extra_field !== null ||
        nestedRows[0].meta.user.roles[1] !== "editor" ||
        nestedRows[0].matrix[1][0] !== 3 ||
        nestedRows[1].extra_field !== "special" ||
        nestedRows[1].meta.user.id !== 2 ||
        nestedRows[1].flags !== null
    ) {
        throw new Error("Nested struct/array diagonal concat content mismatch");
    }
});

/** 22. BigInt64Array and Uint8ClampedArray Binary Precision Stack */
test("22. BigInt64Array and Uint8ClampedArray Binary Precision Stack", () => {
    const big1 = new DataFrame({ id: new BigInt64Array([9007199254740993n, 9007199254740995n]) });
    const big2 = new DataFrame({ id: new BigInt64Array([9007199254740997n]) });
    const bigStack = $df.concat([big1, big2], { how: "vertical" });
    if (bigStack.height !== 3) throw new Error("BigInt64Array stack height mismatch");
    const bigRows = bigStack.toDicts() as any[];
    if (bigRows[0].id !== 9007199254740993n || bigRows[2].id !== 9007199254740997n) {
        throw new Error("BigInt64Array stack precision loss");
    }

    const u8c1 = new DataFrame({ px: new Uint8ClampedArray([0, 128]) });
    const u8c2 = new DataFrame({ px: new Uint8ClampedArray([255]) });
    const u8cStack = $df.concat([u8c1, u8c2], { how: "vertical" });
    if (u8cStack.height !== 3) throw new Error("Uint8ClampedArray stack height mismatch");
    const u8cRows = u8cStack.toDicts() as any[];
    if (u8cRows[0].px !== 0 || u8cRows[1].px !== 128 || u8cRows[2].px !== 255) {
        throw new Error("Uint8ClampedArray stack value mismatch");
    }
});

/** 23. Strict Schema Incompatibility Detection in Vertical Stacking */
test("23. Strict Schema Incompatibility Detection in Vertical Stacking", () => {
    let didCatchVerticalTypeMismatch = false;
    try {
        const dfInt = new DataFrame({ x: new Int32Array([1, 2]) });
        const dfStr = new DataFrame({ x: ["a", "b"] });
        $df.concat([dfInt, dfStr], { how: "vertical" });
    } catch (e: any) {
        if (e.message.includes("Schema type mismatch for column \"x\"")) {
            didCatchVerticalTypeMismatch = true;
        }
    }
    if (!didCatchVerticalTypeMismatch) throw new Error("Expected strict vertical type mismatch error");
});

/** 24. Strict Schema Incompatibility Detection in Diagonal Stacking */
test("24. Strict Schema Incompatibility Detection in Diagonal Stacking", () => {
    let didCatchDiagonalTypeMismatch = false;
    try {
        const dfFloat = new DataFrame({ y: new Float64Array([1.1, 2.2]) });
        const dfStr = new DataFrame({ y: ["x", "y"] });
        $df.concat([dfFloat, dfStr], { how: "diagonal" });
    } catch (e: any) {
        if (e.message.includes("Schema type mismatch for column \"y\"")) {
            didCatchDiagonalTypeMismatch = true;
        }
    }
    if (!didCatchDiagonalTypeMismatch) throw new Error("Expected strict diagonal type mismatch error");
});

/** 25. Large Scale Chained Concat Stress Test (100 DataFrames) */
test("25. Large Scale Chained Concat Stress Test (100 DataFrames)", () => {
    const manyDfs: DataFrame<any>[] = [];
    for (let i = 0; i < 100; i++) {
        manyDfs.push(new DataFrame({
            seq: new Int32Array([i * 2, i * 2 + 1]),
            label: [`label_${i * 2}`, `label_${i * 2 + 1}`]
        }));
    }
    const dfMassive = $df.concat(manyDfs, { how: "vertical" });
    if (dfMassive.height !== 200) throw new Error("100-DataFrame vertical concat height mismatch");
    const massRows = dfMassive.toDicts() as any[];
    for (let i = 0; i < 200; i++) {
        if (massRows[i].seq !== i || massRows[i].label !== `label_${i}`) {
            throw new Error(`100-DataFrame concat mismatch at row ${i}`);
        }
    }
});

/** 26. Temporal & Duration Precision Preservation Across Vertical & Diagonal Concat */
test("26. Temporal & Duration Precision Preservation Across Vertical & Diagonal Concat", () => {
    const date1 = new Date("2026-01-01T12:00:00.000Z");
    const date2 = new Date("2026-06-15T08:30:00.000Z");
    const dfTemporal1 = new DataFrame({ ts: [date1], dur: [5000] });
    const dfTemporal2 = new DataFrame({ ts: [date2], dur: [120000] });
    const dfTemporalStack = $df.concat([dfTemporal1, dfTemporal2], { how: "vertical" });
    if (dfTemporalStack.height !== 2) throw new Error("Temporal stack height mismatch");
    const tempRows = dfTemporalStack.toDicts() as any[];
    if (tempRows[0].ts.getTime() !== date1.getTime() || tempRows[1].ts.getTime() !== date2.getTime() || tempRows[1].dur !== 120000) {
        throw new Error("Temporal stack precision or object preservation mismatch");
    }

    const dfTemporalDiag = $df.concat([dfTemporal1, new DataFrame({ ts: [date2], extra: [true] })], { how: "diagonal" });
    const tempDiagRows = dfTemporalDiag.toDicts() as any[];
    if (tempDiagRows[0].ts.getTime() !== date1.getTime() || tempDiagRows[0].extra !== null || tempDiagRows[1].dur !== null) {
        throw new Error("Temporal diagonal concat precision or null-fill mismatch");
    }
});

/** 27. Horizontal Concat with Zero-Row DataFrames (Preserving Schema and Output Column Width) */
test("27. Horizontal Concat with Zero-Row DataFrames (Preserving Schema and Output Column Width)", () => {
    const dfHZero1 = new DataFrame({ col1: [] as number[], col2: [] as string[] });
    const dfHZero2 = new DataFrame({ col3: [] as boolean[] });
    const dfHZeroConcat = $df.concat([dfHZero1, dfHZero2], { how: "horizontal" });
    if (dfHZeroConcat.height !== 0) throw new Error("Zero-height horizontal concat height mismatch");
    if (!dfHZeroConcat.schema.col1 || !dfHZeroConcat.schema.col2 || !dfHZeroConcat.schema.col3) {
        throw new Error("Zero-height horizontal concat schema mismatch");
    }
});

/** 28. Diagonal Concat with Completely Disjoint Schema Sets (Sparse Matrix Representation) */
test("28. Diagonal Concat with Completely Disjoint Schema Sets (Sparse Matrix Representation)", () => {
    const sparseA = new DataFrame({ c1: [10], c2: [20] });
    const sparseB = new DataFrame({ c3: [30], c4: [40] });
    const sparseC = new DataFrame({ c5: [50] });
    const sparseDiag = $df.concat([sparseA, sparseB, sparseC], { how: "diagonal" });
    if (sparseDiag.height !== 3) throw new Error("Sparse diagonal concat height mismatch");
    const sRows = sparseDiag.toDicts() as any[];
    if (
        sRows[0].c1 !== 10 || sRows[0].c3 !== null || sRows[0].c5 !== null ||
        sRows[1].c1 !== null || sRows[1].c3 !== 30 || sRows[1].c4 !== 40 ||
        sRows[2].c1 !== null || sRows[2].c4 !== null || sRows[2].c5 !== 50
    ) {
        throw new Error("Sparse diagonal matrix content mismatch");
    }
});

/** 29. Binary / Uint8Array Buffer Preservation Across Vertical & Diagonal Concat */
test("29. Binary / Uint8Array Buffer Preservation Across Vertical & Diagonal Concat", () => {
    const u8_1 = new Uint8Array([1, 2, 3]);
    const u8_2 = new Uint8Array([4, 5, 6]);
    const dfBin1 = new DataFrame({ raw: [u8_1] });
    const dfBin2 = new DataFrame({ raw: [u8_2] });
    const dfBinStack = $df.concat([dfBin1, dfBin2], { how: "vertical" });
    if (dfBinStack.height !== 2) throw new Error("Binary stack height mismatch");
    const binRows = dfBinStack.toDicts() as any[];
    if (binRows[0].raw[1] !== 2 || binRows[1].raw[2] !== 6) {
        throw new Error("Binary Uint8Array content preservation mismatch");
    }

    const dfBinDiag = $df.concat([dfBin1, new DataFrame({ raw: [u8_2], tag: ["b"] })], { how: "diagonal" });
    const binDiagRows = dfBinDiag.toDicts() as any[];
    if (binDiagRows[0].raw[1] !== 2 || binDiagRows[0].tag !== null || binDiagRows[1].raw[2] !== 6 || binDiagRows[1].tag !== "b") {
        throw new Error("Binary diagonal concat mismatch");
    }
});

/** 30. All Float32Array, Int16Array, and Uint32Array Variants Stacking */
test("30. All Float32Array, Int16Array, and Uint32Array Variants Stacking", () => {
    const dfF32_1 = new DataFrame({ f32: new Float32Array([1.5, 2.5]), i16: new Int16Array([100, 200]), u32: new Uint32Array([10, 4000000000]) });
    const dfF32_2 = new DataFrame({ f32: new Float32Array([3.5, 4.5]), i16: new Int16Array([300, 400]), u32: new Uint32Array([20, 4294967295]) });
    const dfTypedVariants = $df.concat([dfF32_1, dfF32_2], { how: "vertical" });
    if (dfTypedVariants.height !== 4) throw new Error("Typed variants stack height mismatch");
    const f32Rows = dfTypedVariants.toDicts() as any[];
    if (f32Rows[0].f32 !== 1.5 || f32Rows[3].f32 !== 4.5 || f32Rows[3].i16 !== 400 || f32Rows[1].u32 !== 4000000000 || f32Rows[3].u32 !== 4294967295) {
        throw new Error("Typed variants value mismatch");
    }
});

/** 31. Mixed DataFrame Construction Styles (new DataFrame + $df.dataFrame with ColumnDict & RowRecords) in Single Concat */
test("31. Mixed DataFrame Construction Styles (new DataFrame + $df.dataFrame with ColumnDict & RowRecords) in Single Concat", () => {
    const mixedInputConcat = $df.concat([
        new DataFrame({ a: [1], b: ["first"] }),
        $df.dataFrame({ a: [2], b: ["second"] }),
        $df.dataFrame([{ a: 3, b: "third" }]),
        new DataFrame([{ a: 4, b: "fourth" }])
    ], { how: "vertical" });
    if (mixedInputConcat.height !== 4) throw new Error("Polymorphic input vertical concat height mismatch");
    const polyRows = mixedInputConcat.toDicts() as any[];
    if (polyRows[0].a !== 1 || polyRows[1].b !== "second" || polyRows[2].a !== 3 || polyRows[3].b !== "fourth") {
        throw new Error("Polymorphic input vertical concat value mismatch");
    }
});

/** 32. Chained Concat with Post-Concat DataFrame Operations (Filter, Select, Sort) */
test("32. Chained Concat with Post-Concat DataFrame Operations (Filter, Select, Sort)", () => {
    const chainDf1 = new DataFrame({ score: [50, 80], name: ["A", "B"] });
    const chainDf2 = new DataFrame({ score: [95, 30], name: ["C", "D"] });
    const chainedResult = $df.concat([chainDf1, chainDf2], { how: "vertical" })
        .filter($df.col("score").gt(40))
        .sort({ by: "score", descending: true })
        .select("name", "score");

    if (chainedResult.height !== 3) throw new Error("Post-concat pipeline height mismatch");
    const chainRows = chainedResult.toDicts() as any[];
    if (chainRows[0].name !== "C" || chainRows[0].score !== 95 || chainRows[2].name !== "A" || chainRows[2].score !== 50) {
        throw new Error("Post-concat pipeline results mismatch");
    }
});

/** 33. Empty array input: $df.concat([]) */
test("33. Empty array input: $df.concat([])", () => {
    const dfEmpty = $df.concat([]);
    if (dfEmpty.height !== 0 || dfEmpty.width !== 0) {
        throw new Error("Expected empty DataFrame for $df.concat([])");
    }
});

/** 34. All-zero-row vertical concat */
test("34. All-zero-row vertical concat", () => {
    const e1 = new DataFrame({ a: [] as number[], b: [] as string[] });
    const e2 = new DataFrame({ a: [] as number[], b: [] as string[] });
    const res = $df.concat([e1, e2], { how: "vertical" });
    if (res.height !== 0 || res.width !== 0) {
        throw new Error("Expected 0x0 DataFrame for all-zero-row vertical concat");
    }
});

/** 35. Vertical column count mismatch error */
test("35. Vertical column count mismatch error", () => {
    const a = new DataFrame({ x: [1], y: [2] });
    const b = new DataFrame({ x: [3] });
    let threw = false;
    try {
        $df.concat([a, b], { how: "vertical" });
    } catch (e: any) {
        if (e.name === "DataFrameError" && e.message.includes("Column count mismatch")) threw = true;
    }
    if (!threw) throw new Error("Expected vertical column count mismatch error");
});

/** 36. Vertical column name/order mismatch error */
test("36. Vertical column name/order mismatch error", () => {
    const a = new DataFrame({ a: [1], b: [2] });
    const b = new DataFrame({ b: [2], a: [1] });
    let threw = false;
    try {
        $df.concat([a, b], { how: "vertical" });
    } catch (e: any) {
        if (e.name === "DataFrameError" && e.message.includes("Schema mismatch")) threw = true;
    }
    if (!threw) throw new Error("Expected vertical column name/order mismatch error");
});

/** 37. Horizontal duplicate column name error */
test("37. Horizontal duplicate column name error", () => {
    const a = new DataFrame({ dup: [1] });
    const b = new DataFrame({ dup: [2] });
    let threw = false;
    try {
        $df.concat([a, b], { how: "horizontal" });
    } catch (e: any) {
        if (e.name === "DataFrameError" && e.message.includes("Duplicate column name")) threw = true;
    }
    if (!threw) throw new Error("Expected horizontal duplicate column name error");
});

/** 38. Horizontal single DataFrame */
test("38. Horizontal single DataFrame", () => {
    const a = new DataFrame({ x: new Int32Array([1, 2]) });
    const res = $df.concat([a], { how: "horizontal" });
    if (res.height !== 2 || res.width !== 1) throw new Error("Horizontal single DataFrame shape mismatch");
    const rows = res.toDicts() as any[];
    if (rows[0].x !== 1 || rows[1].x !== 2) throw new Error("Horizontal single DataFrame values mismatch");
});

/** 39. Special numeric values (NaN, -0, Infinity, -Infinity) in vertical, horizontal, and diagonal */
test("39. Special numeric values (NaN, -0, Infinity, -Infinity) in vertical, horizontal, and diagonal", () => {
    const s1 = new DataFrame({ n: [NaN, -0] });
    const s2 = new DataFrame({ n: [Infinity, -Infinity] });
    const vert = $df.concat([s1, s2], { how: "vertical" }).toDicts() as any[];
    if (!Number.isNaN(vert[0].n) || !Object.is(vert[1].n, -0) || vert[2].n !== Infinity || vert[3].n !== -Infinity) {
        throw new Error("Special numeric values mismatch in vertical concat");
    }

    const horiz = $df.concat([new DataFrame({ a: [NaN, -0] }), new DataFrame({ b: [Infinity, -Infinity] })], { how: "horizontal" }).toDicts() as any[];
    if (!Number.isNaN(horiz[0].a) || !Object.is(horiz[1].a, -0) || horiz[0].b !== Infinity || horiz[1].b !== -Infinity) {
        throw new Error("Special numeric values mismatch in horizontal concat");
    }

    const diag = $df.concat([s1, new DataFrame({ m: [Infinity, -Infinity] })], { how: "diagonal" }).toDicts() as any[];
    if (!Number.isNaN(diag[0].n) || !Object.is(diag[1].n, -0) || diag[2].m !== Infinity || diag[3].m !== -Infinity) {
        throw new Error("Special numeric values mismatch in diagonal concat");
    }
});

/** 40. undefined vs null in vertical, horizontal, and diagonal */
test("40. undefined vs null in vertical, horizontal, and diagonal", () => {
    const u1 = new DataFrame({ a: [undefined, null] });
    const u2 = new DataFrame({ a: [null, undefined] });
    const vert = $df.concat([u1, u2], { how: "vertical" }).toDicts() as any[];
    if (vert[0].a !== null || vert[1].a !== null || vert[2].a !== null || vert[3].a !== null) {
        throw new Error("undefined vs null mismatch in vertical concat");
    }

    const horiz = $df.concat([u1, new DataFrame({ b: [null, undefined] })], { how: "horizontal" }).toDicts() as any[];
    if (horiz[0].a !== null || horiz[1].a !== null || horiz[0].b !== null || horiz[1].b !== null) {
        throw new Error("undefined vs null mismatch in horizontal concat");
    }

    const diag = $df.concat([u1, new DataFrame({ b: [undefined] })], { how: "diagonal" }).toDicts() as any[];
    if (diag[0].a !== null || diag[0].b !== null || diag[2].a !== null || diag[2].b !== null) {
        throw new Error("undefined vs null mismatch in diagonal concat");
    }
});

/** 41. Non-mutation / isolation check on original DataFrames */
test("41. Non-mutation / isolation check on original DataFrames", () => {
    const orig1 = new DataFrame({ a: [1, 2], b: ["x", "y"] });
    const orig2 = new DataFrame({ a: [3], b: ["z"] });
    const stacked = $df.concat([orig1, orig2], { how: "vertical" });
    if (orig1.height !== 2 || orig2.height !== 1 || stacked.height !== 3) {
        throw new Error("Original DataFrame heights mutated");
    }
    const origRows1 = orig1.toDicts() as any[];
    if (origRows1[0].a !== 1 || origRows1[1].b !== "y") {
        throw new Error("Original DataFrame values mutated");
    }
});

/** 42. Self-concat ($df.concat([df, df]) vertical succeeds & horizontal throws duplicate column) */
test("42. Self-concat ($df.concat([df, df]) vertical succeeds & horizontal throws duplicate column)", () => {
    const selfVert = $df.concat([df1, df1], { how: "vertical" });
    if (selfVert.height !== 2 || selfVert.toDicts()[0].id !== 1 || selfVert.toDicts()[1].id !== 1) {
        throw new Error("Self vertical concat failed");
    }
    let threw = false;
    try {
        $df.concat([df1, df1], { how: "horizontal" });
    } catch (e: any) {
        if (e.name === "DataFrameError" && e.message.includes("Duplicate column name")) threw = true;
    }
    if (!threw) throw new Error("Expected self horizontal concat to throw duplicate column error");
});

/** 43. Prototype-property / special column names (__proto__, constructor, toString, "", unicode) */
test("43. Prototype-property / special column names (__proto__, constructor, toString, \"\", unicode)", () => {
    const colNames = ["constructor", "toString", "", "col_🚀_é"];
    const obj1: Record<string, any[]> = {};
    const obj2: Record<string, any[]> = {};
    for (const k of colNames) {
        obj1[k] = [1];
        obj2[k] = [2];
    }
    Object.defineProperty(obj1, "__proto__", { value: [1], enumerable: true, configurable: true, writable: true });
    Object.defineProperty(obj2, "__proto__", { value: [2], enumerable: true, configurable: true, writable: true });
    const sp1 = new DataFrame(obj1);
    const sp2 = new DataFrame(obj2);
    const res = $df.concat([sp1, sp2], { how: "vertical" });
    if (res.height !== 2) throw new Error("Special column names vertical concat height mismatch");
    const rows = res.toDicts() as any[];
    if (rows[0].constructor !== 1 || rows[1].toString !== 2 || rows[0][""] !== 1 || rows[1]["col_🚀_é"] !== 2) {
        throw new Error("Special column names values mismatch");
    }
});

/** 44. Invalid how option returns undefined (current runtime behavior) */
test("44. Invalid how option returns undefined (current runtime behavior)", () => {
    const res = $df.concat([df1, df2], { how: "invalid" as any });
    if (res !== undefined) {
        throw new Error("Expected undefined for unrecognized how option");
    }
});

/** 45. Default how option (omitted { how }) defaults to vertical */
test("45. Default how option (omitted { how }) defaults to vertical", () => {
    const res = $df.concat([df1, df2]);
    if (res.height !== 2 || res.toDicts()[0].name !== "Alice" || res.toDicts()[1].name !== "Bob") {
        throw new Error("Default how option should behave as vertical concat");
    }
});

/** 46. Diagonal concat schema fallback to Utf8 on all-null/missing type */
test("46. Diagonal concat schema fallback to Utf8 on all-null/missing type", () => {
    const d1 = DataFrame._createDirect({ a: [null, null] }, {}, 2);
    const d2 = new DataFrame({ b: [1] });
    const res = $df.concat([d1, d2], { how: "diagonal" });
    if (!res.schema.a || res.schema.a.name !== "Utf8") {
        throw new Error(`Expected schema.a fallback to Utf8, got ${res.schema.a?.name}`);
    }
});

/** 47. Instance-level df.concat([df2, df3], ...) with multiple DataFrames */
test("47. Instance-level df.concat([df2, df3], ...) with multiple DataFrames", () => {
    const df3 = new DataFrame([{ id: 3, name: "Charlie" }]);
    const res = df1.concat([df2, df3], { how: "vertical" });
    if (res.height !== 3) throw new Error("Instance-level multi-DF concat height mismatch");
    const rows = res.toDicts() as any[];
    if (rows[0].name !== "Alice" || rows[1].name !== "Bob" || rows[2].name !== "Charlie") {
        throw new Error("Instance-level multi-DF concat values mismatch");
    }
});
