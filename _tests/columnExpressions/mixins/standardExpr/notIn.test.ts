import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/notIn.test.ts...");

const dfBasic = $df.dataFrame([
    { val: 10 },
    { val: 25 },
    { val: null }
]);

/** 1. Standard array of candidates */
{
    const resBasic = dfBasic.select([
        $df.col("val").notIn([10, 20, 30]).alias("n")
    ]).toDicts() as any[];
    if (resBasic[0].n !== false || resBasic[1].n !== true || resBasic[2].n !== null) {
        throw new Error("Case 1 failed: standard array notIn");
    }
}

/** 2. Single scalar candidate */
{
    const resScalar = dfBasic.select([
        $df.col("val").notIn(10).alias("n1"),
        $df.col("val").notIn(99).alias("n2")
    ]).toDicts() as any[];
    if (resScalar[0].n1 !== false || resScalar[1].n1 !== true || resScalar[2].n1 !== null) {
        throw new Error("Case 2 failed: single scalar notIn(10)");
    }
    if (resScalar[0].n2 !== true || resScalar[1].n2 !== true || resScalar[2].n2 !== null) {
        throw new Error("Case 2 failed: single scalar notIn(99)");
    }
}

/** 3. Column expression as target candidate list */
{
    const dfExprCol = $df.dataFrame([
        { item: "apple", target: "apple" },
        { item: "banana", target: "apple" }
    ]);
    const resExprCol = dfExprCol.select([
        $df.col("item").notIn($df.col("target")).alias("n")
    ]).toDicts() as any[];
    if (resExprCol[0].n !== false || resExprCol[1].n !== true) {
        throw new Error("Case 3 failed: column expression target in notIn");
    }
}

/** 4. NaN membership in candidate list */
{
    const dfNaN = $df.dataFrame([
        { val: NaN },
        { val: 10 },
        { val: null }
    ]);
    const resNaN = dfNaN.select([
        $df.col("val").notIn([NaN, 20]).alias("n")
    ]).toDicts() as any[];
    // NaN matches NaN in candidate list -> notIn is false
    if (resNaN[0].n !== false || resNaN[1].n !== true || resNaN[2].n !== null) {
        throw new Error("Case 4 failed: NaN membership in notIn");
    }
}

/** 5. Date instances in candidates */
{
    const d1 = new Date("2026-01-01T00:00:00.000Z");
    const d2 = new Date("2026-06-01T00:00:00.000Z");
    const d3 = new Date("2026-12-31T00:00:00.000Z");
    const dfDates = $df.dataFrame([{ d: d1 }, { d: d2 }]);
    const resDates = dfDates.select([
        $df.col("d").notIn([d2, d3]).alias("n")
    ]).toDicts() as any[];
    if (resDates[0].n !== true || resDates[1].n !== false) {
        throw new Error("Case 5 failed: date instances in notIn");
    }
}

/** 6. BigInt candidate values */
{
    const dfBig = $df.dataFrame([{ n: 10n }, { n: 20n }, { n: 30n }]);
    const resBig = dfBig.select([
        $df.col("n").notIn([10n, 50n]).alias("n")
    ]).toDicts() as any[];
    if (resBig[0].n !== false || resBig[1].n !== true || resBig[2].n !== true) {
        throw new Error("Case 6 failed: BigInt candidate values");
    }
}

/** 7. Empty candidate array */
{
    const resEmptyCandidates = dfBasic.select([
        $df.col("val").notIn([]).alias("n")
    ]).toDicts() as any[];
    if (resEmptyCandidates[0].n !== true || resEmptyCandidates[1].n !== true || resEmptyCandidates[2].n !== null) {
        throw new Error("Case 7 failed: empty candidates array should yield true for non-nulls");
    }
}

/** 8. Multi-column projection */
{
    const dfMulti = $df.dataFrame([
        { a: 1, b: 3 },
        { a: 2, b: 2 }
    ]);
    const resMulti = dfMulti.select([
        $df.col(["a", "b"]).notIn([1, 2])
    ]).toDicts() as any[];
    if (resMulti[0].a !== false || resMulti[0].b !== true) throw new Error("Case 8 failed: multi-col row 0");
    if (resMulti[1].a !== false || resMulti[1].b !== false) throw new Error("Case 8 failed: multi-col row 1");
}

/** 9. Empty DataFrame with schema preserved */
{
    const dfEmpty = $df.dataFrame([{ val: 1 }]).filter($df.col("val").eq(999));
    const resEmpty = dfEmpty.select([
        $df.col("val").notIn([1, 2]).alias("n")
    ]).toDicts();
    if (resEmpty.length !== 0) throw new Error("Case 9 failed: empty DataFrame notIn");
}

/** 10. Downstream expression chaining */
{
    const resChain = dfBasic.select([
        $df.col("val").notIn([10, 20]).not().alias("is_in")
    ]).toDicts() as any[];
    if (resChain[0].is_in !== true || resChain[1].is_in !== false || resChain[2].is_in !== null) {
        throw new Error("Case 10 failed: chaining after notIn");
    }
}
