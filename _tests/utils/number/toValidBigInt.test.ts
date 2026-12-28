declare const process: any;
let vm: any = null;
try {
    const nodeReq = (0, eval)("require");
    if (typeof process !== "undefined" && process.versions?.node && typeof nodeReq === "function") {
        vm = nodeReq("node:vm");
    }
} catch {}
import { toValidBigInt } from "../../../src/utils/number";
import { assertEqual, test } from "../../testHelper";

console.log("Running utils/number/toValidBigInt.test.ts...");

/** 1. native bigint failed */
test("1. native bigint failed", () => {
    assertEqual(toValidBigInt(9223372036854775807n), 9223372036854775807n, "BigInt: native bigint failed");
});

/** 2. boolean true failed */
test("2. boolean true failed", () => {
    assertEqual(toValidBigInt(true), 1n, "BigInt: boolean true failed");
});

/** 3. string parsing precision failed */
test("3. string parsing precision failed", () => {
    assertEqual(toValidBigInt("9223372036854775807"), 9223372036854775807n, "BigInt: string parsing precision failed");
});

/** 4. European mixed truncate failed */
test("4. European mixed truncate failed", () => {
    assertEqual(toValidBigInt("1.234,56", { truncate: true }), 1234n, "BigInt: European mixed truncate failed");
});

/** 5. European mixed strict float check failed */
test("5. European mixed strict float check failed", () => {
    assertEqual(toValidBigInt("1.234,56", { truncate: false }), null, "BigInt: European mixed strict float check failed");
});

/** 6. European mixed trailing zero float check failed */
test("6. European mixed trailing zero float check failed", () => {
    assertEqual(toValidBigInt("1.234,00", { truncate: false }), 1234n, "BigInt: European mixed trailing zero float check failed");
});

/** 7. accounting layout parsing failed */
test("7. accounting layout parsing failed", () => {
    assertEqual(toValidBigInt("(1,234.00)"), -1234n, "BigInt: accounting layout parsing failed");
});

/** 8. underscores failed */
test("8. underscores failed", () => {
    assertEqual(toValidBigInt("1_000_000"), 1000000n, "BigInt: underscores failed");
});

/** 9. -.5 with truncate */
test("9. -.5 with truncate", () => {
    assertEqual(toValidBigInt("-.5", { truncate: true }), 0n, "BigInt: -.5 with truncate");
});

/** 10. +.5 with truncate */
test("10. +.5 with truncate", () => {
    assertEqual(toValidBigInt("+.5", { truncate: true }), 0n, "BigInt: +.5 with truncate");
});

/** 11. .5 strict should fail */
test("11. .5 strict should fail", () => {
    assertEqual(toValidBigInt(".5", { truncate: false }), null, "BigInt: .5 strict should fail");
});

/** 12. -0.00 should be 0n */
test("12. -0.00 should be 0n", () => {
    assertEqual(toValidBigInt("-0.00"), 0n, "BigInt: -0.00 should be 0n");
});

/** 13. +42.0 should be 42n */
test("13. +42.0 should be 42n", () => {
    assertEqual(toValidBigInt("+42.0"), 42n, "BigInt: +42.0 should be 42n");
});

/** 14. 1.5e2 scientific notation */
test("14. 1.5e2 scientific notation", () => {
    assertEqual(toValidBigInt("1.5e2"), 150n, "BigInt: 1.5e2 scientific notation");
});

/** 15. 1.5e0 strict should fail */
test("15. 1.5e0 strict should fail", () => {
    assertEqual(toValidBigInt("1.5e0", { truncate: false }), null, "BigInt: 1.5e0 strict should fail");
});

/** 16. 1.5e0 with truncate */
test("16. 1.5e0 with truncate", () => {
    assertEqual(toValidBigInt("1.5e0", { truncate: true }), 1n, "BigInt: 1.5e0 with truncate");
});

/** 17. 1e-2 strict should fail */
test("17. 1e-2 strict should fail", () => {
    assertEqual(toValidBigInt("1e-2", { truncate: false }), null, "BigInt: 1e-2 strict should fail");
});

/** 18. 1e-2 with truncate */
test("18. 1e-2 with truncate", () => {
    assertEqual(toValidBigInt("1e-2", { truncate: true }), 0n, "BigInt: 1e-2 with truncate");
});

