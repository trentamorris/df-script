import { test } from "../testHelper";
import { $df } from "df-script";
import { DataFrameError, ShapeError } from "df-script";

console.log("Running dataframe/explode.test.ts...");
/** 1. DataFrame.explode with Array of ColumnExprs */
test("1. DataFrame.explode with Array of ColumnExprs", () => {
        const df1 = $df.dataFrame({
            id: [1, 2],
            list1: [[10, 20], [30]],
            list2: [["a", "b"], ["c"]]
        });

        const res1 = df1.explode([$df.col("list1"), $df.col("list2")]).toDicts();
        if (res1.length !== 3) throw new Error(`Expected length 3, got ${res1.length}`);
        if (res1[0].list1 !== 10 || res1[0].list2 !== "a") throw new Error("df.explode([$df.col]) row 0 failed");
        if (res1[1].list1 !== 20 || res1[1].list2 !== "b") throw new Error("df.explode([$df.col]) row 1 failed");
        if (res1[2].list1 !== 30 || res1[2].list2 !== "c") throw new Error("df.explode([$df.col]) row 2 failed");
        console.log("✓ Pass: 1. DataFrame.explode with Array of ColumnExprs");
});

/** 2. DataFrame.explode with Selectors ($df.exclude("id")) */
test("2. DataFrame.explode with Selectors ($df.exclude(\"id\"))", () => {
        const df1 = $df.dataFrame({
            id: [1, 2],
            list1: [[10, 20], [30]],
            list2: [["a", "b"], ["c"]]
        });
        const resSelectors = df1.explode($df.exclude("id")).toDicts();
        if (resSelectors.length !== 3) throw new Error(`Expected length 3 for selectors, got ${resSelectors.length}`);
        console.log("✓ Pass: 2. DataFrame.explode with Selectors");
});

/** 3. Explode empty DataFrame (0 rows) */
test("3. Explode empty DataFrame (0 rows)", () => {
        const emptyDf = $df.dataFrame({ id: [] as number[], list: [] as number[][] });
        const explodedEmpty = emptyDf.explode("list").toDicts();
        if (explodedEmpty.length !== 0) throw new Error(`Expected empty exploded length 0, got ${explodedEmpty.length}`);
        console.log("✓ Pass: 3. Explode on 0-row DataFrame");
});

/** 4. Explode TypedArrays */
test("4. Explode TypedArrays", () => {
        const typedDf = $df.dataFrame({
            category: ["A", "B"],
            values: [new Int32Array([100, 200]), new Int32Array([300])]
        });
        const explodedTyped = typedDf.explode("values").toDicts();
        if (explodedTyped.length !== 3) throw new Error(`Expected typed array exploded length 3, got ${explodedTyped.length}`);
        if (explodedTyped[0].values !== 100 || explodedTyped[2].values !== 300) throw new Error("TypedArray explode values incorrect");
        console.log("✓ Pass: 4. Explode TypedArray columns");
});

/** 5. Options combinations: default emptyAsNull=true and keepNulls=true */
test("5. Options combinations: default emptyAsNull=true and keepNulls=true", () => {
        const mixedDf = $df.dataFrame({
            id: [1, 2, 3, 4],
            arr: [[1, 2], [], null, [3]]
        });

        const defaultExplode = mixedDf.explode("arr").toDicts();
        if (defaultExplode.length !== 5) throw new Error(`Default options expected 5 rows, got ${defaultExplode.length}`);
        if (defaultExplode[2].arr !== null || defaultExplode[3].arr !== null) throw new Error("Default options null mapping failed");
        console.log("✓ Pass: Explode default options (emptyAsNull=true & keepNulls=true)");
});

/** 6. Options combinations: emptyAsNull=false */
test("6. Options combinations: emptyAsNull=false", () => {
        const mixedDf = $df.dataFrame({
            id: [1, 2, 3, 4],
            arr: [[1, 2], [], null, [3]]
        });

        const noEmpty = mixedDf.explode("arr", { emptyAsNull: false }).toDicts();
        if (noEmpty.length !== 4) throw new Error(`emptyAsNull=false expected 4 rows, got ${noEmpty.length}`);
        console.log("✓ Pass: Explode emptyAsNull=false");
});

