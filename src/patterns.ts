/** @internalfile */

const _unicodeWithMark = (cat: string) => `[\\p{${cat}}\\p{M}]`;
const _unsignedDecimal = (trailingDot = false) => `(?:\\d+(?:\\.\\d${trailingDot ? "*" : "+"})?|\\.\\d+)`;

/** Patterns */
export const B64_CHAR_PATTERN = "[A-Za-z0-9+/]";
export const EXPONENT_CHAR_PATTERN = "[eE]";
export const EXPONENT_PATTERN = "(?:[eE][+-]?\\d+)";
export const HEX_CHAR_PATTERN = "[0-9a-fA-F]";
export const SIGN_PATTERN = "[+-]";
export const UNICODE_LETTER_PATTERN = _unicodeWithMark("L");
export const UNICODE_LOWER_PATTERN = _unicodeWithMark("Ll");
export const UNICODE_UPPER_PATTERN = _unicodeWithMark("Lu");
export const UNSIGNED_DECIMAL_PATTERN = _unsignedDecimal();
export const UNSIGNED_NUMBER_PATTERN = `${_unsignedDecimal(true)}(?:[eE][+-]?\\d+)?`;

/** Regexes */
export const ALL_COMMAS_REGEX = /,/g;
export const ALL_DOTS_REGEX = /\./g;
export const DURATION_INVALID_SYNTAX_REGEX = new RegExp(`^,|,[\\s]*,|,$|(?<!${EXPONENT_CHAR_PATTERN})${SIGN_PATTERN}|[a-zA-Zµμ]\\.`);
export const DURATION_SEGMENT_REGEX = new RegExp(`(?:^|\\s*,\\s*|\\s+)(${UNSIGNED_DECIMAL_PATTERN}${EXPONENT_PATTERN}?)\\s*([a-zA-Zµμ]+)?`, "gy");
export const EXPONENT_INDICATOR_REGEX = new RegExp(EXPONENT_CHAR_PATTERN);
export const HEX_REGEX = new RegExp(`^${HEX_CHAR_PATTERN}*$`);
export const LEADING_SIGN_REGEX = new RegExp(`^${SIGN_PATTERN}`);
export const NON_BASE10_INJECTION_REGEX = /0[xobXOB]/;
export const STRICT_B64_REGEX = new RegExp(`^(?:${B64_CHAR_PATTERN}{4})*(?:${B64_CHAR_PATTERN}{2}==|${B64_CHAR_PATTERN}{3}=)?$`);
export const STRICT_SCIENTIFIC_REGEX = new RegExp(`^${SIGN_PATTERN}?${UNSIGNED_NUMBER_PATTERN}$`);
export const TIME_PREFIX_REGEX = /^\d{2}:\d{2}/;
export const WHITESPACE_UNDERSCORE_REGEX = /[\s\u200B-\u200D\uFEFF]|(?<=\d)_(?=\d)/g;
export const ZONE_OFFSET_REGEX = new RegExp(`(?:Z|${SIGN_PATTERN}\\d{2}(?::?\\d{2})?)$`, "i");