import type {
    StrptimeOptions,
    EscapeRegexOptions,
    ExtractManyOptions,
    ExtractRegexEngineOptions,
    FindOptions,
    FindManyOptions,
    SplitOptions,
    ReplaceOptions,
    RegexPatternArg,
    RegexPatternSeriesArg,
    ReplaceManyOptions,
} from "../../types";
import type { ColumnData } from "../../types";
import type { ColumnExpr } from "../columnExpr";
import { ExprBase } from "../exprBase";
import type { StringArg, StringReplacementArg, StringReplacementSeriesArg, ReplaceAllOptions, CountMatchesOptions, UnicodeNormalizeForm, StringDecodeOptions, StringEncodeOptions } from "../types";
import { TEXT_ENCODER } from "../../constants";
import {
    toValidDate,
    toValidDecimal,
    toValidInt,
    toValidTime,
    strptime,
    stripChars,
    StripCharsOptions,
    isRegExp,
    changeCase,
    encodeString,
    decodeString,
    escapeRegExp,
    extractRegex,
    extractRegexAll,
    extractRegexMany,
    findRegex,
    findManyRegex,
    splitString,
    replaceString,
    replaceManyString,
    extractRegexEngine,
    toCleanRegExp,
    isArrayOrTypedArray,
    joinArray,
    JoinArrayOptions,
    safeJsonParse,
    SafeJsonParseOptions,
    jsonPathMatch
} from "../../utils";

/**
 * @namespace $df.col.str
 * @syntax $df.col(<column_name>).str.{symbol}(...)
 */
export class StringExprNamespace {
    _expr: ColumnExpr<unknown>;

    constructor(expr: ColumnExpr<unknown>) {
        this._expr = expr;
    }

    _deriveString(fn: (v: string) => unknown) {
        return this._expr._deriveUnary((v: unknown) => fn(String(v)));
    }

    _derivePattern(pattern: unknown, fn: (v: string) => unknown) {
        if (pattern == null) {
            return this._expr._derive((vArray: ColumnData) => new Array(vArray.length).fill(null));
        }
        return this._deriveString(fn);
    }

    _matchPattern(str: string, pattern: RegexPatternArg): boolean {
        if (pattern == null) return false;
        if (!isRegExp(pattern)) return str.includes(pattern);
        pattern.lastIndex = 0;
        return pattern.test(str);
    }

    /**
     * Concatenates string elements with another string value or expression.
     * @param other The string value or column expression to concatenate.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.concat("!").alias("exclaimed"));
     */
    concat(other: StringArg) {
        return this._expr._deriveBinary(other, (v: unknown, o: unknown) => String(v) + String(o));
    }

    /**
     * Checks if a string contains the search substring pattern (supports Regex).
     * @param pattern The search substring or regular expression pattern.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.contains("ap").alias("has_ap"));
     */
    contains(pattern: RegexPatternArg) {
        return this._derivePattern(pattern, (str) => this._matchPattern(str, pattern));
    }

    /**
     * Checks if a string contains any of the search patterns.
     * @param patterns Array of substring or regular expression search patterns.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("email").str.containsAny(["@example.com", "@test.org"]).alias("is_target"))
     */
    containsAny(patterns: RegexPatternSeriesArg) {
        return this._derivePattern(patterns, (str) => {
            for (let i = 0; i < patterns.length; i++) {
                if (this._matchPattern(str, patterns[i])) return true;
            }
            return false;
        });
    }

    /**
     * Counts occurrences of a substring or regular expression match in each string element.
     * @param pattern Search substring or regular expression.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.countMatches("a").alias("a_count"));
     */
    countMatches(pattern: RegexPatternArg, options: CountMatchesOptions = {}) {
        const literal = options.literal ?? false;
        return this._derivePattern(pattern, (str) => {
            const patStr = literal ? escapeRegExp(pattern) : pattern;

            const cleanObj = toCleanRegExp(str, patStr, { global: true });
            if (!cleanObj) return 0;

            const matches = cleanObj.input.match(cleanObj.reg);
            return matches ? matches.length : 0;
        });
    }

