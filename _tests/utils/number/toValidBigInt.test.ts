import { SAFE_BIGINT_RANGE, toValidBigInt } from "../../../src/utils/number";
import { assertEqual, nodeVm as vm, test } from "../../testHelper";


test("native bigint failed", () => {
    assertEqual(toValidBigInt(9223372036854775807n), 9223372036854775807n, "BigInt: native bigint failed");
});

test("boolean true failed", () => {
    assertEqual(toValidBigInt(true), 1n, "BigInt: boolean true failed");
});

test("string parsing precision failed", () => {
    assertEqual(toValidBigInt("9223372036854775807"), 9223372036854775807n, "BigInt: string parsing precision failed");
});

test("European mixed truncate failed", () => {
    assertEqual(toValidBigInt("1.234,56", { truncate: true }), 1234n, "BigInt: European mixed truncate failed");
});

test("European mixed strict float check failed", () => {
    assertEqual(toValidBigInt("1.234,56", { truncate: false }), null, "BigInt: European mixed strict float check failed");
});

test("European mixed trailing zero float check failed", () => {
    assertEqual(toValidBigInt("1.234,00", { truncate: false }), 1234n, "BigInt: European mixed trailing zero float check failed");
});

test("accounting layout parsing failed", () => {
    assertEqual(toValidBigInt("(1,234.00)"), -1234n, "BigInt: accounting layout parsing failed");
});

test("underscores failed", () => {
    assertEqual(toValidBigInt("1_000_000"), 1000000n, "BigInt: underscores failed");
});

test("-.5 with truncate", () => {
    assertEqual(toValidBigInt("-.5", { truncate: true }), 0n, "BigInt: -.5 with truncate");
});

test("+.5 with truncate", () => {
    assertEqual(toValidBigInt("+.5", { truncate: true }), 0n, "BigInt: +.5 with truncate");
});

test(".5 strict should fail", () => {
    assertEqual(toValidBigInt(".5", { truncate: false }), null, "BigInt: .5 strict should fail");
});

test("-0.00 should be 0n", () => {
    assertEqual(toValidBigInt("-0.00"), 0n, "BigInt: -0.00 should be 0n");
});

test("+42.0 should be 42n", () => {
    assertEqual(toValidBigInt("+42.0"), 42n, "BigInt: +42.0 should be 42n");
});

test("1.5e2 scientific notation", () => {
    assertEqual(toValidBigInt("1.5e2"), 150n, "BigInt: 1.5e2 scientific notation");
});

test("1.5e0 strict should fail", () => {
    assertEqual(toValidBigInt("1.5e0", { truncate: false }), null, "BigInt: 1.5e0 strict should fail");
});

test("1.5e0 with truncate", () => {
    assertEqual(toValidBigInt("1.5e0", { truncate: true }), 1n, "BigInt: 1.5e0 with truncate");
});

test("1e-2 strict should fail", () => {
    assertEqual(toValidBigInt("1e-2", { truncate: false }), null, "BigInt: 1e-2 strict should fail");
});

test("1e-2 with truncate", () => {
    assertEqual(toValidBigInt("1e-2", { truncate: true }), 0n, "BigInt: 1e-2 with truncate");
});

test("Max Int64 string", () => {
    assertEqual(toValidBigInt("9223372036854775807"), 9223372036854775807n, "Max Int64 string");
});

test("Max Int64 + 1 overflow", () => {
    assertEqual(toValidBigInt("9223372036854775808"), null, "Max Int64 + 1 overflow");
});

test("Min Int64 string", () => {
    assertEqual(toValidBigInt("-9223372036854775808"), -9223372036854775808n, "Min Int64 string");
});

test("Min Int64 - 1 underflow", () => {
    assertEqual(toValidBigInt("-9223372036854775809"), null, "Min Int64 - 1 underflow");
});

test("Max UInt64", () => {
    assertEqual(toValidBigInt("18446744073709551615", { range: "UInt64" }), 18446744073709551615n, "Max UInt64");
});

test("Max UInt64 + 1 overflow", () => {
    assertEqual(toValidBigInt("18446744073709551616", { range: "UInt64" }), null, "Max UInt64 + 1 overflow");
});