/** 7. Options combinations: keepNulls=false */
test("7. Options combinations: keepNulls=false", () => {
        const mixedDf = $df.dataFrame({
            id: [1, 2, 3, 4],
            arr: [[1, 2], [], null, [3]]
        });

        const noNulls = mixedDf.explode("arr", { keepNulls: false }).toDicts();
        if (noNulls.length !== 4) throw new Error(`keepNulls=false expected 4 rows, got ${noNulls.length}`);
        console.log("✓ Pass: Explode keepNulls=false");
});

/** 8. Options combinations: emptyAsNull=false and keepNulls=false */
test("8. Options combinations: emptyAsNull=false and keepNulls=false", () => {
        const mixedDf = $df.dataFrame({
            id: [1, 2, 3, 4],
            arr: [[1, 2], [], null, [3]]
        });

        const strictExplode = mixedDf.explode("arr", { emptyAsNull: false, keepNulls: false }).toDicts();
        if (strictExplode.length !== 3) throw new Error(`strict expected 3 rows, got ${strictExplode.length}`);
        if (strictExplode[2].id !== 4 || strictExplode[2].arr !== 3) throw new Error("strict options result failed");
        console.log("✓ Pass: Explode emptyAsNull=false & keepNulls=false");
});

/** 9. Exploding mixed array sizes and nulls */
test("9. Exploding mixed array sizes and nulls", () => {
        const mixedListsDf = $df.dataFrame({
            id: [1, 2, 3],
            val: [[10, 20], [99], null]
        });
        const explodedMix = mixedListsDf.explode("val").toDicts();
        if (explodedMix.length !== 4) throw new Error(`Expected mixed list length 4, got ${explodedMix.length}`);
        if (explodedMix[2].id !== 2 || explodedMix[2].val !== 99) throw new Error("Mixed list row explosion failed");
        console.log("✓ Pass: 6. Exploding mixed array sizes and nulls");
});

/** 10. Parallel explode mismatch assertion */
test("10. Parallel explode mismatch assertion", () => {
        const mismatchDf = $df.dataFrame({
            a: [[1, 2], [3]],
            b: [[10], [20, 30]]
        });
        let shapeErrorThrown = false;
        try {
            mismatchDf.explode(["a", "b"]);
        } catch (e: any) {
            if (e instanceof ShapeError) {
                shapeErrorThrown = true;
            }
        }
        if (!shapeErrorThrown) throw new Error("Expected ShapeError on mismatched parallel explode heights");
        console.log("✓ Pass: 7. Parallel explode mismatch throws ShapeError");
});

/** 11. Non-existent column assertion */
test("11. Non-existent column assertion", () => {
        const df1 = $df.dataFrame({ id: [1, 2], list1: [[10, 20], [30]] });
        let dfErrorThrown = false;
        try {
            df1.explode("non_existent");
        } catch (e: any) {
            if (e instanceof DataFrameError) {
                dfErrorThrown = true;
            }
        }
        if (!dfErrorThrown) throw new Error("Expected DataFrameError on non-existent column explode");
        console.log("✓ Pass: 8. Non-existent column explode throws DataFrameError");
});

/** 12. col().arr.explode() with .alias() in select() */
test("12. col().arr.explode() with .alias() in select()", () => {
        const df1 = $df.dataFrame({ id: [1, 2], list1: [[10, 20], [30]] });
        const selectAlias = df1.select([
            $df.col("id"),
            $df.col("list1").arr.explode().alias("exploded_1")
        ]).toDicts();
        if (selectAlias.length !== 3) throw new Error(`Select alias expected 3 rows, got ${selectAlias.length}`);
        if (selectAlias[0].exploded_1 !== 10 || selectAlias[1].exploded_1 !== 20) throw new Error("Select alias values incorrect");
        console.log("✓ Pass: 9. ColumnExpression.arr.explode() with alias");
});

/** 13. Single-row DataFrame explosion */
test("13. Single-row DataFrame explosion", () => {
        const singleRowDf = $df.dataFrame({ id: [1], items: [[10, 20, 30, 40]] });
        const singleExploded = singleRowDf.explode("items").toDicts();
        if (singleExploded.length !== 4) throw new Error(`Single row expected 4 rows, got ${singleExploded.length}`);
        if (singleExploded[3].items !== 40) throw new Error("Single row explode last element failed");
        console.log("✓ Pass: 10. Single-row DataFrame explosion");
});

