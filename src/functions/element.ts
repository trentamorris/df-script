import { ColumnExpr } from "../columnExpressions/columnExpr";
import { ELEMENT_MARKER } from "../columnExpressions/constants";

/**
 * Creates an expression referencing the current element(s) of an array during evaluation.
 * Primarily used inside array operations like `filter`, `map`, or `eval`.
 *
 * @template T The type of the element.
 * @returns {ColumnExpr<T>} A column expression referencing the array element.
 * @namespace $df
 * @syntax $df.{symbol}(...)
 * @example
 * // 1. Filter elements within array cells:
 * <!-- doc:base_array_nested_2rows -->
 * df.select($df.col("a").arr.filter($df.element().gt(2)).alias("filtered"));
 *
 * @example
 * // 2. Perform element-wise calculation across array cells:
 * <!-- doc:base_array_nested_2rows -->
 * df.select($df.col("a").arr.eval($df.element().mul(10)).alias("scaled"));
 */
export function element<T = unknown>(): ColumnExpr<T> {
    return new ColumnExpr(ELEMENT_MARKER);
}
