import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");
const strCol = $df.col<string>("s");
const dateCol = $df.col<Date>("d");
const bigCol = $df.col<bigint>("b");

testType("Return type is ColumnExpr<boolean> for default options", () => {
    const res = numCol.between(1, 10);
    type _T1 = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
});

testType("Return type is ColumnExpr<boolean> for all closed modes", () => {
    const rBoth = numCol.between(1, 10, { closed: "both" });
    const rLeft = numCol.between(1, 10, { closed: "left" });
    const rRight = numCol.between(1, 10, { closed: "right" });
    const rNone = numCol.between(1, 10, { closed: "none" });
    type _T2a = Expect<Equal<typeof rBoth, ColumnExpr<boolean>>>;
    type _T2b = Expect<Equal<typeof rLeft, ColumnExpr<boolean>>>;
    type _T2c = Expect<Equal<typeof rRight, ColumnExpr<boolean>>>;
    type _T2d = Expect<Equal<typeof rNone, ColumnExpr<boolean>>>;
});

testType("Accepts ColumnExpr and $df.lit() bounds", () => {
    const rCol = numCol.between($df.col("lo"), $df.col("hi"));
    const rLit = numCol.between($df.lit(0), $df.lit(100));
    type _T3a = Expect<Equal<typeof rCol, ColumnExpr<boolean>>>;
    type _T3b = Expect<Equal<typeof rLit, ColumnExpr<boolean>>>;
});

testType("Accepts string, Date, and bigint bounds", () => {
    const rStr = strCol.between("a", "z");
    const rDate = dateCol.between(new Date(0), new Date(1000));
    const rBig = bigCol.between(0n, 10n);
    type _T4a = Expect<Equal<typeof rStr, ColumnExpr<boolean>>>;
    type _T4b = Expect<Equal<typeof rDate, ColumnExpr<boolean>>>;
    type _T4c = Expect<Equal<typeof rBig, ColumnExpr<boolean>>>;
});

testType("Negative check: invalid closed mode is rejected", () => {
    // @ts-expect-error invalid closed option
    numCol.between(1, 10, { closed: "invalid" });
});

testType("Negative check: missing upper bound argument is rejected", () => {
    // @ts-expect-error upper bound is required
    numCol.between(1);
});
