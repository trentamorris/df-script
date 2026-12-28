import { toValidNumber } from "../../../src/utils/number";
import { assertEqual, test } from "../../testHelper";

console.log("Running utils/number/toValidNumber.test.ts...");

/** 1. Basic conversions from supported types */
test("1. Basic conversions from supported types", () => {
    assertEqual(toValidNumber(12.3), 12.3, "toValidNumber(12.3) failed");
    assertEqual(toValidNumber(true), 1, "toValidNumber(true) failed");
    assertEqual(toValidNumber(10n), 10, "toValidNumber(10n) failed");
    assertEqual(toValidNumber(new Date(1000)), 1000, "toValidNumber(Date) failed");
    assertEqual(toValidNumber("12.3"), 12.3, "toValidNumber('12.3') failed");
});

/** 2. Non-finite numbers and strings return null by default */
test("2. Non-finite numbers and strings return null by default", () => {
    assertEqual(toValidNumber("NaN"), null, "toValidNumber('NaN') should be null");
    assertEqual(toValidNumber("Infinity"), null, "toValidNumber('Infinity') should be null");
    assertEqual(toValidNumber(Infinity), null, "toValidNumber(Infinity) should be null");
    assertEqual(toValidNumber(NaN), null, "toValidNumber(NaN) should be null");
});

/** 3. strictNumericString */
test("3. strictNumericString", () => {
    assertEqual(toValidNumber("1_2_3", { strictNumericString: true }), null, "Expected strictNumericString option to reject '1_2_3'");
    assertEqual(toValidNumber("1_2_3"), 123, "Expected toValidNumber to clean '1_2_3' to 123 by default");
});

/** 4. Layout-Agnostic / European tests */
test("4. Layout-Agnostic / European tests", () => {
    assertEqual(toValidNumber("1.234,56"), 1234.56, "Agnostic: '1.234,56' failed");
    assertEqual(toValidNumber("1 234,56"), 1234.56, "Agnostic: '1 234,56' failed");
    assertEqual(toValidNumber("1234,56"), 1234.56, "Agnostic: '1234,56' failed");
    assertEqual(toValidNumber("1,234.56"), 1234.56, "Agnostic: '1,234.56' failed");
    assertEqual(toValidNumber("1 234.56"), 1234.56, "Agnostic: '1 234.56' failed");
    assertEqual(toValidNumber("1,234,567"), 1234567, "Agnostic: lone repeating commas failed");
    assertEqual(toValidNumber("1.234.567"), 1234567, "Agnostic: lone repeating dots failed");
});

/** 5. Agnostic single dot decimals */
test("5. Agnostic single dot decimals", () => {
    assertEqual(toValidNumber("1.234"), 1.234, "Agnostic: single dot '1.234' failed");
    assertEqual(toValidNumber("0.123"), 0.123, "Agnostic: single dot '0.123' failed");
    assertEqual(toValidNumber("1234.567"), 1234.567, "Agnostic: single dot '1234.567' failed");
});

/** 6. Standard decimal variations and signs */
test("6. Standard decimal variations and signs", () => {
    assertEqual(toValidNumber(".123"), 0.123, "Decimal: '.123' failed");
    assertEqual(toValidNumber("-.123"), -0.123, "Decimal: '-.123' failed");
    assertEqual(toValidNumber("+.123"), 0.123, "Decimal: '+.123' failed");
});

/** 7. Scientific notation tests */
test("7. Scientific notation tests", () => {
    assertEqual(toValidNumber("1.23e+4"), 12300, "Scientific: '1.23e+4' failed");
    assertEqual(toValidNumber("1.23E4"), 12300, "Scientific: '1.23E4' failed");
    assertEqual(toValidNumber("1e5"), 100000, "Scientific: '1e5' failed");
    assertEqual(toValidNumber("1.5e-3"), 0.0015, "Scientific: '1.5e-3' failed");
    assertEqual(toValidNumber("+1.5e-3"), 0.0015, "Scientific: '+1.5e-3' failed");
    assertEqual(toValidNumber("-1.5e-3"), -0.0015, "Scientific: '-1.5e-3' failed");
    assertEqual(toValidNumber("1,23e+4"), 12300, "Scientific: European decimal comma failed");
    assertEqual(toValidNumber("1,2e4"), 12000, "Scientific: short European decimal comma '1,2e4' failed");
    assertEqual(toValidNumber("1,5E3"), 1500, "Scientific: short European decimal comma '1,5E3' failed");
    assertEqual(toValidNumber("1.234,56e+3"), 1234560, "Scientific: Mixed European failed");
    assertEqual(toValidNumber("1,234.56e+3"), 1234560, "Scientific: Mixed English failed");
    assertEqual(toValidNumber("1e+4.5"), null, "Scientific: decimal exponent should be rejected");
});

