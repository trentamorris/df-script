import type { RowRecord } from "../types";
import { ColumnExpr } from "../columnExpressions/columnExpr";
import { ALL_COLUMNS_MARKER } from "../columnExpressions/constants";

/**
 * Creates an expression targeting all columns in the DataFrame.
 *
 * @namespace $df
 * @syntax $df.{symbol}(...)
 * @example
 * // 1. Select all columns:
 * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
 * df.select($df.all());
 *
 * @example
 * // 2. Apply vectorized transformations across all columns simultaneously:
 * const df = $df.dataFrame({ a: [1, 2, 3], b: [10, 20, 30] });
 * df.select($df.all().mul(10));
 */
export function all<T extends RowRecord = RowRecord>(): ColumnExpr<T> {
    return new ColumnExpr(ALL_COLUMNS_MARKER);
}
