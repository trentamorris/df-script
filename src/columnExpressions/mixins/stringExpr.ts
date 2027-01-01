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
import { DataTypeRegistry } from "../../datatypes";
import { ExprBase } from "../exprBase";
import type { DeriveOptions, StringArg, StringReplacementArg, StringReplacementSeriesArg, ReplaceAllOptions, CountMatchesOptions, UnicodeNormalizeForm, StringDecodeOptions, StringEncodeOptions } from "../types";
import { TEXT_ENCODER } from "../../constants";
import {
    toValidDate,
    toValidDecimal,
    toValidInt,
    toValidTime,
    strptime,
    stripChars,
    TrimOptions,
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

    _deriveString(fn: (v: string) => unknown, options: DeriveOptions) {
        return this._expr._deriveUnary((v: unknown) => fn(String(v)), options);
    }

    _derivePattern(pattern: unknown, fn: (v: string) => unknown, options: DeriveOptions) {
        if (pattern == null) {
            return this._expr._derive((vArray: ColumnData) => new Array(vArray.length).fill(null), options);
        }
        return this._deriveString(fn, options);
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
     * @example
     * const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
     * df.withColumns($df.col("s").str.concat("!").alias("exclaimed"));
     */
    concat(other: StringArg): ColumnExpr<string> {
        return this._expr._deriveBinary(other, (v: unknown, o: unknown) => String(v) + String(o), { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Checks if a string contains the search substring pattern (supports Regex).
     * @param pattern The search substring or regular expression pattern.
     * @example
     * const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
     * df.withColumns($df.col("s").str.contains("ap").alias("has_ap"));
     */
    contains(pattern: RegexPatternArg): ColumnExpr<boolean> {
        return this._derivePattern(pattern, (str) => this._matchPattern(str, pattern), { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Checks if a string contains any of the search patterns.
     * @param patterns Array of substring or regular expression search patterns.
     * @example
     * const df = $df.dataFrame({ email: ["user@example.com", "admin@test.org", "info@site.io"] });
     * df.withColumns($df.col("email").str.containsAny(["@example.com", "@test.org"]).alias("is_target"))
     */
    containsAny(patterns: RegexPatternSeriesArg): ColumnExpr<boolean> {
        return this._derivePattern(patterns, (str) => {
            for (let i = 0; i < patterns.length; i++) {
                if (this._matchPattern(str, patterns[i])) return true;
            }
            return false;
        }, { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Counts occurrences of a substring or regular expression match in each string element.
     * @param pattern Search substring or regular expression.
     * @example
     * const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
     * df.withColumns($df.col("s").str.countMatches("a").alias("a_count"));
     */
    countMatches(pattern: RegexPatternArg, options: CountMatchesOptions = {}): ColumnExpr<number> {
        const literal = options.literal ?? false;
        return this._derivePattern(pattern, (str) => {
            const patStr = literal ? escapeRegExp(pattern) : pattern;

            const cleanObj = toCleanRegExp(str, patStr, { global: true });
            if (!cleanObj) return 0;

            const matches = cleanObj.input.match(cleanObj.reg);
            return matches ? matches.length : 0;
        }, { outputType: DataTypeRegistry.Int32 });
    }

    /**
     * Decodes hex or base64 encoded string column values into string.
     * @note [Runtime Fallback]: Automatically leverages native `Uint8Array.fromBase64` / `Uint8Array.fromHex`
     * when available in the runtime, with seamless automatic fallback to standard decoding across older environments.
     * @param options Object containing encoding ("hex" | "base64") and optional strict flag
     * @example
     * const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
     * df.withColumns($df.col("s").str.encode({ encoding: "hex" }).str.decode({ encoding: "hex" }).alias("decoded"));
     */
    decode(options: StringDecodeOptions): ColumnExpr<string> {
        return this._deriveString((str) => decodeString(str, options.encoding, options), { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Decodes Uniform Resource Identifier (URI) components.
     * @example
     * const df = $df.dataFrame({ s: ["hello world", "a&b=c"] });
     * df.withColumns($df.col("s").str.encodeUriComponent().str.decodeUriComponent().alias("decoded"));
     */
    decodeUriComponent(): ColumnExpr<string> {
        return this._deriveString((str) => {
            try { return decodeURIComponent(str); } catch { return str; }
        }, { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Encodes string column values into hex or base64.
     * @note [Runtime Fallback]: Automatically leverages native `Uint8Array.prototype.toBase64` / `Uint8Array.prototype.toHex`
     * when available, with automatic fallback across standard environments.
     * @param options Object containing encoding ("hex" | "base64")
     * @example
     * const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
     * df.withColumns($df.col("s").str.encode({ encoding: "hex" }).alias("encoded"));
     */
    encode(options: StringEncodeOptions): ColumnExpr<string> {
        return this._deriveString((str) => encodeString(str, options.encoding), { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Encodes Uniform Resource Identifier (URI) components.
     * @example
     * const df = $df.dataFrame({ s: ["hello world", "a&b=c"] });
     * df.withColumns($df.col("s").str.encodeUriComponent().alias("encoded"));
     */
    encodeUriComponent(): ColumnExpr<string> {
        return this._deriveString((str) => {
            try { return encodeURIComponent(str); } catch { return str; }
        }, { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Checks if string ends with a suffix.
     * @param suffix The suffix substring.
     * @example
     * const df = $df.dataFrame({ email: ["user@example.com", "admin@test.org", "info@site.io"] });
     * df.withColumns($df.col("email").str.endsWith(".org").alias("is_org"));
     */
    endsWith(suffix: string): ColumnExpr<boolean> {
        return this._deriveString((str) => str.endsWith(suffix), { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Escapes special regular expression characters in string elements.
     * @example
     * const df = $df.dataFrame({ s: ["a.b", "c+d", "[e]"] });
     * df.withColumns($df.col("s").str.escapeRegex().alias("escaped"));
     */
    escapeRegex(options: EscapeRegexOptions = {}): ColumnExpr<string> {
        return this._deriveString((str) => escapeRegExp(str, options), { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Splits strings into lists of single characters.
     * @example
     * const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
     * df.withColumns($df.col("s").str.explode().alias("chars"));
     */
    explode(): ColumnExpr<string[]> {
        return this._deriveString((str) => str.split(""), { outputType: DataTypeRegistry.Array(DataTypeRegistry.Utf8) });
    }

    /**
     * Extracts a captured group from the first regex match.
     * @param pattern The regex pattern containing capture groups.
     * @param options Options object. Use `groupIndex` to select the group (default 1).
     * @example
     * const df = $df.dataFrame({ email: ["user@example.com", "admin@test.org", "info@site.io"] });
     * df.withColumns($df.col("email").str.extract(/@(\w+)/).alias("domain"));
     */
    extract(pattern: RegexPatternArg, options: ExtractRegexEngineOptions = {}): ColumnExpr<string | null> {
        return this._derivePattern(pattern, (str) => extractRegex(str, pattern, options), { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Extracts all occurrences matching a regular expression pattern.
     * @param pattern Search pattern (string or RegExp).
     * @param options Options object. Use `groupIndex` to select the group (default 1).
     * @example
     * const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
     * df.withColumns($df.col("s").str.extractAll(/([aeiou])/).alias("vowels"));
     */
    extractAll(pattern: RegexPatternArg, options: ExtractRegexEngineOptions = {}): ColumnExpr<string[]> {
        return this._derivePattern(pattern, (str) => extractRegexAll(str, pattern, options) ?? [], { outputType: DataTypeRegistry.Array(DataTypeRegistry.Utf8) });
    }

    /**
     * Extracts all captured groups from the first regex match into a structured object (struct).
     * @param pattern Search pattern containing capture groups.
     * @example
     * const df = $df.dataFrame({ email: ["user@example.com", "admin@test.org", "info@site.io"] });
     * df.withColumns($df.col("email").str.extractGroups(/(?<user>\w+)@(?<domain>\w+)/).alias("parsed"));
     */
    extractGroups(pattern: RegexPatternArg, options: ExtractRegexEngineOptions = {}): ColumnExpr<unknown> {
        return this._derivePattern(pattern, (str) => extractRegexEngine(str, pattern, options)?.[0] ?? null, { outputType: "infer" });
    }

    /**
     * Extracts the first regex match for each pattern in a list of patterns.
     * @param patterns Array of regular expression patterns or strings.
     * @param options Named options object ({ asciiCaseInsensitive, overlapping }).
     * @example
     * const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
     * df.withColumns($df.col("s").str.extractMany([/app/, /ban/, /che/]).alias("extracted"));
     */
    extractMany(patterns: RegexPatternSeriesArg, options: ExtractManyOptions = {}): ColumnExpr<string[]> {
        return this._derivePattern(patterns, (str) => extractRegexMany(str, patterns, options), { outputType: DataTypeRegistry.Array(DataTypeRegistry.Utf8) });
    }

    /**
     * Return the byte offset of the first substring matching a pattern.
     * Returns null if pattern is not found.
     * @param value Search string or regular expression.
     * @param options Configuration options ({ literal, asciiCaseInsensitive }).
     * @example
     * const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
     * df.withColumns($df.col("s").str.find("a").alias("pos"));
     */
    find(value: RegexPatternArg, options: FindOptions = {}): ColumnExpr<number | null> {
        return this._derivePattern(value, (str) => findRegex(str, value, options), { outputType: DataTypeRegistry.Int32 });
    }

    /**
     * Return the starting byte offset of each match for multiple patterns.
     * @param patterns Array of regular expressions or literal search strings.
     * @param options Configuration options ({ literal, asciiCaseInsensitive, overlapping, leftmost }).
     * @example
     * const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
     * df.withColumns($df.col("s").str.findMany(["a", "e"]).alias("positions"));
     */
    findMany(patterns: RegexPatternSeriesArg, options: FindManyOptions = {}): ColumnExpr<number[]> {
        return this._derivePattern(patterns, (str) => findManyRegex(str, patterns, options), { outputType: DataTypeRegistry.Array(DataTypeRegistry.Int32) });
    }

    /**
     * Joins a list of string elements into a single string using a delimiter.
     * Accepts `JoinArrayOptions` (`{ ignoreNulls, nullValue, prefix, suffix, limit, truncationMarker, valueFormatter }`).
     * @param delimiter The string delimiter to join elements with.
     * @param options Formatting configuration options (`JoinArrayOptions`).
     * @example
     * const df = $df.dataFrame({ a: [["a", "b"], ["c", "d"]] });
     * df.withColumns($df.col("a").str.join("-").alias("joined"));
     */
    join(delimiter: string = "", options: JoinArrayOptions = {}): ColumnExpr<string> {
        return this._expr._deriveUnary((v: unknown) =>
            isArrayOrTypedArray(v) ? joinArray(v, delimiter, options) : null,
            { outputType: DataTypeRegistry.Utf8 }
        );
    }

    /**
     * Decodes JSON string elements into parsed values (objects, arrays, or primitives).
     * Reuses `safeJsonParse` utility.
     * @param options Configuration options for parsing (`SafeJsonParseOptions`, e.g., `strict`, `fallback`).
     * @example
     * // Decode JSON objects
     * const df = $df.dataFrame({ json: ['{"a": 1}', '{"a": 2}'] });
     * df.withColumns($df.col("json").str.jsonDecode().alias("parsed"));
     * @example
     * // Decode JSON arrays and primitives
     * const df = $df.dataFrame({ json: ['[1, 2, 3]', '"hello"', 'true', '42'] });
     * df.withColumns($df.col("json").str.jsonDecode().alias("val"));
     * @example
     * // Handle malformed JSON with fallback or strict mode
     * const df = $df.dataFrame({ json: ['{"ok": 1}', '{bad'] });
     * df.withColumns($df.col("json").str.jsonDecode({ fallback: null }).alias("safe"));
     */
    jsonDecode(options: SafeJsonParseOptions = {}): ColumnExpr<unknown> {
        return this._deriveString((str) => safeJsonParse(str, options), { outputType: "infer" });
    }

    /**
     * Extracts fields or array elements from JSON strings using JSONPath syntax.
     * @param jsonPath The JSONPath expression (e.g. `"$.store.book[0].title"` or `"$.a.b"`).
     * @example
     * const df = $df.dataFrame({ json: [JSON.stringify({ a: 1 }), JSON.stringify({ a: 2 }), JSON.stringify({ a: 3 })] });
     * df.withColumns($df.col("json").str.jsonPathMatch("$.a").alias("val"));
     */
    jsonPathMatch(jsonPath: string): ColumnExpr<unknown> {
        return this._deriveString((str) => jsonPathMatch(str, jsonPath), { outputType: "infer" });
    }

    /**
     * Returns string length in UTF-8 encoded bytes.
     * @example
     * const df = $df.dataFrame({ s: ["apple", "cafÃ©", "ðŸš€"] });
     * df.withColumns($df.col("s").str.lenBytes().alias("bytes"));
     */
    lenBytes(): ColumnExpr<number> {
        return this._deriveString((str) => TEXT_ENCODER.encode(str).length, { outputType: DataTypeRegistry.Int32 });
    }

    /**
     * Returns string length in character count.
     * @example
     * const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
     * df.withColumns($df.col("s").str.lenChars().alias("length"));
     */
    lenChars(): ColumnExpr<number> {
        return this._deriveString((str) => Array.from(str).length, { outputType: DataTypeRegistry.Int32 });
    }

    /**
     * Normalizes Unicode strings using standard normalization forms (NFC, NFD, NFKC, NFKD).
     * @param form The Unicode normalization form to apply ("NFC", "NFD", "NFKC", or "NFKD"). Default is "NFC".
     * @throws InvalidArgumentError If an invalid normalization form is provided.
     * @example
     * const df = $df.dataFrame({ s: ["e\u0301"] });
     * df.withColumns($df.col("s").str.normalize("NFC").alias("normalized"));
     */
    normalize(form: UnicodeNormalizeForm = "NFC"): ColumnExpr<string> {
        return this._deriveString((str) => str.normalize(form), { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Pads end of strings to specified width.
     * @param width Target string length.
     * @param fill Character sequence used for padding.
     * @example
     * const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
     * df.withColumns($df.col("s").str.padEnd(8, "_").alias("padded"));
     */
    padEnd(width: number, fill: string = " "): ColumnExpr<string> {
        return this._deriveString((str) => str.padEnd(width, fill), { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Pads start of strings to specified width.
     * @param width Target string length.
     * @param fill Character sequence used for padding.
     * @example
     * const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
     * df.withColumns($df.col("s").str.padStart(8, "_").alias("padded"));
     */
    padStart(width: number, fill: string = " "): ColumnExpr<string> {
        return this._deriveString((str) => str.padStart(width, fill), { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Replaces the first occurrence matching a string pattern.
     * @param pattern The search pattern string or regular expression.
     * @param replacement The string value or match replacement function.
     * @param options Optional replace options (literal, asciiCaseInsensitive, n).
     * @example
     * const df = $df.dataFrame({ email: ["user@example.com", "admin@test.org", "info@site.io"] });
     * df.withColumns($df.col("email").str.replace("example", "test").alias("updated"));
     */
    replace(
        pattern: RegexPatternArg,
        replacement: StringReplacementArg,
        options: ReplaceOptions = {}
    ): ColumnExpr<string> {
        return this._derivePattern(pattern, (str) => replaceString(str, pattern, replacement, { n: 1, ...options }) ?? str, { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Replaces all occurrences matching a string pattern or global regular expression.
     * @param pattern The search pattern string or regular expression.
     * @param replacement The replacement value.
     * @param options Optional replace options (literal, asciiCaseInsensitive).
     * @example
     * const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
     * df.withColumns($df.col("s").str.replaceAll("a", "@").alias("replaced"));
     */
    replaceAll(
        pattern: RegexPatternArg,
        replacement: StringReplacementArg,
        options: ReplaceAllOptions = {}
    ): ColumnExpr<string> {
        return this._derivePattern(pattern, (str) => replaceString(str, pattern, replacement, { ...options, n: -1 }) ?? str, { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Replaces multiple string patterns simultaneously or sequentially with their respective replacements.
     * Matches Polars `.str.replaceMany()` behavior, accepting pattern/replacement arrays or a pattern-to-replacement map dictionary.
     * @param patterns Array of patterns or an object mapping target patterns to replacements.
     * @param replacements Array of replacement strings/callbacks (when patterns is an array).
     * @param options Configuration options ({ literal, asciiCaseInsensitive, mode }).
     * @example
     * const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
     * df.withColumns($df.col("s").str.replaceMany(["apple", "banana"], ["1", "2"]).alias("res"));
     */
    replaceMany(
        patterns: RegexPatternSeriesArg | Record<string, string>,
        replacements?: StringReplacementSeriesArg,
        options: ReplaceManyOptions = {}
    ): ColumnExpr<string> {
        return this._derivePattern(patterns, (str) => replaceManyString(str, patterns, replacements, options) ?? str, { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Reverses characters in each string element.
     * @example
     * const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
     * df.withColumns($df.col("s").str.reverse().alias("rev"));
     */
    reverse(): ColumnExpr<string> {
        return this._deriveString((str) => str.split("").reverse().join(""), { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Extracts a substring slice using start offset and length.
     * @param offset Starting position index.
     * @param length Number of characters to include.
     * @example
     * const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
     * df.withColumns($df.col("s").str.slice(0, 3).alias("sub"));
     */
    slice(offset: number, length?: number): ColumnExpr<string> {
        return this._deriveString((str) => {
            const start = offset < 0 ? str.length + offset : offset;
            const end = length !== undefined ? start + length : undefined;
            return str.slice(start, end);
        }, { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Splits strings into lists by delimiter with optional regex, limit, inclusive, exact padding, and strict validation.
     * @param delimiter Substring or regex delimiter.
     * @param options Options for controlling `literal`, `inclusive`, `limit`, `exact`, `strict`, and `asciiCaseInsensitive`.
     * @example
     * // Basic literal split
     * const df = $df.dataFrame({ email: ["user@example.com", "admin@test.org"] });
     * df.withColumns($df.col("email").str.split("@").alias("parts"));
     * @example
     * // Limit splits with exact null-padding
     * const df = $df.dataFrame({ path: ["a/b/c", "x"] });
     * df.withColumns($df.col("path").str.split("/", { limit: 2, exact: true }).alias("parts"));
     * @example
     * // Regex split (literal: false) and inclusive delimiter
     * const df = $df.dataFrame({ s: ["a, b; c"] });
     * df.withColumns($df.col("s").str.split("[,;]\\s*", { literal: false, inclusive: true }).alias("parts"));
     */
    split(delimiter: string, options: SplitOptions = {}): ColumnExpr<string[]> {
        return this._deriveString((str) => splitString(str, delimiter, options), { outputType: DataTypeRegistry.Array(DataTypeRegistry.Utf8) });
    }

    /**
     * Checks if string starts with a prefix.
     * @param prefix The prefix substring.
     * @example
     * const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
     * df.withColumns($df.col("s").str.startsWith("a").alias("starts_a"));
     */
    startsWith(prefix: string): ColumnExpr<boolean> {
        return this._deriveString((str) => str.startsWith(prefix), { outputType: DataTypeRegistry.Boolean });
    }

    /**
     * Strips matching prefix substring from start of string.
     * @param prefix Prefix substring to remove.
     * @example
     * const df = $df.dataFrame({ s: ["df-apple", "df-banana", "df-cherry"] });
     * df.withColumns($df.col("s").str.stripPrefix("df-").alias("stripped"));
     */
    stripPrefix(prefix: string): ColumnExpr<string> {
        return this._deriveString((str) => {
            return stripChars(str, prefix, {
                mode: "start",
                maxScanStart: 1,
                maxMatchesStart: 1,
                returnStringOnNull: true,
                stringOptions: { literal: true }
            }) as string;
        }, { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Strips matching suffix substring from end of string.
     * @param suffix Suffix substring to remove.
     * @example
     * const df = $df.dataFrame({ email: ["user@example.com", "admin@test.org", "info@site.io"] });
     * df.withColumns($df.col("email").str.stripSuffix(".com").alias("stripped"));
     */
    stripSuffix(suffix: string): ColumnExpr<string> {
        return this._deriveString((str) => {
            return stripChars(str, suffix, {
                mode: "end",
                maxScanEnd: 1,
                maxMatchesEnd: 1,
                returnStringOnNull: true,
                stringOptions: { literal: true }
            }) as string;
        }, { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Parses date/time string into Datetime.
     * @note [Timezone Compatibility]: Direct string parsing with timezone offsets relies on native `Intl.DateTimeFormat`
     * and `Date.UTC`. Unrecognized timezone identifiers safely default to `"UTC"`.
     * @param options Parsing configuration options.
     * @example
     * // Parse ISO date strings
     * const df = $df.dataFrame({ d: ["2026-05-20"] });
     * df.withColumns($df.col("d").str.strptime({ format: "%Y-%m-%d" }).alias("parsed"));
     * @example
     * // Parse 12-hour time with AM/PM
     * const df = $df.dataFrame({ t: ["02:30 PM", "11:45 AM"] });
     * df.withColumns($df.col("t").str.strptime({ format: "%I:%M %p" }).alias("parsed"));
     * @example
     * // Parse abbreviated month names
     * const df = $df.dataFrame({ d: ["15 Jan 2026", "03 Dec 2026"] });
     * df.withColumns($df.col("d").str.strptime({ format: "%d %b %Y" }).alias("parsed"));
     * @example
     * // Parse timestamps with timezone offsets
     * const df = $df.dataFrame({ ts: ["2026-05-20T10:00:00+05:30"] });
     * df.withColumns($df.col("ts").str.strptime({ format: "%Y-%m-%dT%H:%M:%S%z" }).alias("parsed"));
     * @example
     * // Nulls and unparseable strings return null
     * const df = $df.dataFrame({ d: ["2026-05-20", "not-a-date", null] });
     * df.withColumns($df.col("d").str.strptime({ format: "%Y-%m-%d" }).alias("parsed"));
     */
    strptime(options: StrptimeOptions): ColumnExpr<Date | null> {
        return this._deriveString((str) => strptime(str, options), { outputType: DataTypeRegistry.Datetime });
    }

    /**
     * Converts string casing to camelCase.
     * @example
     * const df = $df.dataFrame({ s: ["hello_world", "foo bar", "MyVar-Name"] });
     * df.withColumns($df.col("s").str.toCamelCase().alias("camel"));
     */
    toCamelCase(): ColumnExpr<string> {
        return this._deriveString((str) => changeCase(str, { format: "camel" }), { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Parses string into a UTC-midnight `Date` object (`dateOnly: true`), returning `null` for invalid or unparseable inputs.
     * @example
     * // Parse ISO date strings
     * const df = $df.dataFrame({ d: ["2026-05-20", "2024-02-29"] });
     * df.withColumns($df.col("d").str.toDate().alias("date"));
     * @example
     * // Datetime strings are truncated to date-only (00:00:00.000Z)
     * const df = $df.dataFrame({ d: ["2026-05-20T14:30:00Z"] });
     * df.withColumns($df.col("d").str.toDate().alias("date"));
     * @example
     * // Invalid or empty strings return null
     * const df = $df.dataFrame({ d: ["not-a-date", "", null] });
     * df.withColumns($df.col("d").str.toDate().alias("date"));
     */
    toDate(): ColumnExpr<Date | null> {
        return this._deriveString((str) => toValidDate(str, { dateOnly: true }), { outputType: DataTypeRegistry.Date });
    }

    /**
     * Parses string into a `Date` object preserving time and timezone information, returning `null` for invalid inputs.
     * @example
     * // Parse ISO datetime strings with UTC or offset
     * const df = $df.dataFrame({ d: ["2026-05-20T14:30:15.123Z", "2026-05-20T14:30:00+02:00"] });
     * df.withColumns($df.col("d").str.toDatetime().alias("dt"));
     * @example
     * // Parse date-only strings as midnight UTC
     * const df = $df.dataFrame({ d: ["2026-05-20"] });
     * df.withColumns($df.col("d").str.toDatetime().alias("dt"));
     * @example
     * // Invalid or empty strings return null
     * const df = $df.dataFrame({ d: ["invalid", "", null] });
     * df.withColumns($df.col("d").str.toDatetime().alias("dt"));
     */
    toDatetime(): ColumnExpr<Date | null> {
        return this._deriveString(toValidDate, { outputType: DataTypeRegistry.Datetime });
    }

    /**
     * Converts string into numeric decimal representation.
     * @param precision Optional precision limit.
     * @param scale Optional scale limit.
     * @example
     * const df = $df.dataFrame({ s: ["42", "12.345", "-7"] });
     * df.withColumns($df.col("s").str.toDecimal(10, 2).alias("num"));
     */
    toDecimal(precision?: number, scale?: number): ColumnExpr<number> {
        return this._deriveString((str) => toValidDecimal(str, { precision, scale }), { outputType: DataTypeRegistry.Decimal(precision, scale) });
    }

    /**
     * Parses string into integer number.
     * @example
     * const df = $df.dataFrame({ s: ["42", "12.345", "-7"] });
     * df.withColumns($df.col("s").str.toInteger().alias("num"));
     */
    toInteger(): ColumnExpr<number> {
        return this._deriveString(toValidInt, { outputType: DataTypeRegistry.Int32 });
    }

    /**
     * Converts string casing to kebab-case.
     * @example
     * const df = $df.dataFrame({ s: ["hello_world", "foo bar", "MyVar-Name"] });
     * df.withColumns($df.col("s").str.toKebabCase().alias("kebab"));
     */
    toKebabCase(): ColumnExpr<string> {
        return this._deriveString((str) => changeCase(str, { format: "kebab" }), { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Converts all string elements in the column to lowercase.
     * @example
     * const df = $df.dataFrame({ s: ["Apple", "BANANA"] });
     * df.withColumns($df.col("s").str.toLowerCase().alias("lower_name"));
     */
    toLowerCase(): ColumnExpr<string> {
        return this._deriveString((str) => str.toLowerCase(), { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Converts string casing to PascalCase.
     * @example
     * const df = $df.dataFrame({ s: ["hello_world", "foo bar", "MyVar-Name"] });
     * df.withColumns($df.col("s").str.toPascalCase().alias("pascal"));
     */
    toPascalCase(): ColumnExpr<string> {
        return this._deriveString((str) => changeCase(str, { format: "pascal" }), { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Converts string casing to snake_case.
     * @example
     * const df = $df.dataFrame({ s: ["hello_world", "foo bar", "MyVar-Name"] });
     * df.withColumns($df.col("s").str.toSnakeCase().alias("snake"));
     */
    toSnakeCase(): ColumnExpr<string> {
        return this._deriveString((str) => changeCase(str, { format: "snake" }), { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Parses string into time component representation.
     * @example
     * const df = $df.dataFrame({ s: ["08:30:00", "14:45:15"] });
     * df.withColumns($df.col("s").str.toTime().alias("time"));
     */
    toTime(): ColumnExpr<string | null> {
        return this._deriveString(toValidTime, { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Converts string casing to Title Case.
     * @example
     * const df = $df.dataFrame({ s: ["hello world", "foo bar"] });
     * df.withColumns($df.col("s").str.toTitleCase().alias("title"));
     */
    toTitleCase(): ColumnExpr<string> {
        return this._deriveString((str) => changeCase(str, { format: "title" }), { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Converts all string elements in the column to uppercase.
     * @example
     * const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
     * df.withColumns($df.col("s").str.toUpperCase().alias("upper"));
     */
    toUpperCase(): ColumnExpr<string> {
        return this._deriveString((str) => str.toUpperCase(), { outputType: DataTypeRegistry.Utf8 });
    }

    /**
     * Trims leading and trailing characters (whitespace by default) from each string element.
     * @param characters Characters or regex pattern to trim.
     * @param options Configuration options for trim operation.
     * @example
     * const df = $df.dataFrame({ s: ["  apple  ", "  banana  ", "  cherry  "] });
     * df.withColumns($df.col("s").str.trim().alias("clean"));
     */
    trim(characters?: RegexPatternArg, options: TrimOptions = {}): ColumnExpr<string> {
        return this._deriveString((str) => stripChars(str, characters, { mode: "both", ...options }), { outputType: DataTypeRegistry.Utf8 });
    }
}

export class StringExpr extends ExprBase {
    /**
     * @ignore
     * String namespace accessor for text operations.
     * @namespace $df.col
     * @syntax $df.col(<column_name>).str
     * @example
     * const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
     * df.select($df.col("s").str.lenChars());
     */
    get str(): StringExprNamespace {
        return new StringExprNamespace(this as unknown as ColumnExpr<unknown>);
    }
}
