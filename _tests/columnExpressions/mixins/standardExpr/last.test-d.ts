import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");
const strCol = $df.col<string>("s");
const boolCol = $df.col<boolean>("b");
const nullableCol = $df.col<number | null>("n");

testType("Method exists on ColumnExpr", () => {
    const fn = numCol.last;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof numCol.last>>;
});

testType("Preserves generic element type on return", () => {
    const resNum = numCol.last();
    type _Test2_Num = Expect<Equal<typeof resNum, ColumnExpr<number>>>;

    const resStr = strCol.last();
    type _Test2_Str = Expect<Equal<typeof resStr, ColumnExpr<string>>>;

    const resBool = boolCol.last();
    type _Test2_Bool = Expect<Equal<typeof resBool, ColumnExpr<boolean>>>;

    const resNullable = nullableCol.last();
    type _Test2_Nullable = Expect<Equal<typeof resNullable, ColumnExpr<number | null>>>;
});

testType("Supports chaining with alias() and over()", () => {
    const aliased = numCol.last().alias("last_a");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;

    const windowed = strCol.last().over("g");
    type _Test3_Over = Expect<Equal<typeof windowed, ColumnExpr<string>>>;
});

testType("Rejects unexpected arguments", () => {
    // @ts-expect-error last() takes no arguments
    numCol.last(1);
});
