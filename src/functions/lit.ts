import { ColumnExpr } from "../columnExpressions/columnExpr";
import { seqRange } from "./seqRange";
import type { LitOptions } from "./types";


/**
 * Creates a literal column expression that repeats the given value for all rows.
 *
 * @param value The literal value (number, string, boolean, etc.).
 * @param [options] Configuration options.
 * @returns {ColumnExpr<T>} A column expression with the literal value.
 * @namespace $df
 * @syntax $df.{symbol}(...)
 * @example
 * // 1. Literal number repeated for every row:
 * <!-- doc:base_2x2 -->
 * df.select($df.lit(42).alias("answer"));
 *
 * @example
 * // 2. Literal string repeated across rows:
 * <!-- doc:base_2x2 -->
 * df.withColumns($df.lit("active").alias("status"));
 */
export function lit<T = unknown>(value: T, options: LitOptions = {}): ColumnExpr<T> {
    const expr = seqRange(value, { ...options, mode: "constant" });
    expr._isLiteral = true;
    expr._literalValue = value;
    return expr as ColumnExpr<T>;
}
