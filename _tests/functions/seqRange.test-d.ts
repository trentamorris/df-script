import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";

testType("Numeric value infers ColumnExpr<number>", () => {
    const s1 = $df.seqRange(1, { step: 2 });
    type _Test = Expect<Equal<typeof s1, ColumnExpr<number>>>;
});

testType("String value in constant mode infers ColumnExpr<string>", () => {
    const s2 = $df.seqRange("x", { mode: "constant" });
    type _Test = Expect<Equal<typeof s2, ColumnExpr<string>>>;
});

testType("Explicit generic overrides inferred type", () => {
    const s3 = $df.seqRange<number | null>(null, { mode: "constant" });
    type _Test = Expect<Equal<typeof s3, ColumnExpr<number | null>>>;
});

testType("Negative: missing value argument", () => {
    // @ts-expect-error - missing value argument
    $df.seqRange();
});

testType("Negative: invalid mode", () => {
    // @ts-expect-error - invalid mode
    $df.seqRange(1, { mode: "invalid" });
});
