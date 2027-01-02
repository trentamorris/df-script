/** @internalfile */

/** Reusable singleton TextEncoder instance for UTF-8 string encoding across the codebase. */
export const TEXT_ENCODER = new TextEncoder();
/** Reusable singleton TextDecoder instance for non-fatal UTF-8 decoding. */
export const TEXT_DECODER = new TextDecoder("utf-8");

export const MS_PER_WEEK = 604_800_000;
export const MS_PER_DAY = 86_400_000;
export const MS_PER_HOUR = 3_600_000;
export const MS_PER_MINUTE = 60_000;
export const MS_PER_SECOND = 1000;
export const MS_PER_MILLISECOND = 1;
export const MS_PER_MICROSECOND = 0.001;
export const MS_PER_NANOSECOND = 0.000_001;
export const US_PER_MS = 1000;
export const NS_PER_MS = 1_000_000;
export const US_PER_MS_BI = 1000n;
export const NS_PER_MS_BI = 1_000_000n;

/** Day of week string to UTC day index mapping (Sunday = 0, Saturday = 6) */
export const DAY_OF_WEEK_MAP: Readonly<Record<string, number>> = Object.freeze({
    sunday: 0,
    monday: 1,
    tuesday: 2,
    wednesday: 3,
    thursday: 4,
    friday: 5,
    saturday: 6
});

/** Separates composite key segments within a single row hash (e.g. multi-column join keys). */
export const KEY_SEPARATOR = "\x00";
/** Sentinel value used in join left-index arrays to indicate a right-only (unmatched) row. */
export const UNMATCHED_ROW_INDEX = -1;

/** Named escape mappings for common control characters */
export const NAMED_CONTROL_ESCAPES: Readonly<Record<number, string>> = Object.freeze({
    [0x09]: "\\t",
    [0x0a]: "\\n",
    [0x0b]: "\\v",
    [0x0c]: "\\f",
    [0x0d]: "\\r",
});

/** Inverse unescape mapping for control character escape sequences */
export const CONTROL_UNESCAPE_MAP: Readonly<Record<string, string>> = Object.freeze({
    b: "\b",
    0: "\0",
    ...Object.fromEntries(
        Object.entries(NAMED_CONTROL_ESCAPES).map(([code, esc]) => [
            esc.slice(1),
            String.fromCharCode(Number(code))
        ])
    )
});

const _unsignedDecimal = (trailingDot = false) => `(?:\\d+(?:\\.\\d${trailingDot ? "*" : "+"})?|\\.\\d+)`;

/** Internal Patterns */
const _DURATION_UNIT_CHAR_PATTERN = "[a-zA-Zµμ]";
const _EXPONENT_CHAR_PATTERN = "[eE]";
const _SIGN_PATTERN = "[+-]";
const _EXPONENT_PATTERN = `(?:${_EXPONENT_CHAR_PATTERN}${_SIGN_PATTERN}?\\d+)`;
const _UNSIGNED_DECIMAL_PATTERN = _unsignedDecimal();
const _UNSIGNED_NUMBER_PATTERN = `${_unsignedDecimal(true)}${_EXPONENT_PATTERN}?`;

/** Patterns */
export const UTF8_BOM_PATTERN = "\ufeff";

/** Regexes */
export const ALL_COMMAS_REGEX = /,/g;
export const ALL_DOTS_REGEX = /\./g;
export const NEWLINE_REGEX = /\r\n|\n|\r/;
export const NON_BASE10_INJECTION_REGEX = /0[xobXOB]/;
export const TIME_PREFIX_REGEX = /^\d{2}:\d{2}/;
export const WHITESPACE_UNDERSCORE_REGEX = /[\s\u200B-\u200D\uFEFF]|(?<=\d)_(?=\d)/g;

export const DURATION_INVALID_SYNTAX_REGEX = /* @__PURE__ */ new RegExp(`^,|,[\\s]*,|,$|(?<!${_EXPONENT_CHAR_PATTERN})${_SIGN_PATTERN}|${_DURATION_UNIT_CHAR_PATTERN}\\.`);
export const DURATION_SEGMENT_REGEX = /* @__PURE__ */ new RegExp(`(?:^|\\s*,\\s*|\\s+)(${_UNSIGNED_DECIMAL_PATTERN}${_EXPONENT_PATTERN}?)\\s*(${_DURATION_UNIT_CHAR_PATTERN}+)?`, "gy");
export const EXPONENT_INDICATOR_REGEX = /* @__PURE__ */ new RegExp(_EXPONENT_CHAR_PATTERN);
export const LEADING_SIGN_REGEX = /* @__PURE__ */ new RegExp(`^${_SIGN_PATTERN}`);
export const STRICT_SCIENTIFIC_REGEX = /* @__PURE__ */ new RegExp(`^${_SIGN_PATTERN}?${_UNSIGNED_NUMBER_PATTERN}$`);
export const ZONE_OFFSET_REGEX = /* @__PURE__ */ new RegExp(`(?:Z|${_SIGN_PATTERN}\\d{2}(?::?\\d{2})?)$`, "i");