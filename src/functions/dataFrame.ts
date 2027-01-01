import { DataFrame } from "../dataframe/dataframe";
import type { RowRecord, DataFrameSchema, DataFrameDataArg, StrictOptions } from "../types";

/**
 * Constructs a new DataFrame from an array of row records or a column dictionary.
 *
 * @template T The row record type of the DataFrame.
 * @param {DataFrameDataArg<T>} data Array of row objects or column data dictionary.
 * @param {DataFrameSchema} [schema] Optional explicit column schema mapping.
 * @namespace $df
 * @syntax $df.{symbol}(...)
 * @example
 * // 1. Construct DataFrame from a column dictionary:
 * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
 *
 * @example
 * // 2. Construct DataFrame from an array of row objects:
 * const df = $df.dataFrame([
 * { a: 1, b: "x" },
 * { a: 2, b: "y" }
 * ])
 */
export function dataFrame<T extends RowRecord = RowRecord>(
    data: DataFrameDataArg<T>,
    schema?: DataFrameSchema,
    options: StrictOptions = {}
): DataFrame<T> {
    return new DataFrame<T>(data, schema, undefined, options);
}