/** 14. Arrays with internal nulls/undefined values */
test("14. Arrays with internal nulls/undefined values", () => {
        const internalNullsDf = $df.dataFrame({ id: [1, 2], val: [[10, null, 30], [null, 40]] });
        const explodedInternalNulls = internalNullsDf.explode("val").toDicts();
        if (explodedInternalNulls.length !== 5) throw new Error(`Internal nulls expected 5 rows, got ${explodedInternalNulls.length}`);
        if (explodedInternalNulls[1].val !== null || explodedInternalNulls[3].val !== null) throw new Error("Internal null elements failed");
        console.log("✓ Pass: 11. Arrays with internal null elements");
});

/** 15. Arrays of objects / structs */
test("15. Arrays of objects / structs", () => {
        const structArrayDf = $df.dataFrame({
            id: [1, 2],
            items: [[{ x: 10, y: "a" }, { x: 20, y: "b" }], [{ x: 30, y: "c" }]]
        });
        const explodedStructs = structArrayDf.explode("items").toDicts();
        if (explodedStructs.length !== 3) throw new Error(`Struct array expected 3 rows, got ${explodedStructs.length}`);
        if (explodedStructs[0].items.x !== 10 || explodedStructs[2].items.y !== "c") throw new Error("Struct array explode values failed");
        console.log("✓ Pass: 12. Arrays of objects / structs");
});

/** 16. Arrays of Date objects & booleans */
test("16. Arrays of Date objects & booleans", () => {
        const d1 = new Date("2026-01-01");
        const d2 = new Date("2026-02-02");
        const datesBoolsDf = $df.dataFrame({
            id: [1, 2],
            dates: [[d1, d2], [d1]],
            bools: [[true, false], [true]]
        });
        const explodedDatesBools = datesBoolsDf.explode(["dates", "bools"]).toDicts();
        if (explodedDatesBools.length !== 3) throw new Error(`Dates/Bools expected 3 rows, got ${explodedDatesBools.length}`);
        if (explodedDatesBools[0].bools !== true || explodedDatesBools[1].bools !== false) throw new Error("Bools explode values failed");
        console.log("✓ Pass: 13. Arrays of Date objects and booleans");
});

/** 17. Nested multi-dimensional arrays */
test("17. Nested multi-dimensional arrays", () => {
        const nestedArrayDf = $df.dataFrame({
            id: [1, 2],
            matrix: [[[1, 2], [3]], [[4, 5]]]
        });
        const explodedMatrix = nestedArrayDf.explode("matrix").toDicts();
        if (explodedMatrix.length !== 3) throw new Error(`Nested array expected 3 rows, got ${explodedMatrix.length}`);
        if (JSON.stringify(explodedMatrix[0].matrix) !== JSON.stringify([1, 2])) throw new Error("Nested array row 0 failed");
        console.log("✓ Pass: 14. Nested multi-dimensional arrays");
});

/** 18. Exploding unnamed literal expression error assertion */
test("18. Exploding unnamed literal expression error assertion", () => {
        const singleRowDf = $df.dataFrame({ id: [1], arr: [[1, 2, 3]] });
        let litErrorThrown = false;
        try {
            singleRowDf.explode($df.lit(100) as any);
        } catch (e: any) {
            if (e instanceof DataFrameError) {
                litErrorThrown = true;
            }
        }
        if (!litErrorThrown) throw new Error("Expected DataFrameError when exploding unnamed literal expression");
        console.log("✓ Pass: 15. Exploding unnamed literal expression throws DataFrameError");
});

/** 19. Chaining expressions on exploded DataFrame */
test("19. Chaining expressions on exploded DataFrame", () => {
        const df1 = $df.dataFrame({ id: [1, 2], list1: [[10, 20], [30]] });
        const chainedDf = df1.explode("list1").withColumns($df.col("list1").add(100).alias("list1_plus_100")).toDicts();
        if (chainedDf.length !== 3) throw new Error(`Chained explode expected 3 rows, got ${chainedDf.length}`);
        if (chainedDf[0].list1_plus_100 !== 110 || chainedDf[2].list1_plus_100 !== 130) throw new Error("Chained explode math failed");
        console.log("✓ Pass: 16. Chaining arithmetic on exploded DataFrame");
});

/** 20. Exploding in withColumns() */
test("20. Exploding in withColumns()", () => {
        const df1 = $df.dataFrame({ id: [1, 2], list1: [[10, 20], [30]] });
        const withColsDf = df1.withColumns($df.col("list1").arr.explode().alias("exploded_val")).toDicts();
        if (withColsDf.length !== 3) throw new Error(`withColumns explode expected 3 rows, got ${withColsDf.length}`);
        if (withColsDf[0].exploded_val !== 10 || withColsDf[2].exploded_val !== 30) throw new Error("withColumns explode failed");
        console.log("✓ Pass: 17. Exploding in withColumns()");
});