test("Negative in UInt64", () => {
    assertEqual(toValidBigInt("-1", { range: "UInt64" }), null, "Negative in UInt64");
});

test("Negative fraction truncating to 0 in UInt64", () => {
    assertEqual(toValidBigInt("-0.5", { range: "UInt64", truncate: true }), 0n, "Negative fraction truncating to 0 in UInt64");
});

test("Exact Max Int64 in scientific notation", () => {
    assertEqual(toValidBigInt("9.223372036854775807e18"), 9223372036854775807n, "Exact Max Int64 in scientific notation");
});

test("Max Int64 + 1 in scientific notation", () => {
    assertEqual(toValidBigInt("9.223372036854775808e18"), null, "Max Int64 + 1 in scientific notation");
});

test("Negative sci-notation truncates toward zero", () => {
    assertEqual(toValidBigInt("-1.99e0", { truncate: true }), -1n, "Negative sci-notation truncates toward zero");
});

test("Negative sci-notation under 1 truncates to 0n", () => {
    assertEqual(toValidBigInt("-1.5e-1", { truncate: true }), 0n, "Negative sci-notation under 1 truncates to 0n");
});

test("Negative sci-notation under 1 strict fails", () => {
    assertEqual(toValidBigInt("-1.5e-1", { truncate: false }), null, "Negative sci-notation under 1 strict fails");
});

test("Sci-notation trailing zeros still exact integer", () => {
    assertEqual(toValidBigInt("120.00e-1", { truncate: false }), 12n, "Sci-notation trailing zeros still exact integer");
});

test("Zero mantissa with huge negative exponent", () => {
    assertEqual(toValidBigInt("0.000e-500", { truncate: false }), 0n, "Zero mantissa with huge negative exponent");
});

test("Zero mantissa with huge positive exponent", () => {
    assertEqual(toValidBigInt("0e99999"), 0n, "Zero mantissa with huge positive exponent");
});

test("Zero mantissa with huge negative exponent (0.00e-99999)", () => {
    assertEqual(toValidBigInt("0.00e-99999"), 0n, "Zero mantissa with huge negative exponent (0.00e-99999)");
});

test("Exponent exceeding upper cap", () => {
    assertEqual(toValidBigInt("1e100001"), null, "Exponent exceeding upper cap");
});

test("Exponent exceeding lower cap", () => {
    assertEqual(toValidBigInt("1e-100001", { truncate: true }), null, "Exponent exceeding lower cap");
});

test("Boxed Number object", () => {
    assertEqual(toValidBigInt(new Number(42)), 42n, "Boxed Number object");
});

test("Boxed String object", () => {
    assertEqual(toValidBigInt(new String("12345")), 12345n, "Boxed String object");
});

test("Boxed Boolean object", () => {
    assertEqual(toValidBigInt(new Boolean(true)), 1n, "Boxed Boolean object");
});

test("Boxed BigInt object", () => {
    assertEqual(toValidBigInt(Object(99n)), 99n, "Boxed BigInt object");
});

test("NaN returns null", () => {
    assertEqual(toValidBigInt(NaN), null, "NaN returns null");
});

test("Infinity returns null", () => {
    assertEqual(toValidBigInt(Infinity), null, "Infinity returns null");
});

test("-Infinity returns null", () => {
    assertEqual(toValidBigInt(-Infinity), null, "-Infinity returns null");
});

test("Negative zero number normalizes to 0n", () => {
    assertEqual(toValidBigInt(-0), 0n, "Negative zero number normalizes to 0n");
});

test("Symbol returns null without throwing", () => {
    assertEqual(toValidBigInt(Symbol("1")), null, "Symbol returns null without throwing");
});

test("Plain object with valueOf should not coerce", () => {
    assertEqual(toValidBigInt({ valueOf: () => 77 }), null, "Plain object with valueOf should not coerce");
});

test("JS number 2^63-1 rounds to 2^63 and overflows Int64", () => {
    assertEqual(toValidBigInt(9223372036854775807), null, "JS number 2^63-1 rounds to 2^63 and overflows Int64");
});

test("JS number -2^63 is exact in IEEE 754", () => {
    assertEqual(toValidBigInt(-9223372036854775808), -9223372036854775808n, "JS number -2^63 is exact in IEEE 754");
});

