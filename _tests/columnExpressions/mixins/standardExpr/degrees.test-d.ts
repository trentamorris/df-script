import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");

/** 1. Returns ColumnExpr<number> */
{
    const res = numCol.degrees();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 2. Supports chaining with alias() */
{
    const aliased = numCol.degrees().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
}

/** 3. Works inside df.select() */
{
    const selected = df.select(numCol.degrees().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 4. Supports chaining with other numeric methods */
{
    const chained = numCol.degrees().round(2).abs();
    type _Test4_Chain = Expect<Equal<typeof chained, ColumnExpr<number>>>;
}

/** 5. Works on $df.lit() */
{
    const litDeg = $df.lit(Math.PI).degrees();
    type _Test5_Lit = Expect<Equal<typeof litDeg, ColumnExpr<number>>>;
}

/** 6. Negative: unexpected string argument */
{
    // @ts-expect-error - degrees() takes 0 arguments
    numCol.degrees("invalid");
}

/** 7. Negative: unexpected number argument */
{
    // @ts-expect-error - degrees() takes 0 arguments
    numCol.degrees(123);
}

/** 8. Negative: unexpected boolean argument */
{
    // @ts-expect-error - degrees() takes 0 arguments
    numCol.degrees(true);
}

/** 9. Negative: unexpected object argument */
{
    // @ts-expect-error - degrees() takes 0 arguments
    numCol.degrees({});
}

/** 10. Works inside withColumns() */
{
    const wc = df.withColumns({ deg: numCol.degrees() });
    type _Test10_WithColumns = Expect<Equal<typeof wc, DataFrame<RowRecord>>>;
}

/** 11. Works inside groupBy().agg() */
{
    const agged = df.groupBy("b").agg(numCol.degrees().sum().alias("deg_sum"));
    type _Test11_GroupByAgg = Expect<Equal<typeof agged, DataFrame<RowRecord>>>;
}

/** 12. Works inside arr.eval() */
{
    const arrEval = $df.col<number[]>("a").arr.eval($df.element<number>().degrees());
    type _Test12_ArrEval = Expect<Equal<typeof arrEval, ColumnExpr<number[]>>>;
}

/** 13. Works with .over() */
{
    const windowed = numCol.degrees().sum().over("b");
    type _Test13_Over = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
}

/** 14. Current typing: degrees() is available on ColumnExpr<string> */
{
    const strCol = $df.col<string>("s");
    strCol.degrees();
}
