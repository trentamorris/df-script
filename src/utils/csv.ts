/** @internalfile */
import type { ColumnDict, ReadCSVOptions } from "../types";
import type { FormatCSVValueOptions, WriteCSVOptions } from "./types";
import { strftime, toValidDate } from "./date";
import { createSafeJsonReplacer } from "./json";
import { formatNumber, toValidNumber, toValidBigInt } from "./number";
import { NEWLINE, CARRIAGE_RETURN, UTF8_BOM, NEWLINE_REGEX } from "../constants";
import { DataType, Utf8, Boolean as BoolType, Int64, Float64, Datetime } from "../datatypes";
import { unboxPrimitiveObj, isValidDateObj } from "./object";

const _isEmptyCsvVal = (x: unknown) =>
    x == null || typeof x === "symbol" || typeof x === "function" || (x instanceof Date && !isValidDateObj(x));

function _formatCsvValue(options: FormatCSVValueOptions = {}) {
    const {
        nullValue = "",
        numericFormatOptions,
        datetimeFormat,
        dateFormat,
        timeFormat,
        replacerOptions
    } = options;
    const formatNum = formatNumber(numericFormatOptions);
    const format = datetimeFormat ?? dateFormat ?? timeFormat;
    const formatDate = (v: Date): string => isValidDateObj(v) ? (format ? strftime(v, { format }) : v.toISOString()) : nullValue;

    const replacer = createSafeJsonReplacer({
        formatDate,
        onBigInt: formatNum,
        ...replacerOptions
    });

    const onBigInt = replacerOptions?.onBigInt;

    return (val: unknown): { str: string; isNumeric: boolean } => {
        if (_isEmptyCsvVal(val)) {
            return { str: nullValue, isNumeric: false };
        }

        const raw = unboxPrimitiveObj(val);
        const t = typeof raw;
        if (t === "number") {
            return { str: formatNum(raw), isNumeric: true };
        }
        if (t === "bigint") {
            const custom = onBigInt ? onBigInt(raw as bigint) : formatNum(raw);
            return { str: String(custom), isNumeric: true };
        }
        if (t === "boolean" || t === "string") {
            return { str: String(raw), isNumeric: false };
        }

        const res = unboxPrimitiveObj(replacer.call(null, "", val));
        if (_isEmptyCsvVal(res)) {
            return { str: nullValue, isNumeric: false };
        }
        return {
            str: typeof res === "object" ? JSON.stringify(res, replacer) : String(res),
            isNumeric: false
        };
    };
}

export function stringifyCSV(
    columns: ColumnDict,
    height: number,
    options: WriteCSVOptions & { onRow?: (rowStr: string) => void } = {}
): string {
    const {
        separator = ",",
        quoteChar = '"',
        includeHeader = true,
        lineTerminator = NEWLINE,
        quoteStyle = "necessary",
        includeBom = false,
        onRow,
        ...formatOptions
    } = options;

    const keys = Object.keys(columns);
    const numKeys = keys.length;
    const lines: string[] = [];
    let isFirstRow = true;

    const formatValue = _formatCsvValue(formatOptions);

    const escapeAndQuote = (val: unknown, isHeader = false): string => {
        const formatted = isHeader ? { str: String(val), isNumeric: false } : formatValue(val);
        const strVal = formatted.str;
        if (quoteStyle === "never") return strVal;

        const shouldQuote =
            quoteStyle === "always" ||
            (quoteStyle === "non_numeric" && (isHeader || (!formatted.isNumeric && val != null))) ||
            strVal.includes(separator) ||
            strVal.includes(quoteChar) ||
            NEWLINE_REGEX.test(strVal);

        if (!shouldQuote) return strVal;
        const escaped = strVal.replaceAll(quoteChar, quoteChar + quoteChar);
        return quoteChar + escaped + quoteChar;
    };

    const outputLine = (line: string) => {
        const prefix = isFirstRow ? (includeBom ? UTF8_BOM : "") : (onRow ? lineTerminator : "");
        isFirstRow = false;
        const fullLine = prefix + line;
        if (onRow) onRow(fullLine);
        else lines.push(fullLine);
    };

    const writeRow = (getVal: (i: number) => unknown, isHeader: boolean) => {
        const row = new Array(numKeys);
        for (let i = 0; i < numKeys; i++) {
            row[i] = escapeAndQuote(getVal(i), isHeader);
        }
        outputLine(row.join(separator));
    };

    if (includeHeader) writeRow((i) => keys[i], true);
    for (let r = 0; r < height; r++) writeRow((i) => columns[keys[i]][r], false);

    return onRow ? "" : lines.join(lineTerminator);
}