test("Number.MIN_VALUE (5e-324) strict fails", () => {
    assertEqual(toValidBigInt(Number.MIN_VALUE, { truncate: false }), null, "Number.MIN_VALUE (5e-324) strict fails");
});

test("Number.MIN_VALUE truncates to 0n", () => {
    assertEqual(toValidBigInt(Number.MIN_VALUE, { truncate: true }), 0n, "Number.MIN_VALUE truncates to 0n");
});

test("-Number.MIN_VALUE truncates to 0n", () => {
    assertEqual(toValidBigInt(-Number.MIN_VALUE, { truncate: true }), 0n, "-Number.MIN_VALUE truncates to 0n");
});

test("Number.MAX_VALUE overflows Int64", () => {
    assertEqual(toValidBigInt(Number.MAX_VALUE), null, "Number.MAX_VALUE overflows Int64");
});

test("Boolean false -> 0n", () => {
    assertEqual(toValidBigInt(false), 0n, "Boolean false -> 0n");
});

test("Boxed Symbol must not throw after unboxing", () => {
    assertEqual(toValidBigInt(Object(Symbol("1"))), null, "Boxed Symbol must not throw after unboxing");
});

test("Object.create(null) must not throw", () => {
    assertEqual(toValidBigInt(Object.create(null)), null, "Object.create(null) must not throw");
});

test("Fake boxed Number without internal slot", () => {
    const fakeBoxedNum = Object.create(Number.prototype);
    assertEqual(toValidBigInt(fakeBoxedNum), null, "Fake boxed Number without internal slot");
});

test("Hostile Proxy must not throw", () => {
    const hostileProxy = new Proxy({}, {
        get() { throw new Error("Proxy trap triggered"); },
        getPrototypeOf() { throw new Error("Proxy proto trap triggered"); }
    });
    assertEqual(toValidBigInt(hostileProxy), null, "Hostile Proxy must not throw");
});

test("Tampered boxed Number still unboxes via internal slot", () => {
    const tamperedBox = new Number(42);
    tamperedBox.valueOf = () => { throw new Error("tampered"); };
    assertEqual(toValidBigInt(tamperedBox), 42n, "Tampered boxed Number still unboxes via internal slot");
});

test("Trailing dot before exponent: 1.e2", () => {
    assertEqual(toValidBigInt("1.e2"), 100n, "Trailing dot before exponent: 1.e2");
});

test("Trailing dot negative exp strict fails", () => {
    assertEqual(toValidBigInt("1.e-1", { truncate: false }), null, "Trailing dot negative exp strict fails");
});

test("Trailing dot negative exp truncates", () => {
    assertEqual(toValidBigInt("1.e-1", { truncate: true }), 0n, "Trailing dot negative exp truncates");
});

test("Leading dot scientific notation: .5e1", () => {
    assertEqual(toValidBigInt(".5e1"), 5n, "Leading dot scientific notation: .5e1");
});

test("Negative leading dot scientific notation: -.5e1", () => {
    assertEqual(toValidBigInt("-.5e1"), -5n, "Negative leading dot scientific notation: -.5e1");
});

test("Explicit + sign on both mantissa and exponent", () => {
    assertEqual(toValidBigInt("+1.5e+02"), 150n, "Explicit + sign on both mantissa and exponent");
});

test("Negative zero in scientific notation", () => {
    assertEqual(toValidBigInt("-0.0e-5"), 0n, "Negative zero in scientific notation");
});

test("Huge decimal places cancelling huge positive exponent", () => {
    const tinyMantissa = "0." + "0".repeat(5000) + "1e5001";
    assertEqual(toValidBigInt(tinyMantissa), 1n, "Huge decimal places cancelling huge positive exponent");
});

test("Huge trailing zeros cancelling huge negative exponent", () => {
    const hugeMantissa = "1" + "0".repeat(5000) + "e-5000";
    assertEqual(toValidBigInt(hugeMantissa), 1n, "Huge trailing zeros cancelling huge negative exponent");
});

test("1e5000 overflows Int64 cleanly", () => {
    assertEqual(toValidBigInt("1e5000"), null, "1e5000 overflows Int64 cleanly");
});

