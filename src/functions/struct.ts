import { ColumnExpr } from "../columnExpressions/columnExpr";
import { isColExpr } from "../columnExpressions/exprBase";
import { lit } from "./lit";
import type { IntoExpr, StructFieldsArg } from "../types";
import type { StructArg } from "./types";
import { STRUCT_MARKER } from "../columnExpressions/constants";

/**
 * Packages multiple expressions into a structured object column.
 *
 * @param {StructArg} fields An array of expressions, a record of field names to expressions, or a single expression.
 * @param {...IntoExpr[]} moreFields Additional fields when a single expression is passed as the first parameter.
 * @namespace $df
 * @syntax $df.{symbol}(...)
 * @example
 * // 1. Package fields using an object property mapping:
 * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
 * df.select($df.struct({ x: "a", y: "b" }).alias("coord"));
 *
 * @example
 * // 2. Package positional column expressions directly into a struct:
 * const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
 * df.select($df.struct($df.col("a"), $df.col("b")).alias("pair"));
 */
export function struct(
    fields: StructArg,
    ...moreFields: IntoExpr[]
): ColumnExpr<Record<string, unknown>> {
    let resolvedFields: StructFieldsArg;

    if (Array.isArray(fields)) {
        resolvedFields = fields;
    } else if (fields && typeof fields === "object" && !isColExpr(fields)) {
        resolvedFields = fields as Record<string, IntoExpr>;
    } else {
        resolvedFields = [fields as IntoExpr, ...moreFields];
    }

    const expr = lit({}).struct.withFields(resolvedFields) as ColumnExpr<Record<string, unknown>>;
    delete expr._isLiteral;
    delete expr._literalValue;
    (expr as unknown as { _colName: string })._colName = STRUCT_MARKER;
    
    return expr.alias("struct");
}
