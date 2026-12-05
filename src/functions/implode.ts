import { ColumnExpr } from "../columnExpressions/columnExpr";
import { toColExpr } from "../columnExpressions/exprBase";
import type { IntoExprArg } from "../types";

/**
 * Aggregates values of a column into a list within each group.
 *
 * @param {IntoExprArg} column The column or expression to implode.
 * @namespace $df
 * @syntax $df.{symbol}(...)
 * @example
 * const df = $df.dataFrame({ group: ["A", "A", "B"], val: [10, 20, 30] });
 * df.groupBy("group").agg($df.implode("val").alias("imploded"));
 */
export function implode<T = unknown>(column: IntoExprArg): ColumnExpr<T[]> {
    return (toColExpr(column, ColumnExpr) as ColumnExpr<T>).implode();
}