test("Hex string must be rejected", () => {
    assertEqual(toValidBigInt("0x10"), null, "Hex string must be rejected");
});

test("Uppercase hex string must be rejected", () => {
    assertEqual(toValidBigInt("0XFF"), null, "Uppercase hex string must be rejected");
});

test("Binary string must be rejected", () => {
    assertEqual(toValidBigInt("0b1010"), null, "Binary string must be rejected");
});

test("Octal string must be rejected", () => {
    assertEqual(toValidBigInt("0o77"), null, "Octal string must be rejected");
});

test("BigInt literal suffix 'n' must be rejected", () => {
    assertEqual(toValidBigInt("123n"), null, "BigInt literal suffix 'n' must be rejected");
});

test("Leading zeros parse as base-10", () => {
    assertEqual(toValidBigInt("000000000000000000000042"), 42n, "Leading zeros parse as base-10");
});

test("BOM and zero-width spaces stripped", () => {
    assertEqual(toValidBigInt("\uFEFF1\u200B000\u200C"), 1000n, "BOM and zero-width spaces stripped");
});

test("Unicode minus sign U+2212 rejected", () => {
    assertEqual(toValidBigInt("\u221242"), null, "Unicode minus sign U+2212 rejected");
});

test("Fullwidth digits rejected", () => {
    assertEqual(toValidBigInt("１２３"), null, "Fullwidth digits rejected");
});

test("Null byte injection rejected", () => {
    assertEqual(toValidBigInt("123\0"), null, "Null byte injection rejected");
});

test("Prototype key __proto__ rejected", () => {
    assertEqual(toValidBigInt(1n, { range: "__proto__" as any }), null, "Prototype key __proto__ rejected");
});

test("Prototype key constructor rejected", () => {
    assertEqual(toValidBigInt(1n, { range: "constructor" as any }), null, "Prototype key constructor rejected");
});

test("Prototype key toString rejected", () => {
    assertEqual(toValidBigInt(1n, { range: "toString" as any }), null, "Prototype key toString rejected");
});

test("Inverted custom range (min > max) always returns null", () => {
    assertEqual(toValidBigInt(5n, { range: { min: 10n, max: 0n } }), null, "Inverted custom range (min > max) always returns null");
});

test("Single-point custom range accepts exact match", () => {
    assertEqual(toValidBigInt(42n, { range: { min: 42n, max: 42n } }), 42n, "Single-point custom range accepts exact match");
});

test("Single-point custom range rejects min - 1", () => {
    assertEqual(toValidBigInt(41n, { range: { min: 42n, max: 42n } }), null, "Single-point custom range rejects min - 1");
});

test("Single-point custom range rejects max + 1", () => {
    assertEqual(toValidBigInt(43n, { range: { min: 42n, max: 42n } }), null, "Single-point custom range rejects max + 1");
});

test("Max Int64 + fractional overhang truncates into valid Int64", () => {
    assertEqual(toValidBigInt("9223372036854775807.999999999999999999999", { truncate: true }), 9223372036854775807n, "Max Int64 + fractional overhang truncates into valid Int64");
});

test("Min Int64 - fractional overhang truncates toward zero into valid Int64", () => {
    assertEqual(toValidBigInt("-9223372036854775808.999999999999999999999", { truncate: true }), -9223372036854775808n, "Min Int64 - fractional overhang truncates toward zero into valid Int64");
});

test("Min Int64 with tiny non-zero fraction fails strict", () => {
    assertEqual(toValidBigInt("-9223372036854775808.000000000000000000001", { truncate: false }), null, "Min Int64 with tiny non-zero fraction fails strict");
});

test("Min Int64 sci-notation overhang truncates toward zero", () => {
    assertEqual(toValidBigInt("-9.22337203685477580899e18", { truncate: true }), -9223372036854775808n, "Min Int64 sci-notation overhang truncates toward zero");
});

test("Empty array must not coerce to 0n", () => {
    assertEqual(toValidBigInt([]), null, "Empty array must not coerce to 0n");
});

test("Single-element numeric array must not coerce to 42n", () => {
    assertEqual(toValidBigInt([42]), null, "Single-element numeric array must not coerce to 42n");
});