/** 19. Max Int64 string */
test("19. Max Int64 string", () => {
    assertEqual(toValidBigInt("9223372036854775807"), 9223372036854775807n, "Max Int64 string");
});

/** 20. Max Int64 + 1 overflow */
test("20. Max Int64 + 1 overflow", () => {
    assertEqual(toValidBigInt("9223372036854775808"), null, "Max Int64 + 1 overflow");
});

/** 21. Min Int64 string */
test("21. Min Int64 string", () => {
    assertEqual(toValidBigInt("-9223372036854775808"), -9223372036854775808n, "Min Int64 string");
});

/** 22. Min Int64 - 1 underflow */
test("22. Min Int64 - 1 underflow", () => {
    assertEqual(toValidBigInt("-9223372036854775809"), null, "Min Int64 - 1 underflow");
});

/** 23. Max UInt64 */
test("23. Max UInt64", () => {
    assertEqual(toValidBigInt("18446744073709551615", { range: "UInt64" }), 18446744073709551615n, "Max UInt64");
});

/** 24. Max UInt64 + 1 overflow */
test("24. Max UInt64 + 1 overflow", () => {
    assertEqual(toValidBigInt("18446744073709551616", { range: "UInt64" }), null, "Max UInt64 + 1 overflow");
});

/** 25. Negative in UInt64 */
test("25. Negative in UInt64", () => {
    assertEqual(toValidBigInt("-1", { range: "UInt64" }), null, "Negative in UInt64");
});

/** 26. Negative fraction truncating to 0 in UInt64 */
test("26. Negative fraction truncating to 0 in UInt64", () => {
    assertEqual(toValidBigInt("-0.5", { range: "UInt64", truncate: true }), 0n, "Negative fraction truncating to 0 in UInt64");
});

/** 27. Exact Max Int64 in scientific notation */
test("27. Exact Max Int64 in scientific notation", () => {
    assertEqual(toValidBigInt("9.223372036854775807e18"), 9223372036854775807n, "Exact Max Int64 in scientific notation");
});

/** 28. Max Int64 + 1 in scientific notation */
test("28. Max Int64 + 1 in scientific notation", () => {
    assertEqual(toValidBigInt("9.223372036854775808e18"), null, "Max Int64 + 1 in scientific notation");
});

/** 29. Negative sci-notation truncates toward zero */
test("29. Negative sci-notation truncates toward zero", () => {
    assertEqual(toValidBigInt("-1.99e0", { truncate: true }), -1n, "Negative sci-notation truncates toward zero");
});

/** 30. Negative sci-notation under 1 truncates to 0n */
test("30. Negative sci-notation under 1 truncates to 0n", () => {
    assertEqual(toValidBigInt("-1.5e-1", { truncate: true }), 0n, "Negative sci-notation under 1 truncates to 0n");
});

/** 31. Negative sci-notation under 1 strict fails */
test("31. Negative sci-notation under 1 strict fails", () => {
    assertEqual(toValidBigInt("-1.5e-1", { truncate: false }), null, "Negative sci-notation under 1 strict fails");
});

/** 32. Sci-notation trailing zeros still exact integer */
test("32. Sci-notation trailing zeros still exact integer", () => {
    assertEqual(toValidBigInt("120.00e-1", { truncate: false }), 12n, "Sci-notation trailing zeros still exact integer");
});

/** 33. Zero mantissa with huge negative exponent */
test("33. Zero mantissa with huge negative exponent", () => {
    assertEqual(toValidBigInt("0.000e-500", { truncate: false }), 0n, "Zero mantissa with huge negative exponent");
});

/** 34. Zero mantissa with huge positive exponent */
test("34. Zero mantissa with huge positive exponent", () => {
    assertEqual(toValidBigInt("0e99999"), 0n, "Zero mantissa with huge positive exponent");
});

/** 35. Zero mantissa with huge negative exponent (0.00e-99999) */
test("35. Zero mantissa with huge negative exponent (0.00e-99999)", () => {
    assertEqual(toValidBigInt("0.00e-99999"), 0n, "Zero mantissa with huge negative exponent (0.00e-99999)");
});

/** 36. Exponent exceeding upper cap */
test("36. Exponent exceeding upper cap", () => {
    assertEqual(toValidBigInt("1e100001"), null, "Exponent exceeding upper cap");
});