/** 8. Accounting format negative checks */
test("8. Accounting format negative checks", () => {
    assertEqual(toValidNumber("(123.45)"), -123.45, "Accounting: '(123.45)' failed");
    assertEqual(toValidNumber("(1,234.56)"), -1234.56, "Accounting: '(1,234.56)' failed");
    assertEqual(toValidNumber("( 100 )"), -100, "Accounting: space handling failed");
});

/** 9. Hex / Octal / Binary injection rejection */
test("9. Hex / Octal / Binary injection rejection", () => {
    assertEqual(toValidNumber("0x1a"), null, "Hex injection failed");
    assertEqual(toValidNumber("0b101"), null, "Binary injection failed");
    assertEqual(toValidNumber("0o75"), null, "Octal injection failed");
});

/** 10. False positive checking */
test("10. False positive checking", () => {
    assertEqual(toValidNumber("192.168.1.1"), null, "Rejection: IP address failed");
    assertEqual(toValidNumber("1.2.3"), null, "Rejection: version string failed");
    assertEqual(toValidNumber("1.2.3.4"), null, "Rejection: version string 4-part failed");
    assertEqual(toValidNumber("1.2.3,45"), null, "Rejection: malformed mixed layout failed");
    assertEqual(toValidNumber("1.234.56"), null, "Rejection: invalid group length failed");
    assertEqual(toValidNumber("9999.123.456"), null, "Rejection: 9999.123.456 should be null");
    assertEqual(toValidNumber("1234,567.89"), null, "Rejection: 1234,567.89 should be null");
    assertEqual(toValidNumber("12345.678"), 12345.678, "Acceptance: 12345.678 should be 12345.678");
    assertEqual(toValidNumber("12345,678"), null, "Rejection: 12345,678 should be null");
    assertEqual(toValidNumber("1,234.567"), 1234.567, "Acceptance: 1,234.567 should be 1234.567");
});

/** 11. Trailing sign tests */
test("11. Trailing sign tests", () => {
    assertEqual(toValidNumber("123.45-"), -123.45, "Trailing minus sign parsing failed");
    assertEqual(toValidNumber("1,234.50-"), -1234.5, "Trailing minus with grouped commas failed");
    assertEqual(toValidNumber("123.45+"), 123.45, "Trailing plus sign parsing failed");
});

/** 12. Nullish and blank string inputs return null */
test("12. Nullish and blank string inputs return null", () => {
    assertEqual(toValidNumber(null), null, "null should be null");
    assertEqual(toValidNumber(undefined), null, "undefined should be null");
    assertEqual(toValidNumber(""), null, "empty string should be null");
    assertEqual(toValidNumber("   "), null, "whitespace-only string should be null");
});

/** 13. Boolean false converts to 0 */
test("13. Boolean false converts to 0", () => {
    assertEqual(toValidNumber(false), 0, "false should be 0");
});

/** 14. Arrays, plain objects, Symbol, and Invalid Date return null */
test("14. Arrays, plain objects, Symbol, and Invalid Date return null", () => {
    assertEqual(toValidNumber([]), null, "[] should be null");
    assertEqual(toValidNumber([1]), null, "[1] should be null");
    assertEqual(toValidNumber([1, 2]), null, "[1, 2] should be null");
    assertEqual(toValidNumber({}), null, "{} should be null");
    assertEqual(toValidNumber(Symbol("1")), null, "Symbol('1') should be null");
    assertEqual(toValidNumber(new Date("invalid")), null, "Invalid Date should be null");
});

/** 15. Signed Infinity variants return null by default */
test("15. Signed Infinity variants return null by default", () => {
    assertEqual(toValidNumber(-Infinity), null, "-Infinity should be null");
    assertEqual(toValidNumber("-Infinity"), null, "'-Infinity' should be null");
    assertEqual(toValidNumber("+Infinity"), null, "'+Infinity' should be null");
});

