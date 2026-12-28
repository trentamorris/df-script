import { test } from "../testHelper";
export {};

import { $df } from "../../src";
import {
    DFScriptError,
    DataFrameError,
    ColumnNotFoundError,
    SchemaError,
    ComputeError,
    ShapeError,
    InvalidArgumentError,
    IOStreamError
} from "../../src/exceptions";

console.log("Running exceptions/exceptions.test.ts...");

/** 1. DFScriptError direct instantiation, name, message, and stack */
test("1. DFScriptError direct instantiation, name, message, and stack", () => {
    const baseErr = new DFScriptError("base message");
    if (!(baseErr instanceof Error) || !(baseErr instanceof DFScriptError)) {
        throw new Error("DFScriptError prototype chain failed");
    }
    if (baseErr.name !== "DFScriptError" || baseErr.message !== "base message") {
        throw new Error("DFScriptError name or message mismatch");
    }
    if (typeof baseErr.stack !== "string") {
        throw new Error("Expected DFScriptError stack trace");
    }
});

/** 2. DataFrameError direct instantiation, prototype chain, name, and message */
test("2. DataFrameError direct instantiation, prototype chain, name, and message", () => {
    const dfErr = new DataFrameError("df message");
    if (!(dfErr instanceof Error) || !(dfErr instanceof DFScriptError) || !(dfErr instanceof DataFrameError)) {
        throw new Error("DataFrameError prototype chain failed");
    }
    if (dfErr.name !== "DataFrameError" || dfErr.message !== "df message") {
        throw new Error("DataFrameError name or message mismatch");
    }
});

/** 3. ColumnNotFoundError default message and prototype chain */
test("3. ColumnNotFoundError default message and prototype chain", () => {
    const colDefaultErr = new ColumnNotFoundError("price");
    if (!(colDefaultErr instanceof Error) || !(colDefaultErr instanceof DFScriptError) || !(colDefaultErr instanceof DataFrameError) || !(colDefaultErr instanceof ColumnNotFoundError)) {
        throw new Error("ColumnNotFoundError prototype chain failed");
    }
    if (colDefaultErr.name !== "ColumnNotFoundError" || colDefaultErr.message !== 'Column "price" does not exist in the DataFrame.') {
        throw new Error(`ColumnNotFoundError default message mismatch: ${colDefaultErr.message}`);
    }
});

/** 4. ColumnNotFoundError custom message */
test("4. ColumnNotFoundError custom message", () => {
    const colCustomErr = new ColumnNotFoundError("price", "Custom missing column error");
    if (colCustomErr.message !== "Custom missing column error") {
        throw new Error(`ColumnNotFoundError custom message mismatch: ${colCustomErr.message}`);
    }
});

/** 5. SchemaError instantiation and prototype chain */
test("5. SchemaError instantiation and prototype chain", () => {
    const inst = new SchemaError("SchemaError msg");
    if (!(inst instanceof Error) || !(inst instanceof DFScriptError) || !(inst instanceof SchemaError)) {
        throw new Error("SchemaError prototype chain failed");
    }
    if (inst.name !== "SchemaError" || inst.message !== "SchemaError msg") {
        throw new Error("SchemaError properties failed");
    }
});

/** 6. ComputeError instantiation and prototype chain */
test("6. ComputeError instantiation and prototype chain", () => {
    const inst = new ComputeError("ComputeError msg");
    if (!(inst instanceof Error) || !(inst instanceof DFScriptError) || !(inst instanceof ComputeError)) {
        throw new Error("ComputeError prototype chain failed");
    }
    if (inst.name !== "ComputeError" || inst.message !== "ComputeError msg") {
        throw new Error("ComputeError properties failed");
    }
});

/** 7. ShapeError instantiation and prototype chain */
test("7. ShapeError instantiation and prototype chain", () => {
    const inst = new ShapeError("ShapeError msg");
    if (!(inst instanceof Error) || !(inst instanceof DFScriptError) || !(inst instanceof ShapeError)) {
        throw new Error("ShapeError prototype chain failed");
    }
    if (inst.name !== "ShapeError" || inst.message !== "ShapeError msg") {
        throw new Error("ShapeError properties failed");
    }
});

/** 8. InvalidArgumentError instantiation and prototype chain */
test("8. InvalidArgumentError instantiation and prototype chain", () => {
    const inst = new InvalidArgumentError("InvalidArgumentError msg");
    if (!(inst instanceof Error) || !(inst instanceof DFScriptError) || !(inst instanceof InvalidArgumentError)) {
        throw new Error("InvalidArgumentError prototype chain failed");
    }
    if (inst.name !== "InvalidArgumentError" || inst.message !== "InvalidArgumentError msg") {
        throw new Error("InvalidArgumentError properties failed");
    }
});

/** 9. IOStreamError instantiation and prototype chain */
test("9. IOStreamError instantiation and prototype chain", () => {
    const inst = new IOStreamError("IOStreamError msg");
    if (!(inst instanceof Error) || !(inst instanceof DFScriptError) || !(inst instanceof IOStreamError)) {
        throw new Error("IOStreamError prototype chain failed");
    }
    if (inst.name !== "IOStreamError" || inst.message !== "IOStreamError msg") {
        throw new Error("IOStreamError properties failed");
    }
});

/** 10. DataFrame.toArray throws ColumnNotFoundError for missing column */
test("10. DataFrame.toArray throws ColumnNotFoundError for missing column", () => {
    try {
        const df = $df.dataFrame([{ a: 1 }]);
        df.toArray("non_existent" as any);
        throw new Error("Expected ColumnNotFoundError but no error was thrown");
    } catch (err: any) {
        if (!(err instanceof ColumnNotFoundError) || !(err instanceof DFScriptError) || !(err instanceof Error)) {
            throw new Error(`Expected ColumnNotFoundError, got: ${err}`);
        }
    }
});

/** 11. ColumnExpr arr.get out-of-bounds throws ComputeError when nullOnOutOfBounds is false */
test("11. ColumnExpr arr.get out-of-bounds throws ComputeError when nullOnOutOfBounds is false", () => {
    try {
        const df = $df.dataFrame([{ a: [1, 2, 3] }]);
        df.select($df.col("a").arr.get(5, false)).toDicts();
        throw new Error("Expected ComputeError but no error was thrown");
    } catch (err: any) {
        if (!(err instanceof ComputeError)) {
            throw new Error(`Expected ComputeError, got: ${err}`);
        }
    }
});

/** 12. ColumnExpr quantile throws ComputeError for out-of-range quantile */
test("12. ColumnExpr quantile throws ComputeError for out-of-range quantile", () => {
    try {
        const df = $df.dataFrame([{ a: 1 }]);
        df.select($df.col("a").quantile(1.5)).toDicts();
        throw new Error("Expected ComputeError but no error was thrown");
    } catch (err: any) {
        if (!(err instanceof ComputeError)) {
            throw new Error(`Expected ComputeError, got: ${err}`);
        }
    }
});