    /**
     * Decodes hex or base64 encoded string column values into string.
     * @note [Runtime Fallback]: Automatically leverages native `Uint8Array.fromBase64` / `Uint8Array.fromHex`
     * when available in the runtime, with seamless automatic fallback to standard decoding across older environments.
     * @param options Object containing encoding ("hex" | "base64") and optional strict flag
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.encode({ encoding: "hex" }).str.decode({ encoding: "hex" }).alias("decoded"));
     */
    decode(options: StringDecodeOptions) {
        return this._deriveString((str) => decodeString(str, options.encoding, options));
    }

    /**
     * Decodes Uniform Resource Identifier (URI) components.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.encodeUriComponent().str.decodeUriComponent().alias("decoded"));
     */
    decodeUriComponent() {
        return this._deriveString((str) => {
            try { return decodeURIComponent(str); } catch { return str; }
        });
    }

    /**
     * Encodes string column values into hex or base64.
     * @note [Runtime Fallback]: Automatically leverages native `Uint8Array.prototype.toBase64` / `Uint8Array.prototype.toHex`
     * when available, with automatic fallback across standard environments.
     * @param options Object containing encoding ("hex" | "base64")
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.encode({ encoding: "hex" }).alias("encoded"));
     */
    encode(options: StringEncodeOptions) {
        return this._deriveString((str) => encodeString(str, options.encoding));
    }

    /**
     * Encodes Uniform Resource Identifier (URI) components.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.encodeUriComponent().alias("encoded"));
     */
    encodeUriComponent() {
        return this._deriveString((str) => {
            try { return encodeURIComponent(str); } catch { return str; }
        });
    }

    /**
     * Checks if string ends with a suffix.
     * @param suffix The suffix substring.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("email").str.endsWith(".org").alias("is_org"));
     */
    endsWith(suffix: string) {
        return this._deriveString((str) => str.endsWith(suffix));
    }

    /**
     * Escapes special regular expression characters in string elements.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.escapeRegex().alias("escaped"));
     */
    escapeRegex(options: EscapeRegexOptions = {}) {
        return this._deriveString((str) => escapeRegExp(str, options));
    }

    /**
     * Splits strings into lists of single characters.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.explode().alias("chars"));
     */
    explode() {
        return this._deriveString((str) => str.split(""));
    }

    /**
     * Extracts a captured group from the first regex match.
     * @param pattern The regex pattern containing capture groups.
     * @param options Options object. Use `groupIndex` to select the group (default 1).
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("email").str.extract(/@(\w+)/).alias("domain"));
     */
    extract(pattern: RegexPatternArg, options?: ExtractRegexEngineOptions) {
        return this._derivePattern(pattern, (str) => extractRegex(str, pattern, options));
    }

    /**
     * Extracts all occurrences matching a regular expression pattern.
     * @param pattern Search pattern (string or RegExp).
     * @param options Options object. Use `groupIndex` to select the group (default 0).
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.extractAll(/[aeiou]/).alias("vowels"));
     */
    extractAll(pattern: RegexPatternArg, options?: ExtractRegexEngineOptions) {
        return this._derivePattern(pattern, (str) => extractRegexAll(str, pattern, options) ?? []);
    }

    /**
     * Extracts all captured groups from the first regex match into a structured object (struct).
     * @param pattern Search pattern containing capture groups.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("email").str.extractGroups(/(?<user>\w+)@(?<domain>\w+)/).alias("parsed"));
     */
    extractGroups(pattern: RegexPatternArg, options: ExtractRegexEngineOptions = {}) {
        return this._derivePattern(pattern, (str) => extractRegexEngine(str, pattern, options)?.[0] ?? null);
    }