/** 16. Negative zero preservation */
test("16. Negative zero preservation", () => {
    assertEqual(Object.is(toValidNumber(-0), -0), true, "-0 should preserve -0");
    assertEqual(Object.is(toValidNumber("-0"), -0), true, "'-0' should preserve -0");
});

/** 17. Conflicting Signs & Malformed Accounting Formats */
test("17. Conflicting Signs & Malformed Accounting Formats", () => {
    assertEqual(toValidNumber("--123"), null, "'--123' should be null");
    assertEqual(toValidNumber("++123"), null, "'++123' should be null");
    assertEqual(toValidNumber("+-123"), null, "'+-123' should be null");
    assertEqual(toValidNumber("-123-"), null, "'-123-' should be null");
    assertEqual(toValidNumber("(-123)"), null, "'(-123)' should be null");
    assertEqual(toValidNumber("-(123)"), null, "'-(123)' should be null");
    assertEqual(toValidNumber("(123)-"), null, "'(123)-' should be null");
    assertEqual(toValidNumber("(+123)"), null, "'(+123)' should be null");
    assertEqual(toValidNumber("(123"), null, "'(123' should be null");
    assertEqual(toValidNumber("123)"), null, "'123)' should be null");
    assertEqual(toValidNumber("()"), null, "'()' should be null");
    assertEqual(toValidNumber("((123))"), null, "'((123))' should be null");
    assertEqual(toValidNumber("-"), null, "'-' should be null");
    assertEqual(toValidNumber("+"), null, "'+' should be null");
    assertEqual(toValidNumber("."), null, "'.' should be null");
    assertEqual(toValidNumber(","), null, "',' should be null");
    assertEqual(toValidNumber("-."), null, "'-.' should be null");
});

/** 18. Real-World Whitespace & Unicode Quirks */
test("18. Real-World Whitespace & Unicode Quirks", () => {
    assertEqual(toValidNumber("1\u00A0234,56"), 1234.56, "NBSP thousands separator failed");
    assertEqual(toValidNumber("1\u202F234,56"), 1234.56, "Narrow NBSP thousands separator failed");
    assertEqual(toValidNumber("\u2212123.45"), null, "Unicode minus sign should be null");
    assertEqual(toValidNumber("  123.45  "), 123.45, "Surrounding spaces failed");
    assertEqual(toValidNumber("\t123\n"), 123, "Tab and newline whitespace failed");
    assertEqual(toValidNumber("- 123"), -123, "Space between sign and digit failed");
});

/** 19. Numeric Overflow to null */
test("19. Numeric Overflow to null", () => {
    assertEqual(toValidNumber("1e309"), null, "'1e309' overflow should be null");
    assertEqual(toValidNumber("-1e309"), null, "'-1e309' overflow should be null");
    assertEqual(toValidNumber(10n ** 400n), null, "BigInt overflow should be null");
});

/** 20. Leading zeros and trailing decimal dots */
test("20. Leading zeros and trailing decimal dots", () => {
    assertEqual(toValidNumber("007"), 7, "'007' should be 7");
    assertEqual(toValidNumber("-00.5"), -0.5, "'-00.5' should be -0.5");
    assertEqual(toValidNumber("0123"), 123, "'0123' should be decimal 123");
    assertEqual(toValidNumber("123."), 123, "'123.' should be 123");
    assertEqual(toValidNumber("-123."), -123, "'-123.' should be -123");
});

/** 21. Incomplete scientific notation rejected */
test("21. Incomplete scientific notation rejected", () => {
    assertEqual(toValidNumber("1e"), null, "'1e' should be null");
    assertEqual(toValidNumber("1e+"), null, "'1e+' should be null");
    assertEqual(toValidNumber("1e-"), null, "'1e-' should be null");
    assertEqual(toValidNumber("e5"), null, "'e5' should be null");
    assertEqual(toValidNumber("1e1e1"), null, "'1e1e1' should be null");
});

