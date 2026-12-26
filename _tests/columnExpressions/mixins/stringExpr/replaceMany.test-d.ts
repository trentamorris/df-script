import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

/** 1. replaceMany returns ColumnExpr<string> with array args */
{
    const expr = colExpr.str.replaceMany(["a", /b/], ["1", "2"]);
    type _Test1_Array = Expect<Equal<typeof expr, ColumnExpr<string>>>;
}

/** 2. replaceMany accepts dictionary mapping */
{
    const expr = colExpr.str.replaceMany({ a: "1", b: "2" });
    type _Test2_Dict = Expect<Equal<typeof expr, ColumnExpr<string>>>;
}

/** 3. replaceMany accepts options object */
{
    const expr = colExpr.str.replaceMany(["a"], ["b"], { literal: true, asciiCaseInsensitive: true });
    type _Test3_Options = Expect<Equal<typeof expr, ColumnExpr<string>>>;
}

/** 4. DataFrame select accepts replaceMany result */
{
    const selected = df.select(colExpr.str.replaceMany(["a"], ["b"]).alias("out"));
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 5. Negative: invalid patterns argument */
{
    // @ts-expect-error - patterns must be array or record
    colExpr.str.replaceMany(123);
}
