import { $df } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";

testType("when().then().otherwise() preserves WhenThen type", () => {
    const w1 = $df.when($df.col("a").gt(0)).then("pos");
    const w2 = w1.otherwise("non-pos");
    type _Test = Expect<Equal<typeof w1, typeof w2>>;
});

testType("Chained when().then().otherwise() preserves WhenThen type", () => {
    const w1 = $df.when($df.col("a").gt(0)).then("pos");
    const w3 = w1.when($df.col("a").lt(0)).then("neg").otherwise("zero");
    type _Test = Expect<Equal<typeof w1, typeof w3>>;
});

testType("Negative: missing predicate", () => {
    // @ts-expect-error - missing predicate
    $df.when();
});

testType("Negative: cannot call otherwise before then", () => {
    // @ts-expect-error - cannot call otherwise before then
    $df.when($df.col("a").gt(0)).otherwise("x");
});