/** 22. Invalid underscore placements rejected */
test("22. Invalid underscore placements rejected", () => {
    assertEqual(toValidNumber("_123"), null, "'_123' leading underscore should be null");
    assertEqual(toValidNumber("123_"), null, "'123_' trailing underscore should be null");
    assertEqual(toValidNumber("1__2"), null, "'1__2' consecutive underscores should be null");
    assertEqual(toValidNumber("1._2"), null, "'1._2' underscore after decimal should be null");
});

/** 23. Signed non-decimal prefixes rejected */
test("23. Signed non-decimal prefixes rejected", () => {
    assertEqual(toValidNumber("-0x1a"), null, "'-0x1a' should be null");
    assertEqual(toValidNumber("0X1A"), null, "'0X1A' should be null");
    assertEqual(toValidNumber("+0b101"), null, "'+0b101' should be null");
    assertEqual(toValidNumber("-0o75"), null, "'-0o75' should be null");
});

/** 24. Ambiguous Commas & Partial Strings */
test("24. Ambiguous Commas & Partial Strings", () => {
    assertEqual(toValidNumber("1,234"), 1234, "'1,234' should be 1234");
    assertEqual(toValidNumber("123px"), null, "'123px' should be null");
    assertEqual(toValidNumber("123abc"), null, "'123abc' should be null");
    assertEqual(toValidNumber("50%"), null, "'50%' should be null");
    assertEqual(toValidNumber("$1,234.56"), null, "'$1,234.56' should be null");
});

/** 25. allowNonFiniteNumbers: true option */
test("25. allowNonFiniteNumbers: true option", () => {
    assertEqual(Number.isNaN(toValidNumber(NaN, { allowNonFiniteNumbers: true })), true, "NaN with allowNonFiniteNumbers should be NaN");
    assertEqual(toValidNumber(Infinity, { allowNonFiniteNumbers: true }), Infinity, "Infinity with allowNonFiniteNumbers should be Infinity");
    assertEqual(toValidNumber(-Infinity, { allowNonFiniteNumbers: true }), -Infinity, "-Infinity with allowNonFiniteNumbers should be -Infinity");
    assertEqual(toValidNumber(2n ** 1024n, { allowNonFiniteNumbers: true }), Infinity, "2n ** 1024n with allowNonFiniteNumbers should be Infinity");
    assertEqual(Number.isNaN(toValidNumber("nan", { allowNonFiniteNumbers: true })), true, "'nan' with allowNonFiniteNumbers should be NaN");
    assertEqual(Number.isNaN(toValidNumber("+NaN", { allowNonFiniteNumbers: true })), true, "'+NaN' with allowNonFiniteNumbers should be NaN");
    assertEqual(Number.isNaN(toValidNumber("-NaN", { allowNonFiniteNumbers: true })), true, "'-NaN' with allowNonFiniteNumbers should be NaN");
    assertEqual(toValidNumber("infinity", { allowNonFiniteNumbers: true }), Infinity, "'infinity' with allowNonFiniteNumbers should be Infinity");
    assertEqual(toValidNumber("+Infinity", { allowNonFiniteNumbers: true }), Infinity, "'+Infinity' with allowNonFiniteNumbers should be Infinity");
    assertEqual(toValidNumber("-Infinity", { allowNonFiniteNumbers: true }), -Infinity, "'-Infinity' with allowNonFiniteNumbers should be -Infinity");
    assertEqual(toValidNumber("1e309", { allowNonFiniteNumbers: true }), Infinity, "'1e309' with allowNonFiniteNumbers should be Infinity");
});

/** 26. strictNumericString: true option */
test("26. strictNumericString: true option", () => {
    assertEqual(toValidNumber("1 234.56", { strictNumericString: true }), null, "Internal space in strictNumericString should be null");
    assertEqual(toValidNumber("- 123", { strictNumericString: true }), null, "Space after sign in strictNumericString should be null");
    assertEqual(toValidNumber("  123  ", { strictNumericString: true }), 123, "Outer trim in strictNumericString should work");
    assertEqual(toValidNumber("( 100 )", { strictNumericString: true }), -100, "Accounting inner trim in strictNumericString should work");
    assertEqual(toValidNumber("100 -", { strictNumericString: true }), -100, "Trailing sign trim in strictNumericString should work");
});

