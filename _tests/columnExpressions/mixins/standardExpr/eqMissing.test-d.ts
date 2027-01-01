import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");
const strCol = $df.col<string>("s");

testType("Accepts scalar number literal and returns ColumnExpr<boolean>", () => {
    const res = numCol.eqMissing(10);
    type _Check = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Accepts scalar null literal", () => {
    const res = numCol.eqMissing(null);
    type _Check = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Accepts scalar string literal", () => {
    const res = strCol.eqMissing("hello");
    type _Check = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Accepts ColumnExpr operand", () => {
    const res = numCol.eqMissing($df.col<number>("b"));
    type _Check = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Accepts $df.lit() operand", () => {
    const res = numCol.eqMissing($df.lit(null));
    type _Check = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Accepts array literal operand", () => {
    const res = numCol.eqMissing([1, null, 3]);
    type _Check = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.eqMissing(10).alias("out");
    type _Check = Expect<Equal<typeof aliased, ColumnExpr<boolean>>>;
});

testType("Negative: missing required argument", () => {
    // @ts-expect-error - eqMissing() requires an argument
    numCol.eqMissing();
});
