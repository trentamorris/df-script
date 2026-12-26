import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false], c: ["x", "y"] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");
const strCol = $df.col<string>("c");

/** 1. Return type is ColumnExpr<boolean> */
{
    const res = numCol.isUnique();
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 2. Return type on boolean column */
{
    const res = boolCol.isUnique();
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 3. Return type on string column */
{
    const res = strCol.isUnique();
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 4. Supports chaining with alias() */
{
    const aliased = numCol.isUnique().alias("out");
    type _Test = Expect<Equal<typeof aliased, ColumnExpr<boolean>>>;
}

/** 5. Supports chaining with over() */
{
    const win = numCol.isUnique().over("g");
    type _Test = Expect<Equal<typeof win, ColumnExpr<boolean>>>;
}

/** 6. Supports chaining with not() */
{
    const negated = numCol.isUnique().not();
    type _Test = Expect<Equal<typeof negated, ColumnExpr<boolean>>>;
}

/** 7. Works inside df.select() */
{
    const selected = df.select(numCol.isUnique().alias("out"));
    type _Test = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 8. Works inside df.withColumns() */
{
    const withCol = df.withColumns(numCol.isUnique().alias("out"));
    type _Test = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
}

/** 9. Works inside df.filter() */
{
    const filtered = df.filter(numCol.isUnique());
    type _Test = Expect<Equal<typeof filtered, DataFrame<RowRecord>>>;
}

/** 10. Negative: unexpected string argument */
{
    // @ts-expect-error - isUnique() takes 0 arguments
    boolCol.isUnique("invalid");
}

/** 11. Negative: unexpected number argument */
{
    // @ts-expect-error - isUnique() takes 0 arguments
    numCol.isUnique(123);
}

/** 12. Negative: unexpected object argument */
{
    // @ts-expect-error - isUnique() takes 0 arguments
    strCol.isUnique({});
}
