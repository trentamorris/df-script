import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");
const strCol = $df.col<string>("s");

testType("Default entropy() returns ColumnExpr<number | null>", () => {
    const res = numCol.entropy();
    type _Test1 = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
});

testType("entropy({ base, normalize }) accepts EntropyOptions", () => {
    const res = strCol.entropy({ base: 2, normalize: true });
    type _Test2 = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
});

testType("entropy({}) accepts empty options object", () => {
    const res = numCol.entropy({});
    type _Test3 = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.entropy({ base: 10 }).alias("h");
    type _Test4 = Expect<Equal<typeof aliased, ColumnExpr<number | null>>>;
});

testType("Negative: invalid base type", () => {
    // @ts-expect-error - base must be a number
    numCol.entropy({ base: "2" });
});

testType("Negative: invalid normalize type", () => {
    // @ts-expect-error - normalize must be a boolean
    numCol.entropy({ normalize: "yes" });
});
