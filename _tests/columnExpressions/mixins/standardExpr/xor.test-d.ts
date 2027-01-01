import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [true, false], b: [false, true] });
const boolCol = $df.col<boolean>("a");

const res1 = boolCol.xor(true);

testType("Accepts boolean literal and returns ColumnExpr<boolean>", () => {
    type _Test1_Bool = Expect<Equal<typeof res1, ColumnExpr<boolean>>>;
});

testType("Accepts ColumnExpr and boolean array", () => {
    const resCol = boolCol.xor($df.col<boolean>("b"));
    const resArr = boolCol.xor([true, false]);
    type _Test2_Expr = Expect<Equal<typeof res1, typeof resCol>>;
    type _Test2_Arr = Expect<Equal<typeof res1, typeof resArr>>;
});

testType("Supports chaining with alias() and not()", () => {
    const aliased = boolCol.xor(true).alias("out");
    const negated = boolCol.xor($df.col<boolean>("b")).not();
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<boolean>>>;
    type _Test3_Not = Expect<Equal<typeof negated, ColumnExpr<boolean>>>;
});

testType("Works inside select(), withColumns(), and filter()", () => {
    const selected = df.select([boolCol.xor($df.col<boolean>("b")).alias("x")]);
    const withRes = df.withColumns({ x: boolCol.xor(true) });
    const filtered = df.filter(boolCol.xor($df.col<boolean>("b")));
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
    type _Test4_With = Expect<Equal<typeof withRes, DataFrame<RowRecord>>>;
    type _Test4_Filter = Expect<Equal<typeof filtered, DataFrame<RowRecord>>>;
});

testType("Negative: missing required argument", () => {
    // @ts-expect-error - xor() requires an argument
    boolCol.xor();
});
