import { DataFrame } from "../dataframe/dataframe";
import type { ReadJSONOptions, RowRecord } from "../types";
import { safeJsonParse, isObj } from "../utils";
import { DataFrameError } from "../exceptions";

/**
 * Parses JSON content (JSON or NDJSON) and loads it into a new DataFrame.
 * @namespace $df
 * @syntax $df.{symbol}(...)
 * @param content The JSON or NDJSON content string.
 * @param [options] Parse and configuration options.
 * @example
 * $df.readJson('[{"a":1,"b":"x"},{"a":2,"b":"y"}]');
 */
export function readJson<T extends RowRecord = RowRecord>(
    content: string,
    options: ReadJSONOptions = {}
): DataFrame<T> {
    const {
        format = "json",
        trimBeforeParse = true,
        schema,
        ...parseOpts
    } = options;
    const parsed = safeJsonParse(content, { format, trimBeforeParse, ...parseOpts });
    if (parsed === content) {
        throw new DataFrameError(`Invalid JSON: expected a non-empty JSON ${format} string.`);
    }
    const parsedData = Array.isArray(parsed) ? parsed : (isObj(parsed) ? [parsed] : []);
    return new DataFrame<T>(parsedData as T[], schema);
}
