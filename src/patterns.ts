/** @internalfile */

const _unicodeWithMark = (cat: string) => `[\\p{${cat}}\\p{M}]`;
const _unsignedDecimal = (trailingDot = false) => `(?:\\d+(?:\\.\\d${trailingDot ? "*" : "+"})?|\\.\\d+)`;

/** Internal Patterns */
const _B64_CHAR_PATTERN = "[A-Za-z0-9+/]";
const _DURATION_UNIT_CHAR_PATTERN = "[a-zA-Zµμ]";
const _EXPONENT_CHAR_PATTERN = "[eE]";
const _HEX_CHAR_PATTERN = "[0-9a-fA-F]";
const _SIGN_PATTERN = "[+-]";
const _EXPONENT_PATTERN = `(?:${_EXPONENT_CHAR_PATTERN}${_SIGN_PATTERN}?\\d+)`;
const _UNSIGNED_DECIMAL_PATTERN = _unsignedDecimal();
const _UNSIGNED_NUMBER_PATTERN = `${_unsignedDecimal(true)}${_EXPONENT_PATTERN}?`;

/** Patterns */
export const UNICODE_LETTER_PATTERN = _unicodeWithMark("L");
export const UNICODE_LOWER_PATTERN = _unicodeWithMark("Ll");
export const UNICODE_UPPER_PATTERN = _unicodeWithMark("Lu");

/** Regexes */
export const ALL_COMMAS_REGEX = /,/g;
export const ALL_DOTS_REGEX = /\./g;
export const NON_BASE10_INJECTION_REGEX = /0[xobXOB]/;
export const TIME_PREFIX_REGEX = /^\d{2}:\d{2}/;
export const WHITESPACE_UNDERSCORE_REGEX = /[\s\u200B-\u200D\uFEFF]|(?<=\d)_(?=\d)/g;

export const DURATION_INVALID_SYNTAX_REGEX = /* @__PURE__ */ new RegExp(`^,|,[\\s]*,|,$|(?<!${_EXPONENT_CHAR_PATTERN})${_SIGN_PATTERN}|${_DURATION_UNIT_CHAR_PATTERN}\\.`);
export const DURATION_SEGMENT_REGEX = /* @__PURE__ */ new RegExp(`(?:^|\\s*,\\s*|\\s+)(${_UNSIGNED_DECIMAL_PATTERN}${_EXPONENT_PATTERN}?)\\s*(${_DURATION_UNIT_CHAR_PATTERN}+)?`, "gy");
export const EXPONENT_INDICATOR_REGEX = /* @__PURE__ */ new RegExp(_EXPONENT_CHAR_PATTERN);
export const HEX_REGEX = /* @__PURE__ */ new RegExp(`^${_HEX_CHAR_PATTERN}*$`);
export const LEADING_SIGN_REGEX = /* @__PURE__ */ new RegExp(`^${_SIGN_PATTERN}`);
export const STRICT_B64_REGEX = /* @__PURE__ */ new RegExp(`^(?:${_B64_CHAR_PATTERN}{4})*(?:${_B64_CHAR_PATTERN}{2}==|${_B64_CHAR_PATTERN}{3}=)?$`);
export const STRICT_SCIENTIFIC_REGEX = /* @__PURE__ */ new RegExp(`^${_SIGN_PATTERN}?${_UNSIGNED_NUMBER_PATTERN}$`);
export const ZONE_OFFSET_REGEX = /* @__PURE__ */ new RegExp(`(?:Z|${_SIGN_PATTERN}\\d{2}(?::?\\d{2})?)$`, "i");