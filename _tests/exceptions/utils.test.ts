import { test } from "../testHelper";
import {
    assertColumnExists,
    assertHeight,
    assertNotNull,
    ColumnNotFoundError,
    ShapeError,
    InvalidArgumentError
} from "../../src/exceptions";

console.log("Running exceptions/utils.test.ts...");

/** 1. assertColumnExists succeeds for existing column */
test("1. assertColumnExists succeeds for existing column", () => {
    const sampleCols = { a: [1, 2], b: ["x", "y"] };
    assertColumnExists("a", sampleCols, "Select column");
});

/** 2. assertColumnExists throws ColumnNotFoundError for missing column */
test("2. assertColumnExists throws ColumnNotFoundError for missing column", () => {
    const sampleCols = { a: [1, 2], b: ["x", "y"] };
    try {
        assertColumnExists("missing", sampleCols, "Select column");
        throw new Error("Expected ColumnNotFoundError from assertColumnExists");
    } catch (err: any) {
        if (!(err instanceof ColumnNotFoundError)) {
            throw new Error(`Expected ColumnNotFoundError, got ${err}`);
        }
        if (err.message !== 'Select column "missing" does not exist.') {
            throw new Error(`Unexpected assertColumnExists message: ${err.message}`);
        }
    }
});

/** 3. assertHeight returns 0 for empty object without explicit height */
test("3. assertHeight returns 0 for empty object without explicit height", () => {
    if (assertHeight({}) !== 0) {
        throw new Error("Expected assertHeight({}) to return 0");
    }
});

/** 4. assertHeight returns explicit height for empty object */
test("4. assertHeight returns explicit height for empty object", () => {
    if (assertHeight({}, 5) !== 5) {
        throw new Error("Expected assertHeight({}, 5) to return 5");
    }
});

/** 5. assertHeight infers matching height from array and typed array columns */
test("5. assertHeight infers matching height from array and typed array columns", () => {
    if (assertHeight({ a: [1, 2, 3], b: new Int32Array([4, 5, 6]) }) !== 3) {
        throw new Error("Expected assertHeight to infer height 3");
    }
});

/** 6. assertHeight throws ShapeError on mismatched column lengths */
test("6. assertHeight throws ShapeError on mismatched column lengths", () => {
    try {
        assertHeight({ a: [1, 2], b: [1, 2, 3] });
        throw new Error("Expected ShapeError from mismatched column lengths");
    } catch (err: any) {
        if (!(err instanceof ShapeError) || !err.message.includes('Column "b" has length 3, but DataFrame height is 2')) {
            throw new Error(`Unexpected assertHeight error: ${err}`);
        }
    }
});

/** 7. assertHeight throws ShapeError on explicit height mismatch */
test("7. assertHeight throws ShapeError on explicit height mismatch", () => {
    try {
        assertHeight({ a: [1, 2] }, 4);
        throw new Error("Expected ShapeError from explicit height mismatch");
    } catch (err: any) {
        if (!(err instanceof ShapeError) || !err.message.includes('Column "a" has length 2, but DataFrame height is 4')) {
            throw new Error(`Unexpected assertHeight explicit error: ${err}`);
        }
    }
});

/** 8. assertNotNull returns non-nullish values unchanged */
test("8. assertNotNull returns non-nullish values unchanged", () => {
    if (assertNotNull(123) !== 123) throw new Error("assertNotNull(123) mismatch");
    if (assertNotNull(false) !== false) throw new Error("assertNotNull(false) mismatch");
    if (assertNotNull("") !== "") throw new Error("assertNotNull('') mismatch");
});

/** 9. assertNotNull throws InvalidArgumentError with custom message for null */
test("9. assertNotNull throws InvalidArgumentError with custom message for null", () => {
    try {
        assertNotNull(null, "Cannot be null");
        throw new Error("Expected InvalidArgumentError from assertNotNull(null)");
    } catch (err: any) {
        if (!(err instanceof InvalidArgumentError) || err.message !== "Cannot be null") {
            throw new Error(`assertNotNull(null) error mismatch: ${err}`);
        }
    }
});

/** 10. assertNotNull throws InvalidArgumentError with default message for undefined */
test("10. assertNotNull throws InvalidArgumentError with default message for undefined", () => {
    try {
        assertNotNull(undefined);
        throw new Error("Expected InvalidArgumentError from assertNotNull(undefined)");
    } catch (err: any) {
        if (!(err instanceof InvalidArgumentError) || err.message !== "Value cannot be null or undefined") {
            throw new Error(`assertNotNull(undefined) default message mismatch: ${err}`);
        }
    }
});
