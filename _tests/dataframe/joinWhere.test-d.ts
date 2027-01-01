import type { DataFrame } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";
import { $df } from "df-script";

interface EventRow {
    id: number;
    val: number;
}

interface RangeRow {
    minVal: number;
    maxVal: number;
    label: string;
}

declare const events: DataFrame<EventRow>;
declare const ranges: DataFrame<RangeRow>;

testType("Default joinWhere infers merged schema DataFrame<EventRow & RangeRow>", () => {
    const whereDefault = events.joinWhere(ranges, $df.col("val").ge($df.col("minVal")));
    type _Test1_DefaultMerged = Expect<Equal<typeof whereDefault, DataFrame<EventRow & RangeRow>>>;
});

testType("Default joinWhere .columns reflects merged key union", () => {
    const whereDefault = events.joinWhere(ranges, $df.col("val").ge($df.col("minVal")));
    const colsDefault = whereDefault.columns;
    type _Test2_DefaultColumns = Expect<Equal<typeof colsDefault, Array<"id" | "val" | "minVal" | "maxVal" | "label">>>;
});

testType("Explicit result type R preserves merged schema", () => {
    const whereTyped = events.joinWhere<RangeRow, EventRow & RangeRow>(
        ranges,
        $df.col("val").ge($df.col("minVal")),
        $df.col("val").le($df.col("maxVal"))
    );
    type _Test3_ExplicitResult = Expect<Equal<typeof whereTyped, DataFrame<EventRow & RangeRow>>>;
});

testType("toDicts() on explicitly typed joinWhere reflects merged record type", () => {
    const whereTyped = events.joinWhere<RangeRow, EventRow & RangeRow>(
        ranges,
        $df.col("val").ge($df.col("minVal")),
        $df.col("val").le($df.col("maxVal"))
    );
    const rowsTyped = whereTyped.toDicts();
    type _Test4_ToDictsTyped = Expect<Equal<typeof rowsTyped, Array<EventRow & RangeRow>>>;
});

testType("Array of predicates + JoinWhereOptions preserves merged schema", () => {
    const whereArrayOpts = events.joinWhere(
        ranges,
        [$df.col("val").ge($df.col("minVal")), $df.col("val").le($df.col("maxVal"))],
        { how: "left", suffixes: ["", "_r"] }
    );
    type _Test5_ArrayAndOptions = Expect<Equal<typeof whereArrayOpts, DataFrame<EventRow & RangeRow>>>;
});

testType("Chaining joinWhere -> filter -> select -> item preserves exact scalar type", () => {
    const chainedLabel = events
        .joinWhere(ranges, $df.col("val").ge($df.col("minVal")))
        .filter($df.col("id").gt(0))
        .select<{ id: number; label: string }>("id", "label")
        .item(0, "label");
    type _Test6_ChainedItem = Expect<Equal<typeof chainedLabel, string>>;
});

testType("Negative type test: joinWhere requires a DataFrame", () => {
    // @ts-expect-error - joinWhere requires a DataFrame
    events.joinWhere({ minVal: 0 }, $df.col("val").ge(0));
});

testType("Negative type test: invalid \"how\" option in joinWhere", () => {
    // @ts-expect-error - invalid "how" option in joinWhere
    events.joinWhere(ranges, $df.col("val").ge(0), { how: "outer" });
});