    /**
     * Extracts the first regex match for each pattern in a list of patterns.
     * @param patterns Array of regular expression patterns or strings.
     * @param options Named options object ({ asciiCaseInsensitive, overlapping }).
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.extractMany([/app/, /ban/, /che/]).alias("extracted"));
     */
    extractMany(patterns: RegexPatternSeriesArg, options: ExtractManyOptions = {}) {
        return this._derivePattern(patterns, (str) => extractRegexMany(str, patterns, options));
    }

    /**
     * Return the byte offset of the first substring matching a pattern.
     * Returns null if pattern is not found.
     * @param value Search string or regular expression.
     * @param options Configuration options ({ literal, asciiCaseInsensitive }).
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.find("a").alias("pos"));
     */
    find(value: RegexPatternArg, options: FindOptions = {}) {
        return this._derivePattern(value, (str) => findRegex(str, value, options));
    }

    /**
     * Return the starting byte offset of each match for multiple patterns.
     * @param patterns Array of regular expressions or literal search strings.
     * @param options Configuration options ({ literal, asciiCaseInsensitive, overlapping, leftmost }).
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.findMany(["a", "e"]).alias("positions"));
     */
    findMany(patterns: RegexPatternSeriesArg, options: FindManyOptions = {}) {
        return this._derivePattern(patterns, (str) => findManyRegex(str, patterns, options));
    }

    /**
     * Extracts the first n characters of each string element.
     * @param n Number of characters to extract from the start of the string (default 1).
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.head(3).alias("prefix"));
     */
    head(n: number = 1) {
        return this.slice(0, n);
    }

    /**
     * Joins a list of string elements into a single string using a delimiter.
     * Accepts `JoinArrayOptions` (`{ ignoreNulls, nullValue, prefix, suffix, limit, truncationMarker, valueFormatter }`).
     * @param delimiter The string delimiter to join elements with.
     * @param options Formatting configuration options (`JoinArrayOptions`).
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_array_nested_2rows -->
     * df.withColumns($df.col("a").str.join("-").alias("joined"));
     */
    join(delimiter: string = "", options: JoinArrayOptions = {}) {
        return this._expr._deriveUnary((v: unknown) =>
            isArrayOrTypedArray(v) ? joinArray(v, delimiter, options) : null
        );
    }

    /**
     * Decodes JSON string elements into parsed objects or arrays.
     * Reuses safeJsonParse utility.
     * @param options Configuration options for parsing (`SafeJsonParseOptions`).
     * @returns ColumnExpression
     * @example
     * const df = $df.dataFrame({ json: ['{"a":1}', '{"a":2}'] });
     * df.withColumns($df.col("json").str.jsonDecode().alias("parsed"));
     */
    jsonDecode(options: SafeJsonParseOptions = {}) {
        return this._deriveString((str) => safeJsonParse(str, options));
    }

    /**
     * Extracts fields or array elements from JSON strings using JSONPath syntax.
     * @param jsonPath The JSONPath expression (e.g. `"$.store.book[0].title"` or `"$.a.b"`).
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("json").str.jsonPathMatch("$.a").alias("val"));
     */
    jsonPathMatch(jsonPath: string) {
        return this._deriveString((str) => jsonPathMatch(str, jsonPath));
    }

    /**
     * Returns string length in UTF-16 code units. Alias for lenChars.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.len().alias("length"));
     */
    len() {
        return this.lenChars();
    }

    /**
     * Returns string length in UTF-8 encoded bytes.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.lenBytes().alias("bytes"));
     */
    lenBytes() {
        return this._deriveString((str) => TEXT_ENCODER.encode(str).length);
    }

    /**
     * Returns string length in character count.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.lenChars().alias("length"));
     */
    lenChars() {
        return this._deriveString((str) => str.length);
    }

    /**
     * Converts strings to lowercase.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.lower().alias("lowered"));
     */
    lower() {
        return this._deriveString((str) => str.toLowerCase());
    }

    /**
     * Pads start of strings to specified width.
     * @param width Minimum resulting string length.
     * @param fill Character sequence used for padding.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.lpad(8, "_").alias("padded"));
     */
    lpad(width: number, fill: string = " ") {
        return this._deriveString((str) => str.padStart(width, fill));
    }