/** 37. Exponent exceeding lower cap */
test("37. Exponent exceeding lower cap", () => {
    assertEqual(toValidBigInt("1e-100001", { truncate: true }), null, "Exponent exceeding lower cap");
});

/** 38. Boxed Number object */
test("38. Boxed Number object", () => {
    assertEqual(toValidBigInt(new Number(42)), 42n, "Boxed Number object");
});

/** 39. Boxed String object */
test("39. Boxed String object", () => {
    assertEqual(toValidBigInt(new String("12345")), 12345n, "Boxed String object");
});

/** 40. Boxed Boolean object */
test("40. Boxed Boolean object", () => {
    assertEqual(toValidBigInt(new Boolean(true)), 1n, "Boxed Boolean object");
});

/** 41. Boxed BigInt object */
test("41. Boxed BigInt object", () => {
    assertEqual(toValidBigInt(Object(99n)), 99n, "Boxed BigInt object");
});

/** 42. NaN returns null */
test("42. NaN returns null", () => {
    assertEqual(toValidBigInt(NaN), null, "NaN returns null");
});

/** 43. Infinity returns null */
test("43. Infinity returns null", () => {
    assertEqual(toValidBigInt(Infinity), null, "Infinity returns null");
});

/** 44. -Infinity returns null */
test("44. -Infinity returns null", () => {
    assertEqual(toValidBigInt(-Infinity), null, "-Infinity returns null");
});

/** 45. Negative zero number normalizes to 0n */
test("45. Negative zero number normalizes to 0n", () => {
    assertEqual(toValidBigInt(-0), 0n, "Negative zero number normalizes to 0n");
});

/** 46. Symbol returns null without throwing */
test("46. Symbol returns null without throwing", () => {
    assertEqual(toValidBigInt(Symbol("1")), null, "Symbol returns null without throwing");
});

/** 47. Plain object with valueOf should not coerce */
test("47. Plain object with valueOf should not coerce", () => {
    assertEqual(toValidBigInt({ valueOf: () => 77 }), null, "Plain object with valueOf should not coerce");
});

/** 48. JS number 2^63-1 rounds to 2^63 and overflows Int64 */
test("48. JS number 2^63-1 rounds to 2^63 and overflows Int64", () => {
    assertEqual(toValidBigInt(9223372036854775807), null, "JS number 2^63-1 rounds to 2^63 and overflows Int64");
});

/** 49. JS number -2^63 is exact in IEEE 754 */
test("49. JS number -2^63 is exact in IEEE 754", () => {
    assertEqual(toValidBigInt(-9223372036854775808), -9223372036854775808n, "JS number -2^63 is exact in IEEE 754");
});

/** 50. Number.MIN_VALUE (5e-324) strict fails */
test("50. Number.MIN_VALUE (5e-324) strict fails", () => {
    assertEqual(toValidBigInt(Number.MIN_VALUE, { truncate: false }), null, "Number.MIN_VALUE (5e-324) strict fails");
});

/** 51. Number.MIN_VALUE truncates to 0n */
test("51. Number.MIN_VALUE truncates to 0n", () => {
    assertEqual(toValidBigInt(Number.MIN_VALUE, { truncate: true }), 0n, "Number.MIN_VALUE truncates to 0n");
});

/** 52. -Number.MIN_VALUE truncates to 0n */
test("52. -Number.MIN_VALUE truncates to 0n", () => {
    assertEqual(toValidBigInt(-Number.MIN_VALUE, { truncate: true }), 0n, "-Number.MIN_VALUE truncates to 0n");
});

/** 53. Number.MAX_VALUE overflows Int64 */
test("53. Number.MAX_VALUE overflows Int64", () => {
    assertEqual(toValidBigInt(Number.MAX_VALUE), null, "Number.MAX_VALUE overflows Int64");
});

/** 54. Boolean false -> 0n */
test("54. Boolean false -> 0n", () => {
    assertEqual(toValidBigInt(false), 0n, "Boolean false -> 0n");
});

/** 55. Boxed Symbol must not throw after unboxing */
test("55. Boxed Symbol must not throw after unboxing", () => {
    assertEqual(toValidBigInt(Object(Symbol("1"))), null, "Boxed Symbol must not throw after unboxing");
});

