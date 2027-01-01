import { TEXT_DECODER } from "../constants";
import { DataFrame } from "../dataframe/dataframe";
import type { ColumnDict } from "../types";
import { splitString } from "../utils/string";
import type { ReadLinesOptions } from "./types";

/**
 * Reads lines of text (or UTF-8 bytes) into a single-column DataFrame.
 * @namespace $df
 * @syntax $df.{symbol}(...)
 * @param content The raw text string, `Uint8Array`, or `ArrayBuffer` to split into lines.
 * @param [options] Line-reading options (`delimiter`, `literal`, `name`, `nRows`, `skipEmpty`).
 * @example
 * $df.readLines("alpha\nbeta\ngamma");
 */
export function readLines<K extends string = "line">(
    content: string | Uint8Array | ArrayBuffer,
    options: ReadLinesOptions<K> = {}
): DataFrame<Record<K, string>> {
    const {
        asciiCaseInsensitive,
        delimiter = "\\r?\\n",
        inclusive,
        literal = false,
        mode,
        name = "line" as K,
        nRows,
        skipEmpty = false
    } = options;
    const text = typeof content === "string"
        ? content
        : TEXT_DECODER.decode(content);

    const lines: string[] = [];
    if (text.length > 0) {
        const rawLines = splitString(text, delimiter, {
            asciiCaseInsensitive,
            inclusive,
            literal,
            mode
        }) ?? [text];
        const max = nRows !== undefined && nRows >= 0 ? nRows : rawLines.length;

        for (let i = 0; i < rawLines.length && lines.length < max; i++) {
            const line = rawLines[i] ?? "";
            if (skipEmpty && line.length === 0) continue;
            lines.push(line);
        }
    }

    return new DataFrame<Record<K, string>>({ [name]: lines } as ColumnDict);
}