test("Nested single-element array must not coerce", () => {
    assertEqual(toValidBigInt([[42]]), null, "Nested single-element array must not coerce");
});

test("Array with empty string must not coerce to 0n", () => {
    assertEqual(toValidBigInt([""]), null, "Array with empty string must not coerce to 0n");
});

test("Date instance coerces to epoch timestamp", () => {
    assertEqual(toValidBigInt(new Date(1000)), 1000n, "Date instance coerces to epoch timestamp");
});

test("TypedArray must not coerce", () => {
    assertEqual(toValidBigInt(new Uint8Array([1])), null, "TypedArray must not coerce");
});

test("Function must not coerce", () => {
    assertEqual(toValidBigInt(() => 42), null, "Function must not coerce");
});

test("RegExp must not coerce", () => {
    assertEqual(toValidBigInt(/42/), null, "RegExp must not coerce");
});

test("Accounting parens + minus sign rejected", () => {
    assertEqual(toValidBigInt("(-5)"), null, "Accounting parens + minus sign rejected");
});

test("Accounting parens + plus sign rejected", () => {
    assertEqual(toValidBigInt("(+5)"), null, "Accounting parens + plus sign rejected");
});

test("Minus outside accounting parens rejected", () => {
    assertEqual(toValidBigInt("-(5)"), null, "Minus outside accounting parens rejected");
});

test("Double accounting parens rejected", () => {
    assertEqual(toValidBigInt("((5))"), null, "Double accounting parens rejected");
});

test("Empty accounting parens rejected", () => {
    assertEqual(toValidBigInt("()"), null, "Empty accounting parens rejected");
});

test("Accounting parens + scientific notation", () => {
    assertEqual(toValidBigInt("(1.5e2)"), -150n, "Accounting parens + scientific notation");
});

test("Interleaved mixed separators rejected", () => {
    assertEqual(toValidBigInt("1,234.567,89"), null, "Interleaved mixed separators rejected");
});

test("Multiple dots as European thousands", () => {
    assertEqual(toValidBigInt("1.234.567"), 1234567n, "Multiple dots as European thousands");
});

test("Multiple commas as US thousands", () => {
    assertEqual(toValidBigInt("1,234,567"), 1234567n, "Multiple commas as US thousands");
});

test("European decimal 1,23 strict fails", () => {
    assertEqual(toValidBigInt("1,23", { truncate: false }), null, "European decimal 1,23 strict fails");
});

test("European decimal 1,23 truncates", () => {
    assertEqual(toValidBigInt("1,23", { truncate: true }), 1n, "European decimal 1,23 truncates");
});

test("Space-separated thousands", () => {
    assertEqual(toValidBigInt("1 000 000"), 1000000n, "Space-separated thousands");
});

test("Double minus rejected", () => {
    assertEqual(toValidBigInt("--42"), null, "Double minus rejected");
});

test("Mixed +- sign rejected", () => {
    assertEqual(toValidBigInt("+-42"), null, "Mixed +- sign rejected");
});

test("Negative zero exponent", () => {
    assertEqual(toValidBigInt("1e-0"), 1n, "Negative zero exponent");
});

test("Positive zero exponent", () => {
    assertEqual(toValidBigInt("1e+0"), 1n, "Positive zero exponent");
});

test("Leading zeros in exponent", () => {
    assertEqual(toValidBigInt("1e+0000000000000000002"), 100n, "Leading zeros in exponent");
});

test("Exponent overflowing to Infinity in parseInt", () => {
    assertEqual(toValidBigInt("1e" + "9".repeat(400)), null, "Exponent overflowing to Infinity in parseInt");
});

test("Negative exponent overflowing to -Infinity", () => {
    assertEqual(toValidBigInt("1e-" + "9".repeat(400), { truncate: true }), null, "Negative exponent overflowing to -Infinity");
});

test("Dangling exponent indicator rejected", () => {
    assertEqual(toValidBigInt("1e"), null, "Dangling exponent indicator rejected");
});

test("Missing mantissa rejected", () => {
    assertEqual(toValidBigInt("e10"), null, "Missing mantissa rejected");
});

test("Double exponent rejected", () => {
    assertEqual(toValidBigInt("1e2e3"), null, "Double exponent rejected");
});

