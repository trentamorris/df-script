import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

const res1 = numCol.lt(10);

testType("Accepts scalar literal", () => {
    type _Test1_Scalar = Expect<Equal<typeof res1, ColumnExpr<any>>>;
});

testType("Accepts ColumnExpr", () => {
    const res2 = numCol.lt($df.col<number>("b"));
    type _Test2_Expr = Expect<Equal<typeof res1, typeof res2>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.lt(10).alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
});

testType("Negative: missing required argument", () => {
    // @ts-expect-error - lt() requires an argument
    numCol.lt();
});

testType("Accepts string, boolean, Date, BigInt, null, and lit() arguments", () => {
    const strRes = $df.col<string>("s").lt("z");
    const boolRes = boolCol.lt(true);
    const dateRes = $df.col<Date>("d").lt(new Date());
    const bigintRes = $df.col<bigint>("bi").lt(10n);
    const nullRes = numCol.lt(null);
    const litRes = numCol.lt($df.lit(5));

    type _Test5_Str = Expect<Equal<typeof strRes, ColumnExpr<boolean>>>;
    type _Test5_Bool = Expect<Equal<typeof boolRes, ColumnExpr<boolean>>>;
    type _Test5_Date = Expect<Equal<typeof dateRes, ColumnExpr<boolean>>>;
    type _Test5_BigInt = Expect<Equal<typeof bigintRes, ColumnExpr<boolean>>>;
    type _Test5_Null = Expect<Equal<typeof nullRes, ColumnExpr<boolean>>>;
    type _Test5_Lit = Expect<Equal<typeof litRes, ColumnExpr<boolean>>>;
});
