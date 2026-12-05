import { ColumnExpr } from "../columnExpressions/columnExpr";
import { toColExpr } from "../columnExpressions/exprBase";
import { lit } from "./lit";
import { DurationType } from "../datatypes/dataTypes";
import { InvalidArgumentError } from "../exceptions";
import { isValidNumber, parseDurationString, FIXED_DURATION_UNITS } from "../utils";
import type { IntoExpr } from "../types";
import type { DurationArg, DurationComponentArg } from "./types";

/**
 * Constructs a Duration expression column from numeric values, string intervals, column references, or expressions.
 *
 * @param {DurationArg} [options] Duration component options or string interval (e.g. "1d 12h").
 * @namespace $df
 * @syntax $df.duration(options)
 * @example
 * const df = $df.dataFrame({ date: ["2026-05-20T10:00:00.123Z"] });
 * df.select($df.col("date").cast($df.Datetime).add($df.duration({ days: 1 })).alias("plus_1_day"));
 * 
 * @example
 * // 2. Construct from a duration string shorthand:
 * const df = $df.dataFrame({ date: ["2026-05-20T10:00:00.123Z"] });
 * df.select($df.col("date").cast($df.Datetime).add($df.duration("12h")).alias("plus_12h"));
 */
export function duration(options: DurationArg = {}): ColumnExpr<number> {
    if (typeof options === "string") {
        const ms = parseDurationString(options, { to: "ms" });
        const expr = lit(ms).alias("duration");
        expr._castType = new DurationType("ms");
        return expr;
    }

    let constantMs = 0;
    let exprTotal: ColumnExpr<number> | null = null;
    let hasComponent = false;
    const opts = options as Record<string, DurationComponentArg | undefined>;

    for (const key in opts) {
        const mult = FIXED_DURATION_UNITS[key];
        if (mult === undefined) continue;

        const val = opts[key];
        if (val == null) continue;

        hasComponent = true;
        if (isValidNumber(val)) {
            constantMs += (val as number) * mult;
            continue;
        }

        const part = toColExpr<ColumnExpr<number>>(val as IntoExpr, ColumnExpr).mul(mult);
        exprTotal = exprTotal ? exprTotal.add(part) : part;
    }

    if (!hasComponent) {
        throw new InvalidArgumentError("one duration component must be specified");
    }

    const out = !exprTotal
        ? lit(constantMs)
        : constantMs !== 0
            ? exprTotal.add(lit(constantMs))
            : exprTotal;

    out._castType = new DurationType("ms");
    return out.alias("duration");
}
