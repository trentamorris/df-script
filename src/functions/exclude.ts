import { ColumnExpr } from "../columnExpressions/columnExpr";
import { ALL_COLUMNS_MARKER } from "../columnExpressions/constants";
import { toValidArray } from "../utils/array";
import type { ColumnKeyArg } from "../types";

/**
 * Creates an expression targeting all columns except the specified ones.
 *
 * @param {ColumnKeyArg} columns The name or names of columns to exclude.
 * @namespace $df
 * @syntax $df.{symbol}(...)
 * @example
 * // 1. Exclude a single column by name:
 * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
 * df.select($df.exclude("a"));
 *
 * @example
 * // 2. Exclude multiple columns from a multi-column dataset:
 * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"], c: [true, false] });
 * df.select($df.exclude(["a", "b"]));
 */
export function exclude(columns: ColumnKeyArg): ColumnExpr<unknown> {
    const expr = new ColumnExpr(ALL_COLUMNS_MARKER);
    expr._excludedCols = toValidArray(columns, { clone: false });
    return expr;
}