/** 56. Object.create(null) must not throw */
test("56. Object.create(null) must not throw", () => {
    assertEqual(toValidBigInt(Object.create(null)), null, "Object.create(null) must not throw");
});

/** 57. Fake boxed Number without internal slot */
test("57. Fake boxed Number without internal slot", () => {
    const fakeBoxedNum = Object.create(Number.prototype);
    assertEqual(toValidBigInt(fakeBoxedNum), null, "Fake boxed Number without internal slot");
});

/** 58. Hostile Proxy must not throw */
test("58. Hostile Proxy must not throw", () => {
    const hostileProxy = new Proxy({}, {
        get() { throw new Error("Proxy trap triggered"); },
        getPrototypeOf() { throw new Error("Proxy proto trap triggered"); }
    });
    assertEqual(toValidBigInt(hostileProxy), null, "Hostile Proxy must not throw");
});

/** 59. Tampered boxed Number still unboxes via internal slot */
test("59. Tampered boxed Number still unboxes via internal slot", () => {
    const tamperedBox = new Number(42);
    tamperedBox.valueOf = () => { throw new Error("tampered"); };
    assertEqual(toValidBigInt(tamperedBox), 42n, "Tampered boxed Number still unboxes via internal slot");
});

/** 60. Trailing dot before exponent: 1.e2 */
test("60. Trailing dot before exponent: 1.e2", () => {
    assertEqual(toValidBigInt("1.e2"), 100n, "Trailing dot before exponent: 1.e2");
});

/** 61. Trailing dot negative exp strict fails */
test("61. Trailing dot negative exp strict fails", () => {
    assertEqual(toValidBigInt("1.e-1", { truncate: false }), null, "Trailing dot negative exp strict fails");
});

/** 62. Trailing dot negative exp truncates */
test("62. Trailing dot negative exp truncates", () => {
    assertEqual(toValidBigInt("1.e-1", { truncate: true }), 0n, "Trailing dot negative exp truncates");
});

/** 63. Leading dot scientific notation: .5e1 */
test("63. Leading dot scientific notation: .5e1", () => {
    assertEqual(toValidBigInt(".5e1"), 5n, "Leading dot scientific notation: .5e1");
});

/** 64. Negative leading dot scientific notation: -.5e1 */
test("64. Negative leading dot scientific notation: -.5e1", () => {
    assertEqual(toValidBigInt("-.5e1"), -5n, "Negative leading dot scientific notation: -.5e1");
});

/** 65. Explicit + sign on both mantissa and exponent */
test("65. Explicit + sign on both mantissa and exponent", () => {
    assertEqual(toValidBigInt("+1.5e+02"), 150n, "Explicit + sign on both mantissa and exponent");
});

/** 66. Negative zero in scientific notation */
test("66. Negative zero in scientific notation", () => {
    assertEqual(toValidBigInt("-0.0e-5"), 0n, "Negative zero in scientific notation");
});

/** 67. Huge decimal places cancelling huge positive exponent */
test("67. Huge decimal places cancelling huge positive exponent", () => {
    const tinyMantissa = "0." + "0".repeat(5000) + "1e5001";
    assertEqual(toValidBigInt(tinyMantissa), 1n, "Huge decimal places cancelling huge positive exponent");
});

/** 68. Huge trailing zeros cancelling huge negative exponent */
test("68. Huge trailing zeros cancelling huge negative exponent", () => {
    const hugeMantissa = "1" + "0".repeat(5000) + "e-5000";
    assertEqual(toValidBigInt(hugeMantissa), 1n, "Huge trailing zeros cancelling huge negative exponent");
});

/** 69. 1e5000 overflows Int64 cleanly */
test("69. 1e5000 overflows Int64 cleanly", () => {
    assertEqual(toValidBigInt("1e5000"), null, "1e5000 overflows Int64 cleanly");
});

/** 70. Hex string must be rejected */
test("70. Hex string must be rejected", () => {
    assertEqual(toValidBigInt("0x10"), null, "Hex string must be rejected");
});

/** 71. Uppercase hex string must be rejected */
test("71. Uppercase hex string must be rejected", () => {
    assertEqual(toValidBigInt("0XFF"), null, "Uppercase hex string must be rejected");
});

/** 72. Binary string must be rejected */
test("72. Binary string must be rejected", () => {
    assertEqual(toValidBigInt("0b1010"), null, "Binary string must be rejected");
});

