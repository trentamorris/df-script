import type { DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";

interface NestedRow {
    id: number;
    tags: string[];
}

declare const df: DataFrame<NestedRow>;

testType("Default explode without generic falls back to DataFrame<RowRecord>", () => {
    const explodedDefault = df.explode("tags");
    type _Test1_DefaultRowRecord = Expect<Equal<typeof explodedDefault, DataFrame<RowRecord>>>;
});

testType("Default explode .columns is string[]", () => {
    const explodedDefault = df.explode("tags");
    const colsDefault = explodedDefault.columns;
    type _Test2_DefaultColumns = Expect<Equal<typeof colsDefault, string[]>>;
});

testType("Explicit generic U preserves exploded element type", () => {
    const explodedTyped = df.explode<{ id: number; tags: string }>("tags");
    type _Test3_ExplicitSchema = Expect<Equal<typeof explodedTyped, DataFrame<{ id: number; tags: string }>>>;
});

testType("toDicts() on explicitly typed explode reflects scalar element type", () => {
    const explodedTyped = df.explode<{ id: number; tags: string }>("tags");
    const rowsTyped = explodedTyped.toDicts();
    type _Test4_ToDicts = Expect<Equal<typeof rowsTyped, Array<{ id: number; tags: string }>>>;
});

testType("Exploding nullable array column into nullable scalar + chaining select -> item", () => {
    interface NullableNested {
        id: number;
        scores: number[] | null;
    }
    const dfNullable = null as unknown as DataFrame<NullableNested>;
    const chainedItem = dfNullable
        .explode<{ id: number; scores: number | null }>("scores", { emptyAsNull: true })
        .select<{ scores: number | null }>("scores")
        .item(0, "scores");
    type _Test5_NullableExplodeChain = Expect<Equal<typeof chainedItem, number | null>>;
});

testType("Negative type tests", () => {
    // @ts-expect-error - explode requires at least 1 argument
    df.explode();
});