/** 21. String column str.explode() */
test("21. String column str.explode()", () => {
        const strDf = $df.dataFrame({ word: ["cat", "dog"] });
        const explodedStr = strDf.withColumns($df.col("word").str.explode().alias("chars")).toDicts();
        if (explodedStr.length !== 2) throw new Error(`str.explode expected 2 rows, got ${explodedStr.length}`);
        if (JSON.stringify(explodedStr[0].chars) !== JSON.stringify(["c", "a", "t"])) throw new Error("str.explode chars failed");
        console.log("✓ Pass: 18. String column str.explode()");
});

/** 22. All empty arrays [ [], [], [] ] with default options */
test("22. All empty arrays [ [], [], [] ] with default options", () => {
        const allEmptyDf = $df.dataFrame({ id: [1, 2, 3], list: [[], [], []] });
        const allEmptyDefault = allEmptyDf.explode("list").toDicts();
        if (allEmptyDefault.length !== 3) throw new Error(`All empty default expected 3 rows of null, got ${allEmptyDefault.length}`);
        if (allEmptyDefault[0].list !== null) throw new Error("All empty default row 0 failed");
        console.log("✓ Pass: All empty arrays [ [], [], [] ] with default options");
});

/** 23. All empty arrays [ [], [], [] ] with emptyAsNull=false */
test("23. All empty arrays [ [], [], [] ] with emptyAsNull=false", () => {
        const allEmptyDf = $df.dataFrame({ id: [1, 2, 3], list: [[], [], []] });
        const allEmptyDrop = allEmptyDf.explode("list", { emptyAsNull: false }).toDicts();
        if (allEmptyDrop.length !== 0) throw new Error(`All empty drop expected 0 rows, got ${allEmptyDrop.length}`);
        console.log("✓ Pass: All empty arrays [ [], [], [] ] with emptyAsNull=false");
});

/** 24. All null rows [ null, null, null ] with default options */
test("24. All null rows [ null, null, null ] with default options", () => {
        const allNullDf = $df.dataFrame({ id: [1, 2, 3], list: [null, null, null] });
        const allNullDefault = allNullDf.explode("list").toDicts();
        if (allNullDefault.length !== 3) throw new Error(`All null default expected 3 rows of null, got ${allNullDefault.length}`);
        console.log("✓ Pass: All null rows [ null, null, null ] with default options");
});

/** 25. All null rows [ null, null, null ] with keepNulls=false */
test("25. All null rows [ null, null, null ] with keepNulls=false", () => {
        const allNullDf = $df.dataFrame({ id: [1, 2, 3], list: [null, null, null] });
        const allNullDrop = allNullDf.explode("list", { keepNulls: false }).toDicts();
        if (allNullDrop.length !== 0) throw new Error(`All null drop expected 0 rows, got ${allNullDrop.length}`);
        console.log("✓ Pass: All null rows [ null, null, null ] with keepNulls=false");
});

/** 26. Single multi-column expression $df.col(["list1", "list2"]) */
test("26. Single multi-column expression $df.col([\"list1\", \"list2\"])", () => {
        const df1 = $df.dataFrame({ id: [1, 2], list1: [[10, 20], [30]], list2: [["a", "b"], ["c"]] });
        const multiColExprDf = df1.explode($df.col(["list1", "list2"])).toDicts();
        if (multiColExprDf.length !== 3) throw new Error(`Multi-column expression expected 3 rows, got ${multiColExprDf.length}`);
        if (multiColExprDf[0].list1 !== 10 || multiColExprDf[0].list2 !== "a") throw new Error("Multi-column expression failed");
        console.log("✓ Pass: 21. Single multi-column expression $df.col(['list1', 'list2'])");
});

/** 27. Large array explosion (10,000 elements) */
test("27. Large array explosion (10,000 elements)", () => {
        const largeArr = Array.from({ length: 10000 }, (_, i) => i);
        const largeDf = $df.dataFrame({ id: [1], items: [largeArr] });
        const explodedLarge = largeDf.explode("items").toDicts();
        if (explodedLarge.length !== 10000) throw new Error(`Large array expected 10,000 rows, got ${explodedLarge.length}`);
        if (explodedLarge[9999].items !== 9999) throw new Error("Large array last item failed");
        console.log("✓ Pass: 22. Large array explosion (10,000 elements)");

});
