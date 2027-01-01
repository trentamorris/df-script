import { $df } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";

testType("Function exists on $df", () => {
    const fn = ($df as Record<string, unknown>)["concat"];
    type _Test = Expect<Equal<typeof fn, unknown>>;
});

testType("Negative: $df.dataFrame rejects invalid input", () => {
    // @ts-expect-error - invalid DataFrameDataArg
    $df.dataFrame(123);
});
