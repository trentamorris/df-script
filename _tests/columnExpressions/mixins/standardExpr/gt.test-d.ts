import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");
const strCol = $df.col<string>("s");
const dateCol = $df.col<Date>("d");
const bigCol = $df.col<bigint>("n");
const boolCol = $df.col<boolean>("b");

testType("Accepts numeric scalar literal", () => {
    const res = numCol.gt(10);
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Accepts ColumnExpr", () => {
    const res = numCol.gt($df.col<number>("b"));
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Accepts string scalar literal", () => {
    const res = strCol.gt("banana");
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Accepts Date scalar literal", () => {
    const res = dateCol.gt(new Date());
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Accepts bigint scalar literal", () => {
    const res = bigCol.gt(10n);
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Accepts boolean scalar literal", () => {
    const res = boolCol.gt(true);
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Accepts null literal", () => {
    const res = numCol.gt(null);
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Accepts array literal", () => {
    const res = numCol.gt([1, 2, 3]);
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.gt(10).alias("out");
    type _Test = Expect<Equal<typeof aliased, ColumnExpr<boolean>>>;
});

testType("Supports chaining with not()", () => {
    const negated = numCol.gt(10).not();
    type _Test = Expect<Equal<typeof negated, ColumnExpr<boolean>>>;
});

testType("Negative: missing required argument", () => {
    // @ts-expect-error - gt() requires an argument
    numCol.gt();
});

testType("Negative: too many arguments", () => {
    // @ts-expect-error - gt() accepts only one argument
    numCol.gt(10, 20);
});