/** 73. Octal string must be rejected */
test("73. Octal string must be rejected", () => {
    assertEqual(toValidBigInt("0o77"), null, "Octal string must be rejected");
});

/** 74. BigInt literal suffix 'n' must be rejected */
test("74. BigInt literal suffix 'n' must be rejected", () => {
    assertEqual(toValidBigInt("123n"), null, "BigInt literal suffix 'n' must be rejected");
});

/** 75. Leading zeros parse as base-10 */
test("75. Leading zeros parse as base-10", () => {
    assertEqual(toValidBigInt("000000000000000000000042"), 42n, "Leading zeros parse as base-10");
});

/** 76. BOM and zero-width spaces stripped */
test("76. BOM and zero-width spaces stripped", () => {
    assertEqual(toValidBigInt("\uFEFF1\u200B000\u200C"), 1000n, "BOM and zero-width spaces stripped");
});

/** 77. Unicode minus sign U+2212 rejected */
test("77. Unicode minus sign U+2212 rejected", () => {
    assertEqual(toValidBigInt("\u221242"), null, "Unicode minus sign U+2212 rejected");
});

/** 78. Fullwidth digits rejected */
test("78. Fullwidth digits rejected", () => {
    assertEqual(toValidBigInt("１２３"), null, "Fullwidth digits rejected");
});

/** 79. Null byte injection rejected */
test("79. Null byte injection rejected", () => {
    assertEqual(toValidBigInt("123\0"), null, "Null byte injection rejected");
});

/** 80. Prototype key __proto__ rejected */
test("80. Prototype key __proto__ rejected", () => {
    assertEqual(toValidBigInt(1n, { range: "__proto__" as any }), null, "Prototype key __proto__ rejected");
});

/** 81. Prototype key constructor rejected */
test("81. Prototype key constructor rejected", () => {
    assertEqual(toValidBigInt(1n, { range: "constructor" as any }), null, "Prototype key constructor rejected");
});

/** 82. Prototype key toString rejected */
test("82. Prototype key toString rejected", () => {
    assertEqual(toValidBigInt(1n, { range: "toString" as any }), null, "Prototype key toString rejected");
});

/** 83. Inverted custom range (min > max) always returns null */
test("83. Inverted custom range (min > max) always returns null", () => {
    assertEqual(toValidBigInt(5n, { range: { min: 10n, max: 0n } }), null, "Inverted custom range (min > max) always returns null");
});

/** 84. Single-point custom range accepts exact match */
test("84. Single-point custom range accepts exact match", () => {
    assertEqual(toValidBigInt(42n, { range: { min: 42n, max: 42n } }), 42n, "Single-point custom range accepts exact match");
});

/** 85. Single-point custom range rejects min - 1 */
test("85. Single-point custom range rejects min - 1", () => {
    assertEqual(toValidBigInt(41n, { range: { min: 42n, max: 42n } }), null, "Single-point custom range rejects min - 1");
});

/** 86. Single-point custom range rejects max + 1 */
test("86. Single-point custom range rejects max + 1", () => {
    assertEqual(toValidBigInt(43n, { range: { min: 42n, max: 42n } }), null, "Single-point custom range rejects max + 1");
});

/** 87. Max Int64 + fractional overhang truncates into valid Int64 */
test("87. Max Int64 + fractional overhang truncates into valid Int64", () => {
    assertEqual(toValidBigInt("9223372036854775807.999999999999999999999", { truncate: true }), 9223372036854775807n, "Max Int64 + fractional overhang truncates into valid Int64");
});

/** 88. Min Int64 - fractional overhang truncates toward zero into valid Int64 */
test("88. Min Int64 - fractional overhang truncates toward zero into valid Int64", () => {
    assertEqual(toValidBigInt("-9223372036854775808.999999999999999999999", { truncate: true }), -9223372036854775808n, "Min Int64 - fractional overhang truncates toward zero into valid Int64");
});

/** 89. Min Int64 with tiny non-zero fraction fails strict */
test("89. Min Int64 with tiny non-zero fraction fails strict", () => {
    assertEqual(toValidBigInt("-9223372036854775808.000000000000000000001", { truncate: false }), null, "Min Int64 with tiny non-zero fraction fails strict");
});

