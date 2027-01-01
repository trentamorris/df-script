import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const colExpr = $df.col<string>("s");

testType("replace with string pattern and string replacement returns ColumnExpr<string>", () => {
    const res = colExpr.str.replace("a", "b");
    type _Test1 = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("replace with RegExp pattern and replacement function returns ColumnExpr<string>", () => {
    const res = colExpr.str.replace(/a/, (match) => match.toUpperCase());
    type _Test2 = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("replace accepts ReplaceOptions", () => {
    const res = colExpr.str.replace(".", "X", { literal: true, n: 2 });
    type _Test3 = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("Negative: missing replacement argument", () => {
    // @ts-expect-error - replacement argument is required
    colExpr.str.replace("a");
});

testType("Negative: invalid option type", () => {
    // @ts-expect-error - n must be a number
    colExpr.str.replace("a", "b", { n: "2" });
});
