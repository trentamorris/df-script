import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false], s: ["x", "y"] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");
const strCol = $df.col<string>("s");

testType("Method exists on ColumnExpr", () => {
    const fn = numCol.shift;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof numCol.shift>>;
});

testType("Default argument preserves ColumnExpr<T>", () => {
    const resNum = numCol.shift();
    type _Test2_Num = Expect<Equal<typeof resNum, ColumnExpr<number>>>;
    const resStr = strCol.shift();
    type _Test2_Str = Expect<Equal<typeof resStr, ColumnExpr<string>>>;
    const resBool = boolCol.shift();
    type _Test2_Bool = Expect<Equal<typeof resBool, ColumnExpr<boolean>>>;
});

testType("Accepts numeric offset and ShiftOptions", () => {
    const resPos = numCol.shift(2);
    type _Test3_Pos = Expect<Equal<typeof resPos, ColumnExpr<number>>>;
    const resNeg = numCol.shift(-1, { fillValue: 0 });
    type _Test3_Neg = Expect<Equal<typeof resNeg, ColumnExpr<number>>>;
    const resEmptyOpts = numCol.shift(1, {});
    type _Test3_EmptyOpts = Expect<Equal<typeof resEmptyOpts, ColumnExpr<number>>>;
});

testType("Supports chaining with alias() and over()", () => {
    const aliased = numCol.shift(1).alias("out");
    type _Test4_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
    const windowed = numCol.shift(1).over("b").alias("win");
    type _Test4_Over = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
});

testType("Works inside df.select() and df.withColumns()", () => {
    const selected = df.select(numCol.shift(1).alias("out"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
    const added = df.withColumns({ out: numCol.shift(-1) });
    type _Test5_WithColumns = Expect<Equal<typeof added, DataFrame<RowRecord>>>;
});

testType("Negative: non-numeric offset argument", () => {
    // @ts-expect-error - shift offset must be a number
    numCol.shift("1");
});

testType("Negative: non-object options argument", () => {
    // @ts-expect-error - shift options must be an object
    numCol.shift(1, "invalid");
});