/** 90. Min Int64 sci-notation overhang truncates toward zero */
test("90. Min Int64 sci-notation overhang truncates toward zero", () => {
    assertEqual(toValidBigInt("-9.22337203685477580899e18", { truncate: true }), -9223372036854775808n, "Min Int64 sci-notation overhang truncates toward zero");
});

/** 91. Empty array must not coerce to 0n */
test("91. Empty array must not coerce to 0n", () => {
    assertEqual(toValidBigInt([]), null, "Empty array must not coerce to 0n");
});

/** 92. Single-element numeric array must not coerce to 42n */
test("92. Single-element numeric array must not coerce to 42n", () => {
    assertEqual(toValidBigInt([42]), null, "Single-element numeric array must not coerce to 42n");
});

/** 93. Nested single-element array must not coerce */
test("93. Nested single-element array must not coerce", () => {
    assertEqual(toValidBigInt([[42]]), null, "Nested single-element array must not coerce");
});

/** 94. Array with empty string must not coerce to 0n */
test("94. Array with empty string must not coerce to 0n", () => {
    assertEqual(toValidBigInt([""]), null, "Array with empty string must not coerce to 0n");
});

/** 95. Date instance coerces to epoch timestamp */
test("95. Date instance coerces to epoch timestamp", () => {
    assertEqual(toValidBigInt(new Date(1000)), 1000n, "Date instance coerces to epoch timestamp");
});

/** 96. TypedArray must not coerce */
test("96. TypedArray must not coerce", () => {
    assertEqual(toValidBigInt(new Uint8Array([1])), null, "TypedArray must not coerce");
});

/** 97. Function must not coerce */
test("97. Function must not coerce", () => {
    assertEqual(toValidBigInt(() => 42), null, "Function must not coerce");
});

/** 98. RegExp must not coerce */
test("98. RegExp must not coerce", () => {
    assertEqual(toValidBigInt(/42/), null, "RegExp must not coerce");
});

/** 99. Accounting parens + minus sign rejected */
test("99. Accounting parens + minus sign rejected", () => {
    assertEqual(toValidBigInt("(-5)"), null, "Accounting parens + minus sign rejected");
});

/** 100. Accounting parens + plus sign rejected */
test("100. Accounting parens + plus sign rejected", () => {
    assertEqual(toValidBigInt("(+5)"), null, "Accounting parens + plus sign rejected");
});

/** 101. Minus outside accounting parens rejected */
test("101. Minus outside accounting parens rejected", () => {
    assertEqual(toValidBigInt("-(5)"), null, "Minus outside accounting parens rejected");
});

/** 102. Double accounting parens rejected */
test("102. Double accounting parens rejected", () => {
    assertEqual(toValidBigInt("((5))"), null, "Double accounting parens rejected");
});

/** 103. Empty accounting parens rejected */
test("103. Empty accounting parens rejected", () => {
    assertEqual(toValidBigInt("()"), null, "Empty accounting parens rejected");
});

/** 104. Accounting parens + scientific notation */
test("104. Accounting parens + scientific notation", () => {
    assertEqual(toValidBigInt("(1.5e2)"), -150n, "Accounting parens + scientific notation");
});

/** 105. Interleaved mixed separators rejected */
test("105. Interleaved mixed separators rejected", () => {
    assertEqual(toValidBigInt("1,234.567,89"), null, "Interleaved mixed separators rejected");
});

/** 106. Multiple dots as European thousands */
test("106. Multiple dots as European thousands", () => {
    assertEqual(toValidBigInt("1.234.567"), 1234567n, "Multiple dots as European thousands");
});

/** 107. Multiple commas as US thousands */
test("107. Multiple commas as US thousands", () => {
    assertEqual(toValidBigInt("1,234,567"), 1234567n, "Multiple commas as US thousands");
});

/** 108. European decimal 1,23 strict fails */
test("108. European decimal 1,23 strict fails", () => {
    assertEqual(toValidBigInt("1,23", { truncate: false }), null, "European decimal 1,23 strict fails");
});

/** 109. European decimal 1,23 truncates */
test("109. European decimal 1,23 truncates", () => {
    assertEqual(toValidBigInt("1,23", { truncate: true }), 1n, "European decimal 1,23 truncates");
});