test("Number bounds in bigint range rejected", () => {
    assertEqual(toValidBigInt(5n, { range: { min: 0 as any, max: 10 as any } }), null, "Number bounds in bigint range rejected");
});

test("Infinity bounds in bigint range rejected", () => {
    assertEqual(toValidBigInt(5n, { range: { min: -Infinity as any, max: Infinity as any } }), null, "Infinity bounds in bigint range rejected");
});

test("Arbitrary-precision 10^50 accepted with custom BigInt range", () => {
    const huge = 10n ** 50n;
    assertEqual(toValidBigInt("1e50", { range: { min: 0n, max: huge } }), huge, "Arbitrary-precision 10^50 accepted with custom BigInt range");
});

test("Arbitrary-precision 10^50 + 1 rejected by custom BigInt range", () => {
    const huge = 10n ** 50n;
    assertEqual(toValidBigInt("100000000000000000000000000000000000000000000000001", { range: { min: 0n, max: huge } }), null, "Arbitrary-precision 10^50 + 1 rejected by custom BigInt range");
});

test("null returns null", () => {
    assertEqual(toValidBigInt(null), null, "BigInt: null returns null");
});

test("undefined returns null", () => {
    assertEqual(toValidBigInt(undefined), null, "BigInt: undefined returns null");
});

test("empty string returns null", () => {
    assertEqual(toValidBigInt(""), null, "BigInt: empty string returns null");
});

test("whitespace-only string returns null", () => {
    assertEqual(toValidBigInt("   \t\n  "), null, "BigInt: whitespace-only string returns null");
});

test("underscores-only string returns null", () => {
    assertEqual(toValidBigInt("___"), null, "BigInt: underscores-only string returns null");
});

test("lone minus returns null", () => {
    assertEqual(toValidBigInt("-"), null, "BigInt: lone minus returns null");
});

test("lone plus returns null", () => {
    assertEqual(toValidBigInt("+"), null, "BigInt: lone plus returns null");
});

test("lone dot returns null", () => {
    assertEqual(toValidBigInt("."), null, "BigInt: lone dot returns null");
});

test("native bigint Int64 overflow returns null", () => {
    assertEqual(toValidBigInt(9223372036854775808n), null, "BigInt: native Int64 overflow returns null");
});

test("native bigint Int64 underflow returns null", () => {
    assertEqual(toValidBigInt(-9223372036854775809n), null, "BigInt: native Int64 underflow returns null");
});

test("native bigint UInt64 max accepted", () => {
    assertEqual(toValidBigInt(18446744073709551615n, { range: "UInt64" }), 18446744073709551615n, "BigInt: native UInt64 max accepted");
});

test("native negative bigint rejected by UInt64", () => {
    assertEqual(toValidBigInt(-1n, { range: "UInt64" }), null, "BigInt: native negative bigint rejected by UInt64");
});

test("SAFE_BIGINT_RANGE accepts max safe integer", () => {
    assertEqual(toValidBigInt(9007199254740991n, SAFE_BIGINT_RANGE), 9007199254740991n, "BigInt: SAFE_BIGINT_RANGE accepts max safe integer");
});

test("SAFE_BIGINT_RANGE rejects max safe integer + 1", () => {
    assertEqual(toValidBigInt(9007199254740992n, SAFE_BIGINT_RANGE), null, "BigInt: SAFE_BIGINT_RANGE rejects max safe integer + 1");
});

test("trailing minus sign parses as negative", () => {
    assertEqual(toValidBigInt("123-"), -123n, "BigInt: trailing minus sign parses as negative");
});

test("trailing plus sign parses as positive", () => {
    assertEqual(toValidBigInt("123+"), 123n, "BigInt: trailing plus sign parses as positive");
});

test("trailing minus with space parses as negative", () => {
    assertEqual(toValidBigInt("123 -"), -123n, "BigInt: trailing minus with space parses as negative");
});

test("both leading and trailing minus rejected", () => {
    assertEqual(toValidBigInt("-123-"), null, "BigInt: both leading and trailing minus rejected");
});

test("accounting parens with trailing minus rejected", () => {
    assertEqual(toValidBigInt("(123-)"), null, "BigInt: accounting parens with trailing minus rejected");
});

