import type { ColumnData, ColumnDict } from "../../types";
import type { ColumnExpr } from "../columnExpr";
import { ExprBase } from "../exprBase";
import type { StructFieldsArg, RenameMappingArg } from "../../types";
import { InvalidArgumentError } from "../../exceptions";
import { LITERAL_MARKER } from "../constants";
import { createDelegatingProxy } from "../utils";

/**
 * @namespace $df.col.struct
 * @syntax $df.col(<column_name>).struct.{symbol}(...)
 */

const _STRUCT_EXPR = Symbol();

export class StructExprNamespace {
    [_STRUCT_EXPR]: ColumnExpr<unknown>;

    constructor(expr: ColumnExpr<unknown>) {
        this[_STRUCT_EXPR] = expr;
        return createDelegatingProxy(this, (prop, target) => prop in target ? undefined : target.field(prop));
    }

    /**
     * Extracts a sub-field property value from nested objects/struct columns.
     * @param name Name of the field key to extract.
     * @example
     * const df = $df.dataFrame({ user: [{ name: "Alice", age: 30 }] });
     * df.withColumns($df.col("user").struct.field("name").alias("user_name"));
     */
    field(name: string): ColumnExpr<unknown> {
        const derived = this[_STRUCT_EXPR]._deriveUnary((v: unknown) => (v != null && typeof v === "object" && Object.prototype.hasOwnProperty.call(v, name) ? (v as Record<string, unknown>)[name] : null), { outputType: "infer" });
        derived._baseExpr = this[_STRUCT_EXPR];
        derived._fieldName = name;
        return derived.alias(name);
    }

    /**
     * Renames existing field keys inside structured object columns.
     * @param mapping Key-value map of current field names to new field names.
     * @example
     * const df = $df.dataFrame({ user: [{ name: "Alice", age: 30 }] });
     * df.withColumns($df.col("user").struct.renameFields({ name: "first_name" }).alias("user_renamed"));
     */
    renameFields(mapping: RenameMappingArg): ColumnExpr<unknown> {
        return this[_STRUCT_EXPR]._deriveUnary((v: unknown) => {
            if (v == null || typeof v !== "object") return null;
            const newObj: Record<string, unknown> = {};
            const origKeys = Object.keys(v);
            const origLen = origKeys.length;
            for (let k = 0; k < origLen; k++) {
                const key = origKeys[k];
                const newKey = mapping[key] !== undefined ? mapping[key] : key;
                newObj[newKey] = (v as Record<string, unknown>)[key];
            }
            return newObj;
        }, { outputType: "infer" });
    }

    /**
     * Inserts or updates fields inside structured object columns.
     * @param fields Expressions or field map defining new or updated fields.
     * @throws {Error} If expressions passed without an alias or name.
     * @example
     * const df = $df.dataFrame({ user: [{ name: "Alice", age: 30 }] });
     * df.withColumns($df.col("user").struct.withFields({ is_active: $df.lit(true) }).alias("updated_user"));
     */
    withFields(fields: StructFieldsArg): ColumnExpr<unknown> {
        return this[_STRUCT_EXPR]._derive((vArray: ColumnData, columns: unknown) => {
            const height = vArray.length;
            const result = new Array(height);
            const resolved: { name: string; expr: unknown }[] = [];

            if (Array.isArray(fields)) {
                for (let j = 0; j < fields.length; j++) {
                    const expr = this[_STRUCT_EXPR]._toColExpr(fields[j]) as ColumnExpr<unknown>;
                    const name = (expr._outputName && expr._outputName !== LITERAL_MARKER)
                        ? expr._outputName
                        : (expr._colName !== LITERAL_MARKER ? expr._colName : "");
                    if (!name) {
                        throw new InvalidArgumentError("Expressions passed to struct.withFields must have a name/alias.");
                    }
                    resolved.push({ name, expr });
                }
            } else {
                const keys = Object.keys(fields);
                for (let j = 0; j < keys.length; j++) {
                    resolved.push({ name: keys[j], expr: this[_STRUCT_EXPR]._toColExpr(fields[keys[j]]) });
                }
            }

            const len = resolved.length;
            const fieldValues = new Array(len);
            for (let j = 0; j < len; j++) {
                fieldValues[j] = (resolved[j].expr as ColumnExpr<unknown>)._evaluate(columns as ColumnDict, height);
            }

            for (let i = 0; i < height; i++) {
                const v = vArray[i];
                if (v == null || typeof v !== "object") {
                    result[i] = null;
                    continue;
                }

                const newObj: Record<string, unknown> = { ...v };
                for (let j = 0; j < len; j++) {
                    newObj[resolved[j].name] = fieldValues[j][i];
                }
                result[i] = newObj;
            }
            return result;
        }, { outputType: "infer" });
    }

    /**
     * Expands nested struct attributes into distinct columns in the DataFrame schema.
     * @example
     * const df = $df.dataFrame({ user: [{ name: "Alice", age: 30 }] });
     * df.select($df.col("user").struct.unnest());
     */
    unnest(): ColumnExpr<unknown> {
        const newInst = this[_STRUCT_EXPR]._derive(undefined, { outputType: "infer" });
        newInst._isUnnest = true;
        newInst._baseExpr = this[_STRUCT_EXPR];
        return newInst;
    }
}

/**
 * Dynamic index signature allowing direct property access on `struct` expressions (delegating to `.struct.field(key)`).
 */
export interface StructExprNamespace {
    /** Dynamic struct field accessor returning a `ColumnExpr` for the given property key. */
    [key: string]: unknown;
}

export class StructExpr extends ExprBase {
    /**
     * @ignore
     * Struct namespace accessor for operating on nested object/struct columns.
     * @namespace $df.col
     * @syntax $df.col(<column_name>).struct
     * @example
     * const df = $df.dataFrame({ user: [{ name: "Alice", age: 30 }] });
     * df.select($df.col("user").struct.field("name"));
     */
    get struct(): StructExprNamespace {
        return new StructExprNamespace(this as unknown as ColumnExpr<unknown>);
    }
}
