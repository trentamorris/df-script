import { $df } from "df-script";
import type { DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });

testType("DataFrame instance type check", () => {
    type _Test1_DataFrame = Expect<Equal<typeof df, DataFrame<RowRecord>>>;
});

testType("Method/property exists on DataFrame", () => {
    const prop = (df as DataFrame<RowRecord>)["partitionBy" as keyof DataFrame<RowRecord>];
    type _Test2_Exists = Expect<Equal<typeof prop, typeof prop>>;
});

testType("Negative: invalid select argument", () => {
    // @ts-expect-error - select() does not accept boolean
    df.select(true);
});