    /**
     * Normalizes Unicode strings using standard normalization forms (NFC, NFD, NFKC, NFKD).
     * @param form The Unicode normalization form to apply ("NFC", "NFD", "NFKC", or "NFKD"). Default is "NFC".
     * @returns ColumnExpression
     * @throws InvalidArgumentError If an invalid normalization form is provided.
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.normalize("NFC").alias("normalized"));
     */
    normalize(form: UnicodeNormalizeForm = "NFC") {
        return this._deriveString((str) => str.normalize(form));
    }

    /**
     * Pads end of strings to specified width. Alias for rpad.
     * @param width Target string length.
     * @param fill Character sequence used for padding.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.padEnd(8, "_").alias("padded"));
     */
    padEnd(width: number, fill: string = " ") {
        return this.rpad(width, fill);
    }

    /**
     * Pads start of strings to specified width. Alias for lpad.
     * @param width Target string length.
     * @param fill Character sequence used for padding.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.padStart(8, "_").alias("padded"));
     */
    padStart(width: number, fill: string = " ") {
        return this.lpad(width, fill);
    }

    /**
     * Replaces the first occurrence matching a string pattern.
     * @param pattern The search pattern string or regular expression.
     * @param replacement The string value or match replacement function.
     * @param options Optional replace options (literal, asciiCaseInsensitive, n).
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("email").str.replace("example", "test").alias("updated"));
     */
    replace(
        pattern: RegexPatternArg,
        replacement: StringReplacementArg,
        options?: ReplaceOptions
    ) {
        return this._derivePattern(pattern, (str) => replaceString(str, pattern, replacement, { n: 1, ...options }) ?? str);
    }

    /**
     * Replaces all occurrences matching a string pattern or global regular expression.
     * @param pattern The search pattern string or regular expression.
     * @param replacement The replacement value.
     * @param options Optional replace options (literal, asciiCaseInsensitive).
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.replaceAll("a", "@").alias("replaced"));
     */
    replaceAll(
        pattern: RegexPatternArg,
        replacement: StringReplacementArg,
        options: ReplaceAllOptions = {}
    ) {
        return this._derivePattern(pattern, (str) => replaceString(str, pattern, replacement, { ...options, n: -1 }) ?? str);
    }

    /**
     * Replaces multiple string patterns simultaneously or sequentially with their respective replacements.
     * Matches Polars `.str.replaceMany()` behavior, accepting pattern/replacement arrays or a pattern-to-replacement map dictionary.
     * @param patterns Array of patterns or an object mapping target patterns to replacements.
     * @param replacements Array of replacement strings/callbacks (when patterns is an array).
     * @param options Configuration options ({ literal, asciiCaseInsensitive, mode }).
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.replaceMany(["apple", "banana"], ["1", "2"]).alias("res"));
     */
    replaceMany(
        patterns: RegexPatternSeriesArg | Record<string, string>,
        replacements?: StringReplacementSeriesArg,
        options?: ReplaceManyOptions
    ) {
        return this._derivePattern(patterns, (str) => replaceManyString(str, patterns, replacements, options) ?? str);
    }

    /**
     * Reverses characters in each string element.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.reverse().alias("rev"));
     */
    reverse() {
        return this._deriveString((str) => str.split("").reverse().join(""));
    }

    /**
     * Pads end of strings to specified width.
     * @param width Minimum resulting string length.
     * @param fill Character sequence used for padding.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.rpad(8, "_").alias("padded"));
     */
    rpad(width: number, fill: string = " ") {
        return this._deriveString((str) => str.padEnd(width, fill));
    }

    /**
     * Extracts a substring slice using start offset and length.
     * @param offset Starting position index.
     * @param length Number of characters to include.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.slice(0, 3).alias("sub"));
     */
    slice(offset: number, length?: number) {
        return this._deriveString((str) => {
            const start = offset < 0 ? str.length + offset : offset;
            const end = length !== undefined ? start + length : undefined;
            return str.slice(start, end);
        });
    }