test("trailing minus on scientific notation", () => {
    assertEqual(toValidBigInt("1e2-"), -100n, "BigInt: trailing minus on scientific notation");
});

test("invalid Date returns null", () => {
    assertEqual(toValidBigInt(new Date(NaN)), null, "BigInt: invalid Date returns null");
});

test("pre-epoch Date coerces to negative timestamp", () => {
    assertEqual(toValidBigInt(new Date(-1000)), -1000n, "BigInt: pre-epoch Date coerces to negative timestamp");
});

test("pre-epoch Date rejected by UInt64", () => {
    assertEqual(toValidBigInt(new Date(-1000), { range: "UInt64" }), null, "BigInt: pre-epoch Date rejected by UInt64");
});

test("irregular thousands grouping rejected", () => {
    assertEqual(toValidBigInt("1,23,456"), null, "BigInt: irregular thousands grouping rejected");
});

test("leading comma rejected", () => {
    assertEqual(toValidBigInt(",123"), null, "BigInt: leading comma rejected");
});

test("short trailing thousands group rejected", () => {
    assertEqual(toValidBigInt("1,234,56"), null, "BigInt: short trailing thousands group rejected");
});

test("4 leading digits before comma-thousands rejected", () => {
    assertEqual(toValidBigInt("1234,567"), null, "BigInt: 4 leading digits before comma-thousands rejected");
});

test("malformed mixed European thousands rejected", () => {
    assertEqual(toValidBigInt("1.23,45"), null, "BigInt: malformed mixed European thousands rejected");
});

test("malformed mixed US thousands rejected", () => {
    assertEqual(toValidBigInt("1,23.45"), null, "BigInt: malformed mixed US thousands rejected");
});

test("uppercase E scientific notation", () => {
    assertEqual(toValidBigInt("1.5E2"), 150n, "BigInt: uppercase E scientific notation");
});

test("uppercase E negative exponent with truncate", () => {
    assertEqual(toValidBigInt("1E-2", { truncate: true }), 0n, "BigInt: uppercase E negative exponent with truncate");
});

test("uppercase E negative exponent strict fails", () => {
    assertEqual(toValidBigInt("1E-2", { truncate: false }), null, "BigInt: uppercase E negative exponent strict fails");
});

test("huge negative exponent at cap truncates to 0n cleanly", () => {
    assertEqual(toValidBigInt("1e-100000", { truncate: true }), 0n, "BigInt: huge negative exponent at cap truncates to 0n");
});

test("negative huge negative exponent at cap truncates to 0n cleanly", () => {
    assertEqual(toValidBigInt("-1e-100000", { truncate: true }), 0n, "BigInt: negative huge negative exponent at cap truncates to 0n");
});

test("null range rejected", () => {
    assertEqual(toValidBigInt(1n, { range: null as any }), null, "BigInt: null range rejected");
});

test("number range name rejected by toValidBigInt", () => {
    assertEqual(toValidBigInt(1n, { range: "Int32" as any }), null, "BigInt: number range name rejected");
});

test("unknown range name rejected", () => {
    assertEqual(toValidBigInt(1n, { range: "Int128" as any }), null, "BigInt: unknown range name rejected");
});

test("cross-realm boxed Number", () => {
    if (vm) assertEqual(toValidBigInt(vm.runInNewContext("new Number(42)")), 42n, "BigInt: cross-realm boxed Number");
});

test("cross-realm boxed String", () => {
    if (vm) assertEqual(toValidBigInt(vm.runInNewContext("new String('12345')")), 12345n, "BigInt: cross-realm boxed String");
});

test("cross-realm boxed Boolean", () => {
    if (vm) assertEqual(toValidBigInt(vm.runInNewContext("new Boolean(true)")), 1n, "BigInt: cross-realm boxed Boolean");
});

test("cross-realm boxed BigInt", () => {
    if (vm) assertEqual(toValidBigInt(vm.runInNewContext("Object(99n)")), 99n, "BigInt: cross-realm boxed BigInt");
});

test("cross-realm Date", () => {
    if (vm) assertEqual(toValidBigInt(vm.runInNewContext("new Date(1000)")), 1000n, "BigInt: cross-realm Date");
});
