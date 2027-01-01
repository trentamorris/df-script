import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const boolCol = $df.col<boolean>("b");

const res1 = boolCol.and(true);

testType("Accepts boolean literal and returns ColumnExpr<boolean>", () => {
    type _Test1_Bool = Expect<Equal<typeof res1, ColumnExpr<boolean>>>;
});

testType("Accepts null literal", () => {
    const resNull = boolCol.and(null);
    type _Test2_Null = Expect<Equal<typeof resNull, ColumnExpr<boolean>>>;
});

testType("Accepts ColumnExpr", () => {
    const resExpr = boolCol.and($df.col<boolean>("c"));
    type _Test3_Expr = Expect<Equal<typeof resExpr, ColumnExpr<boolean>>>;
});

testType("Accepts $df.lit()", () => {
    const resLit = boolCol.and($df.lit(false));
    type _Test4_Lit = Expect<Equal<typeof resLit, ColumnExpr<boolean>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = boolCol.and(true).alias("out");
    type _Test5_Alias = Expect<Equal<typeof aliased, ColumnExpr<boolean>>>;
});

testType("Supports chaining another .and()", () => {
    const chained = boolCol.and(true).and(false);
    type _Test6_Chain = Expect<Equal<typeof chained, ColumnExpr<boolean>>>;
});

testType("Negative: missing required argument", () => {
    // @ts-expect-error - and() requires an argument
    boolCol.and();
});