    /**
     * Splits strings into lists by delimiter with optional limit and exact padding.
     * @param delimiter Substring delimiter.
     * @param options Options for controlling limit and exact padding.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("email").str.split("@").alias("parts"));
     */
    split(delimiter: string, options?: SplitOptions) {
        return this._deriveString((str) => splitString(str, delimiter, options));
    }

    /**
     * Checks if string starts with a prefix.
     * @param prefix The prefix substring.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.startsWith("a").alias("starts_a"));
     */
    startsWith(prefix: string) {
        return this._deriveString((str) => str.startsWith(prefix));
    }

    /**
     * Strips matching characters from start and end of string.
     * @param characters Characters or regex pattern to strip.
     * @param options Configuration options for strip operation.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.stripChars().alias("stripped"));
     */
    stripChars(characters?: RegexPatternArg, options?: StripCharsOptions) {
        return this._deriveString((str) => stripChars(str, characters, { mode: "both", ...options }));
    }

    /**
     * Strips matching characters from end of string.
     * @param characters Characters or regex pattern to strip.
     * @param options Configuration options.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.stripCharsEnd().alias("stripped"));
     */
    stripCharsEnd(characters?: RegexPatternArg, options?: StripCharsOptions) {
        return this._deriveString((str) => stripChars(str, characters, { mode: "end", ...options }));
    }

    /**
     * Strips matching characters from start of string.
     * @param characters Characters or regex pattern to strip.
     * @param options Configuration options.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.stripCharsStart().alias("stripped"));
     */
    stripCharsStart(characters?: RegexPatternArg, options?: StripCharsOptions) {
        return this._deriveString((str) => stripChars(str, characters, { mode: "start", ...options }));
    }

    /**
     * Strips matching prefix substring from start of string.
     * @param prefix Prefix substring to remove.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.stripPrefix("df-").alias("stripped"));
     */
    stripPrefix(prefix: string) {
        return this._deriveString((str) => {
            return stripChars(str, prefix, {
                mode: "start",
                maxScanStart: 1,
                maxMatchesStart: 1,
                returnStringOnNull: true,
                stringOptions: { literal: true }
            }) as string;
        });
    }

    /**
     * Strips matching suffix substring from end of string.
     * @param suffix Suffix substring to remove.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("email").str.stripSuffix(".com").alias("stripped"));
     */
    stripSuffix(suffix: string) {
        return this._deriveString((str) => {
            return stripChars(str, suffix, {
                mode: "end",
                maxScanEnd: 1,
                maxMatchesEnd: 1,
                returnStringOnNull: true,
                stringOptions: { literal: true }
            }) as string;
        });
    }

    /**
     * Parses date/time string into Datetime.
     * @note [Timezone Compatibility]: Direct string parsing with timezone offsets relies on native `Intl.DateTimeFormat`
     * and `Date.UTC`. Unrecognized timezone identifiers safely default to `"UTC"`.
     * @param options Parsing configuration options.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_temporal_single -->
     * df.withColumns($df.col("d").str.strptime({ format: "%Y-%m-%d" }).alias("parsed"));
     */
    strptime(options: StrptimeOptions) {
        return this._deriveString((str) => strptime(str, options));
    }

    /**
     * Extracts the last n characters of each string element.
     * @param n Number of characters to extract from the end of the string (default 1).
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.tail(3).alias("suffix"));
     */
    tail(n: number = 1) {
        return this.slice(-n);
    }

    /**
     * Converts string casing to camelCase.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.toCamelCase().alias("camel"));
     */
    toCamelCase() {
        return this._deriveString((str) => changeCase(str, { format: "camel" }));
    }

    /**
     * Parses string into Date object.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_temporal_single -->
     * df.withColumns($df.col("d").str.toDate().alias("date"));
     */
    toDate() {
        return this._deriveString((str) => toValidDate(str, { dateOnly: true }));
    }

