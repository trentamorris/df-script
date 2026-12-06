import { $df } from "df-script";
import type { DataFrame, GroupedData, RowRecord } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });

/** 1. DataFrame instance type check */
{
    type _Test1_DataFrame = Expect<Equal<typeof df, DataFrame<RowRecord>>>;
}

/** 2. Positive: expression and mixed keys in groupBy */
{
    const g1 = df.groupBy($df.col("a").add(1));
    type _Test4_ExprGroupBy = Expect<Equal<typeof g1, ReturnType<typeof df.groupBy>>>;

    const g2 = df.groupBy(["a", $df.col("b").str.trim()]);
    type _Test5_MixedGroupBy = Expect<Equal<typeof g2, ReturnType<typeof df.groupBy>>>;
}

/** 3. Negative: invalid groupBy arguments */
{
    // @ts-expect-error - groupBy() does not accept number
    df.groupBy(123);
    // @ts-expect-error - groupBy() does not accept plain object
    df.groupBy({ bad: true });
    // @ts-expect-error - groupBy() does not accept boolean
    df.groupBy(true);
}

/** 4. Typed DataFrame key narrowing */
{
    interface Employee {
        dept: string;
        role: string;
        salary: number;
    }
    const empDf = null as unknown as DataFrame<Employee>;
    const gSingle = empDf.groupBy("dept");
    type _Test6_SingleKey = Expect<Equal<typeof gSingle, GroupedData<Employee, "dept">>>;
    const gMulti = empDf.groupBy(["dept", "role"]);
    type _Test7_MultiKey = Expect<Equal<typeof gMulti, GroupedData<Employee, "dept" | "role">>>;
    // @ts-expect-error - non-existent column name on typed DataFrame
    empDf.groupBy("non_existent_col");
    // @ts-expect-error - invalid column in multi-key array
    empDf.groupBy(["dept", "non_existent_col"]);
}