/** 110. Space-separated thousands */
test("110. Space-separated thousands", () => {
    assertEqual(toValidBigInt("1 000 000"), 1000000n, "Space-separated thousands");
});

/** 111. Double minus rejected */
test("111. Double minus rejected", () => {
    assertEqual(toValidBigInt("--42"), null, "Double minus rejected");
});

/** 112. Mixed +- sign rejected */
test("112. Mixed +- sign rejected", () => {
    assertEqual(toValidBigInt("+-42"), null, "Mixed +- sign rejected");
});

/** 113. Negative zero exponent */
test("113. Negative zero exponent", () => {
    assertEqual(toValidBigInt("1e-0"), 1n, "Negative zero exponent");
});

/** 114. Positive zero exponent */
test("114. Positive zero exponent", () => {
    assertEqual(toValidBigInt("1e+0"), 1n, "Positive zero exponent");
});

/** 115. Leading zeros in exponent */
test("115. Leading zeros in exponent", () => {
    assertEqual(toValidBigInt("1e+0000000000000000002"), 100n, "Leading zeros in exponent");
});

/** 116. Exponent overflowing to Infinity in parseInt */
test("116. Exponent overflowing to Infinity in parseInt", () => {
    assertEqual(toValidBigInt("1e" + "9".repeat(400)), null, "Exponent overflowing to Infinity in parseInt");
});

/** 117. Negative exponent overflowing to -Infinity */
test("117. Negative exponent overflowing to -Infinity", () => {
    assertEqual(toValidBigInt("1e-" + "9".repeat(400), { truncate: true }), null, "Negative exponent overflowing to -Infinity");
});

/** 118. Dangling exponent indicator rejected */
test("118. Dangling exponent indicator rejected", () => {
    assertEqual(toValidBigInt("1e"), null, "Dangling exponent indicator rejected");
});

/** 119. Missing mantissa rejected */
test("119. Missing mantissa rejected", () => {
    assertEqual(toValidBigInt("e10"), null, "Missing mantissa rejected");
});

/** 120. Double exponent rejected */
test("120. Double exponent rejected", () => {
    assertEqual(toValidBigInt("1e2e3"), null, "Double exponent rejected");
});

if (vm) {
    /** 121. Cross-realm boxed Number */
    {
        assertEqual(toValidBigInt(vm.runInNewContext("new Number(42)")), 42n, "Cross-realm boxed Number");
    }

    /** 122. Cross-realm boxed String */
    {
        assertEqual(toValidBigInt(vm.runInNewContext("new String('9223372036854775807')")), 9223372036854775807n, "Cross-realm boxed String");
    }

    /** 123. Cross-realm boxed BigInt */
    {
        assertEqual(toValidBigInt(vm.runInNewContext("Object(123n)")), 123n, "Cross-realm boxed BigInt");
    }

    /** 124. Cross-realm boxed Symbol */
    {
        assertEqual(toValidBigInt(vm.runInNewContext("Object(Symbol('x'))")), null, "Cross-realm boxed Symbol");
    }
}

/** 125. Number bounds in bigint range rejected */
test("125. Number bounds in bigint range rejected", () => {
    assertEqual(toValidBigInt(5n, { range: { min: 0 as any, max: 10 as any } }), null, "Number bounds in bigint range rejected");
});

/** 126. Infinity bounds in bigint range rejected */
test("126. Infinity bounds in bigint range rejected", () => {
    assertEqual(toValidBigInt(5n, { range: { min: -Infinity as any, max: Infinity as any } }), null, "Infinity bounds in bigint range rejected");
});

/** 127. Arbitrary-precision 10^50 accepted with custom BigInt range */
test("127. Arbitrary-precision 10^50 accepted with custom BigInt range", () => {
    const huge = 10n ** 50n;
    assertEqual(toValidBigInt("1e50", { range: { min: 0n, max: huge } }), huge, "Arbitrary-precision 10^50 accepted with custom BigInt range");
});

/** 128. Arbitrary-precision 10^50 + 1 rejected by custom BigInt range */
test("128. Arbitrary-precision 10^50 + 1 rejected by custom BigInt range", () => {
    const huge = 10n ** 50n;
    assertEqual(toValidBigInt("100000000000000000000000000000000000000000000000001", { range: { min: 0n, max: huge } }), null, "Arbitrary-precision 10^50 + 1 rejected by custom BigInt range");
});