    /**
     * Parses string into Datetime value.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_temporal_single -->
     * df.withColumns($df.col("d").str.toDatetime().alias("dt"));
     */
    toDatetime() {
        return this._deriveString(toValidDate);
    }

    /**
     * Converts string into numeric decimal representation.
     * @param precision Optional precision limit.
     * @param scale Optional scale limit.
     * @returns ColumnExpression
     * @example
     * const df = $df.dataFrame({ s: ["12.345", "67.89"] });
     * df.withColumns($df.col("s").str.toDecimal(10, 2).alias("num"));
     */
    toDecimal(precision?: number, scale?: number) {
        return this._deriveString((str) => toValidDecimal(str, { precision, scale }));
    }

    /**
     * Parses string into integer number.
     * @returns ColumnExpression
     * @example
     * const df = $df.dataFrame({ s: ["42", "-7", "100"] });
     * df.withColumns($df.col("s").str.toInteger().alias("num"));
     */
    toInteger() {
        return this._deriveString(toValidInt);
    }

    /**
     * Converts string casing to kebab-case.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.toKebabCase().alias("kebab"));
     */
    toKebabCase() {
        return this._deriveString((str) => changeCase(str, { format: "kebab" }));
    }

    /**
     * Converts all string elements in the column to lowercase.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.toLowerCase().alias("lower_name"));
     */
    toLowerCase() {
        return this.lower();
    }

    /**
     * Converts string casing to PascalCase.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.toPascalCase().alias("pascal"));
     */
    toPascalCase() {
        return this._deriveString((str) => changeCase(str, { format: "pascal" }));
    }

    /**
     * Converts string casing to snake_case.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.toSnakeCase().alias("snake"));
     */
    toSnakeCase() {
        return this._deriveString((str) => changeCase(str, { format: "snake" }));
    }

    /**
     * Parses string into time component representation.
     * @returns ColumnExpression
     * @example
     * const df = $df.dataFrame({ s: ["08:30:00", "14:45:15"] });
     * df.withColumns($df.col("s").str.toTime().alias("time"));
     */
    toTime() {
        return this._deriveString(toValidTime);
    }

    /**
     * Converts string casing to Title Case.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.toTitleCase().alias("title"));
     */
    toTitleCase() {
        return this._deriveString((str) => changeCase(str, { format: "title" }));
    }

    /**
     * Converts all string elements in the column to uppercase.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.toUpperCase().alias("upper"));
     */
    toUpperCase() {
        return this.upper();
    }

    /**
     * Trims leading and trailing whitespace characters from each string element.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.trim().alias("clean"));
     */
    trim() {
        return this.stripChars();
    }

    /**
     * Trims trailing whitespace characters from each string element.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.trimEnd().alias("clean"));
     */
    trimEnd() {
        return this.stripCharsEnd();
    }

    /**
     * Trims leading whitespace characters from each string element.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.trimStart().alias("clean"));
     */
    trimStart() {
        return this.stripCharsStart();
    }

    /**
     * Converts string to uppercase.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.upper().alias("upper"));
     */
    upper() {
        return this._deriveString((str) => str.toUpperCase());
    }

    /**
     * Pads start of string with zeros to target width.
     * @param width Minimum resulting string width.
     * @returns ColumnExpression
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.withColumns($df.col("s").str.zfill(8).alias("padded"));
     */
    zfill(width: number) {
        return this.lpad(width, "0");
    }
}

export class StringExpr extends ExprBase {
    /**
     * @ignore
     * String namespace accessor for text operations.
     * @namespace $df.col
     * @syntax $df.col(<column_name>).str
     * @returns StringExprNamespace
     * @example
     * <!-- doc:base_strings_3x1 -->
     * df.select($df.col("s").str.len());
     */
    get str() {
        return new StringExprNamespace(this as unknown as ColumnExpr<unknown>);
    }
}
