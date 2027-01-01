import { $df, type ColumnExpr, type DataFrame, type RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");
const strCol = $df.col<string>("name");
const dateCol = $df.col<Date>("date");
const boolCol = $df.col<boolean>("flag");
const bigintCol = $df.col<bigint>("big");
const nullableStrCol = $df.col<string | null>("maybeName");

const df = $df.dataFrame([
    { grp: "A", name: "Alice", score: 80, active: true }
]);

testType("Return type preserves target ColumnExpr<T> across scalar types", () => {
    const rNum = numCol.maxBy($df.col<number>("score"));
    const rStr = strCol.maxBy($df.col<number>("score"));
    const rDate = dateCol.maxBy($df.col<number>("score"));
    const rBool = boolCol.maxBy($df.col<number>("score"));
    const rBig = bigintCol.maxBy($df.col<number>("score"));
    const rNull = nullableStrCol.maxBy($df.col<number>("score"));

    type _Test1_Num = Expect<Equal<typeof rNum, ColumnExpr<number>>>;
    type _Test1_Str = Expect<Equal<typeof rStr, ColumnExpr<string>>>;
    type _Test1_Date = Expect<Equal<typeof rDate, ColumnExpr<Date>>>;
    type _Test1_Bool = Expect<Equal<typeof rBool, ColumnExpr<boolean>>>;
    type _Test1_Big = Expect<Equal<typeof rBig, ColumnExpr<bigint>>>;
    type _Test1_Null = Expect<Equal<typeof rNull, ColumnExpr<string | null>>>;
});

testType("Accepts ColumnExpr, array literals, and scalar ComparisonArg variants", () => {
    const rCol = strCol.maxBy($df.col<number>("score"));
    const rArr = strCol.maxBy([10, 20, 5]);
    const rNum = numCol.maxBy(2);
    const rStr = numCol.maxBy("z");
    const rDate = numCol.maxBy(new Date());
    const rBool = numCol.maxBy(true);
    const rBig = numCol.maxBy(10n);

    type _Test2_SameColArr = Expect<Equal<typeof rCol, typeof rArr>>;
    type _Test2_Num = Expect<Equal<typeof rNum, ColumnExpr<number>>>;
    type _Test2_Str = Expect<Equal<typeof rStr, ColumnExpr<number>>>;
    type _Test2_Date = Expect<Equal<typeof rDate, ColumnExpr<number>>>;
    type _Test2_Bool = Expect<Equal<typeof rBool, ColumnExpr<number>>>;
    type _Test2_Big = Expect<Equal<typeof rBig, ColumnExpr<number>>>;
});

testType("Supports alias() preserving ColumnExpr<T>", () => {
    const aliased = strCol.maxBy($df.col<number>("score")).alias("top");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<string>>>;
});

testType("Works in select()", () => {
    const selected = df.select([
        $df.col<string>("name").maxBy($df.col<number>("score")).alias("top")
    ]);
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works in withColumns()", () => {
    const withCol = df.withColumns(
        $df.col<string>("name").maxBy($df.col<number>("score")).alias("top")
    );
    type _Test5_WithColumns = Expect<Equal<typeof withCol extends DataFrame<RowRecord> ? true : false, true>>;
});

testType("Works in groupBy().agg()", () => {
    const grouped = df.groupBy("grp").agg([
        $df.col<string>("name").maxBy($df.col<number>("score")).alias("top")
    ]);
    type _Test6_GroupByAgg = Expect<Equal<typeof grouped, DataFrame<RowRecord>>>;
});

testType("Works with .over() windowing (single and multi-column)", () => {
    const overSingle = strCol.maxBy($df.col<number>("score")).over("grp");
    const overMulti = strCol.maxBy($df.col<number>("score")).over(["grp", "active"]);
    type _Test7_OverSingle = Expect<Equal<typeof overSingle, ColumnExpr<string>>>;
    type _Test7_OverMulti = Expect<Equal<typeof overMulti, ColumnExpr<string>>>;
});

testType("Chaining with downstream ColumnExpr methods", () => {
    const chainedOverAlias = strCol
        .maxBy($df.col<number>("score"))
        .over("grp")
        .alias("top_in_grp");
    const chainedStr = strCol
        .maxBy($df.col<number>("score"))
        .str.toUpperCase();
    const chainedComputedBy = strCol.maxBy(
        $df.col<number>("score").add(10)
    );

    type _Test8_ChainedOverAlias = Expect<Equal<typeof chainedOverAlias, ColumnExpr<string>>>;
    type _Test8_ChainedStr = Expect<Equal<typeof chainedStr, ColumnExpr<string>>>;
    type _Test8_ChainedComputedBy = Expect<Equal<typeof chainedComputedBy, ColumnExpr<string>>>;
});

testType("Negative: missing required argument", () => {
    // @ts-expect-error - maxBy() requires an argument
    numCol.maxBy();
});

testType("Negative: extra unexpected arguments", () => {
    // @ts-expect-error - maxBy() accepts only 1 argument
    numCol.maxBy($df.col<number>("score"), "extra");
});

testType("Negative: invalid argument types", () => {
    // @ts-expect-error - plain object is not a valid ComparisonArg
    numCol.maxBy({ score: 1 });

    // @ts-expect-error - function is not a valid ComparisonArg
    numCol.maxBy(() => 1);
});