function _parseBool(v: string): boolean | null {
    const l = v.toLowerCase();
    return (l === "true" || l === "1") ? true : (l === "false" || l === "0") ? false : null;
}

const CSV_CANDIDATES = [
    { type: BoolType, parse: _parseBool },
    { type: Int64, parse: (v: string) => toValidBigInt(v, { truncate: false }) },
    { type: Float64, parse: (v: string) => toValidNumber(v, { allowNonFiniteNumbers: true }) },
    { type: Datetime, parse: (v: string) => toValidDate(v) }
] as const;

export function parseCSV(content: string, options: ReadCSVOptions = {}): string[][] {
    const separator = options.separator || ",";
    const quoteChar = options.quoteChar || '"';

    const csvContent = content ? (content.startsWith(UTF8_BOM) ? content.slice(1) : content) : "";
    const len = csvContent.length;
    if (len === 0) return [];

    const rows: string[][] = [];
    let currentRow: string[] = [];
    let currentCell = "";
    let inQuotes = false;
    let hasRowData = false;
    const flush = () => {
        if (!hasRowData) return;
        currentRow.push(currentCell);
        rows.push(currentRow);
        currentRow = [];
        currentCell = "";
        hasRowData = false;
    };

    for (let i = 0; i < len; i++) {
        const char = csvContent[i];

        if (inQuotes) {
            hasRowData = true;
            if (char !== quoteChar) {
                currentCell += char;
            } else if (i + 1 < len && csvContent[i + 1] === quoteChar) {
                currentCell += quoteChar;
                i++;
            } else {
                inQuotes = false;
            }
            continue;
        }

        if (char === quoteChar) {
            hasRowData = true;
            if (currentCell.length === 0) {
                inQuotes = true;
            } else {
                currentCell += quoteChar;
            }
            continue;
        }

        if (char === separator) {
            currentRow.push(currentCell);
            currentCell = "";
            hasRowData = true;
            continue;
        }

        if (char === CARRIAGE_RETURN || char === NEWLINE) {
            if (char === CARRIAGE_RETURN && i + 1 < len && csvContent[i + 1] === NEWLINE) {
                i++;
            }
            flush();
            continue;
        }

        hasRowData = true;
        currentCell += char;
    }

    flush();

    return rows;
}

export function inferAndCoerceCSVColumn(
    values: string[],
    options: ReadCSVOptions = {}
): { type: DataType; values: unknown[] } {
    const nullValues = new Set(options.nullValues ?? ["", "NA", "null", "NaN"]);
    const len = values.length;
    const trimmedValues = new Array<string>(len);

    let activeMask = 0b1111; // 4 candidate bits
    let hasValidData = false;

    for (let i = 0; i < len; i++) {
        const trimmed = (values[i] ?? "").trim();
        trimmedValues[i] = trimmed;
        if (nullValues.has(trimmed)) continue;

        hasValidData = true;
        if (activeMask !== 0) {
            for (let bit = 0; bit < 4; bit++) {
                if ((activeMask & (1 << bit)) && CSV_CANDIDATES[bit].parse(trimmed) === null) {
                    activeMask &= ~(1 << bit);
                }
            }
        }
    }

    const match = hasValidData && activeMask
        ? CSV_CANDIDATES.find((_, bit) => (activeMask & (1 << bit)) !== 0)
        : undefined;

    const type = match?.type ?? Utf8;
    const parseFn = match?.parse ?? null;

    const out = new Array(len);
    for (let i = 0; i < len; i++) {
        const trimmed = trimmedValues[i];
        out[i] = nullValues.has(trimmed) ? null : (parseFn !== null ? parseFn(trimmed) : values[i]);
    }

    return { type, values: out };
}