/** 27. floatScientific option */
test("27. floatScientific option", () => {
    assertEqual(toValidNumber("1e5", { floatScientific: false }), null, "'1e5' with floatScientific: false should be null");
    assertEqual(toValidNumber("1.23E-4", { floatScientific: false }), null, "'1.23E-4' with floatScientific: false should be null");
    assertEqual(toValidNumber("1e5", { floatScientific: true }), 100000, "'1e5' with floatScientific: true should be 100000");
});

/** 28. Boxed Primitives & Objects with valueOf */
test("28. Boxed Primitives & Objects with valueOf", () => {
    assertEqual(toValidNumber(new Number(42)), 42, "new Number(42) should unbox to 42");
    assertEqual(toValidNumber(new Number(NaN)), null, "new Number(NaN) should be null");
    assertEqual(toValidNumber(new String("123.45")), 123.45, "new String('123.45') should unbox to 123.45");
    assertEqual(toValidNumber(new Boolean(true)), 1, "new Boolean(true) should unbox to 1");
    assertEqual(toValidNumber(new Boolean(false)), 0, "new Boolean(false) should unbox to 0");
    assertEqual(toValidNumber({ valueOf: () => 42 }), null, "Plain object with valueOf should be null");
});

/** 29. Zero-Width Characters stripped in default mode */
test("29. Zero-Width Characters stripped in default mode", () => {
    assertEqual(toValidNumber("1\u200B23"), 123, "Internal zero-width space should be stripped to 123 in default mode");
    assertEqual(toValidNumber("1\uFEFF23"), 123, "Internal BOM should be stripped to 123 in default mode");
    assertEqual(toValidNumber("\uFEFF123"), 123, "Leading BOM should be trimmed to 123");
});

/** 30. Malformed Separators rejected */
test("30. Malformed Separators rejected", () => {
    assertEqual(toValidNumber("1,234,56"), null, "'1,234,56' invalid group should be null");
    assertEqual(toValidNumber("1.234,567,89"), null, "'1.234,567,89' malformed mixed should be null");
    assertEqual(toValidNumber(".123.456"), null, "'.123.456' empty leading group should be null");
    assertEqual(toValidNumber(",123.45"), null, "',123.45' empty leading group should be null");
});

/** 31. Numeric extreme values, subnormals, and underflow */
test("31. Numeric extreme values, subnormals, and underflow", () => {
    assertEqual(toValidNumber(Number.MAX_VALUE), Number.MAX_VALUE, "Number.MAX_VALUE should be preserved");
    assertEqual(toValidNumber(Number.MIN_VALUE), Number.MIN_VALUE, "Number.MIN_VALUE should be preserved");
    assertEqual(toValidNumber(Number.MAX_SAFE_INTEGER), Number.MAX_SAFE_INTEGER, "Number.MAX_SAFE_INTEGER should be preserved");
    assertEqual(toValidNumber(Number.MIN_SAFE_INTEGER), Number.MIN_SAFE_INTEGER, "Number.MIN_SAFE_INTEGER should be preserved");
    assertEqual(toValidNumber("5e-324"), 5e-324, "Subnormal '5e-324' should be preserved");
    assertEqual(toValidNumber("1e-324"), 0, "Underflow '1e-324' should be 0");
});

/** 32. BigInt boundaries and overflow */
test("32. BigInt boundaries and overflow", () => {
    assertEqual(toValidNumber(0n), 0, "0n should be 0");
    assertEqual(toValidNumber(-10n), -10, "-10n should be -10");
    assertEqual(toValidNumber(2n ** 1024n), null, "2n ** 1024n overflow should be null");
});

/** 33. Date boundaries */
test("33. Date boundaries", () => {
    assertEqual(toValidNumber(new Date(0)), 0, "new Date(0) should be 0");
    assertEqual(toValidNumber(new Date(-1000)), -1000, "new Date(-1000) should be -1000");
});

/** 34. Non-numeric JS objects (Function, RegExp, Map, Set) return null */
test("34. Non-numeric JS objects (Function, RegExp, Map, Set) return null", () => {
    assertEqual(toValidNumber(() => 1), null, "Function should be null");
    assertEqual(toValidNumber(/123/), null, "RegExp should be null");
    assertEqual(toValidNumber(new Map([[1, 2]])), null, "Map should be null");
    assertEqual(toValidNumber(new Set([1])), null, "Set should be null");
});
