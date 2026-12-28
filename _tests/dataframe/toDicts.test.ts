import { test } from "../testHelper";
import { DataFrame, DataTypeRegistry } from "df-script";

console.log("Running dataframe/toDicts.test.ts...");

const data = [
    { id: 1, name: "Alice" },
    { id: 2, name: "Bob" }
];

const df = new DataFrame(data);

/** 1. Height, schema inference, and toDicts */
test("1. Height, schema inference, and toDicts", () => {
    if (df.height !== 2) {
        throw new Error(`Expected height 2, got ${df.height}`);
    }

    const schema = df.schema;
    if (schema.id.name !== "Int32") {
        throw new Error(`Expected id to be Int32, got ${schema.id.name}`);
    }
    if (schema.name.name !== "Utf8") {
        throw new Error(`Expected name to be Utf8, got ${schema.name.name}`);
    }

    const collected = df.toDicts();
    if (collected.length !== 2) {
        throw new Error(`Expected collected length 2, got ${collected.length}`);
    }
});

/** 2. Edge case: empty array constructor */
test("2. Edge case: empty array constructor", () => {
    const dfEmptyArr = new DataFrame([]);
    if (dfEmptyArr.height !== 0) throw new Error("Empty array constructor height != 0");
    if (Object.keys(dfEmptyArr.schema).length !== 0) throw new Error("Empty array schema should be empty");
});

/** 3. Edge case: empty object constructor */
test("3. Edge case: empty object constructor", () => {
    const dfEmptyObj = new DataFrame({});
    if (dfEmptyObj.height !== 0) throw new Error("Empty object constructor height != 0");
    if (Object.keys(dfEmptyObj.schema).length !== 0) throw new Error("Empty obj schema should be empty");
});

/** 4. Edge case: null input constructor fallback */
test("4. Edge case: null input constructor fallback", () => {
    const dfNullData = new DataFrame(null as any);
    if (dfNullData.height !== 0) throw new Error("Null data fallback height != 0");
});

/** 5. Explicit schema with partial/missing columns */
test("5. Explicit schema with partial/missing columns", () => {
    const dfPartialSchema = new DataFrame<{ a: number; b: string | null }>([{ a: 1 } as any], {
        a: DataTypeRegistry.Int32,
        b: DataTypeRegistry.Utf8
    }, 1);
    if (dfPartialSchema.height !== 1) throw new Error("dfPartialSchema height != 1");
    if (dfPartialSchema.schema.b !== DataTypeRegistry.Utf8) throw new Error("dfPartialSchema missing schema column not registered");
    if (dfPartialSchema._columns.b[0] !== null) throw new Error("Missing schema column should be null-padded");
});

/** 6. toArray on populated DataFrame column */
test("6. toArray on populated DataFrame column", () => {
    const resArray = df.toArray("name");
    if (!Array.isArray(resArray) || resArray.length !== 2 || resArray[0] !== "Alice") {
        throw new Error("toArray string column mismatch");
    }
});

/** 7. toArray on empty DataFrame with defined column */
test("7. toArray on empty DataFrame with defined column", () => {
    const dfEmptyWithCols = new DataFrame({ id: [] });
    const emptyArrRes = dfEmptyWithCols.toArray("id");
    if (!Array.isArray(emptyArrRes) || emptyArrRes.length !== 0) {
        throw new Error("toArray on empty df should be []");
    }
});

/** 8. toArray on empty DataFrame with non-existent column throws ColumnNotFoundError */
test("8. toArray on empty DataFrame with non-existent column throws ColumnNotFoundError", () => {
    const dfEmptyArr = new DataFrame([]);
    let threwMissingOnEmpty = false;
    try {
        dfEmptyArr.toArray("id");
    } catch (e: any) {
        threwMissingOnEmpty = true;
    }
    if (!threwMissingOnEmpty) {
        throw new Error("toArray with non-existent column should throw ColumnNotFoundError");
    }
});
