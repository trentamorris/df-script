import { strftime } from "../../../src/utils/date";
import { ComputeError } from "../../../src/exceptions";
import { assertEqual, test } from "../../testHelper";

console.log("Running utils/date/strftime.test.ts...");

const dStrftime = new Date("2026-05-25T10:37:16.123Z");
const refDate = new Date("2026-05-20T15:07:09.045Z");

/** 1. Inline time formatting & basic replacement */
test("1. Inline time formatting & basic replacement", () => {
    assertEqual(strftime(dStrftime, { format: "%Y-%m-%d %H:%M:%S.%ms %Z %z" }), "2026-05-25 10:37:16.123 UTC +0000", "strftime format correctness");
});

/** 2. Year 0-99 */
test("2. Year 0-99", () => {
    const dYear50 = new Date(0);
    dYear50.setUTCFullYear(50, 4, 25);
    dYear50.setUTCHours(10, 37, 16, 123);
    assertEqual(strftime(dYear50, { format: "%Y-%m-%d %H:%M:%S.%ms" }), "0050-05-25 10:37:16.123", "strftime year 50");
});

/** 3. Invalid timezone fallback */
test("3. Invalid timezone fallback", () => {
    assertEqual(strftime(dStrftime, { format: "%Y-%m-%d %H:%M:%S.%ms %Z %z", timeZone: "Invalid/TimeZone_Name" }), "2026-05-25 10:37:16.123 UTC +0000", "fallback to UTC");
});

/** 4. All directives */
test("4. All directives", () => {
    const allDirectivesFormatted = strftime(refDate, {
        format: "%Y|%y|%m|%d|%e|%H|%I|%p|%M|%S|%ms|%f|%u|%w|%V|%G|%j|%%"
    });
    assertEqual(allDirectivesFormatted, "2026|26|05|20|20|15|03|PM|07|09|045|045000|3|3|21|2026|140|%", "all directives");
});

/** 5. Shorthands */
test("5. Shorthands", () => {
    assertEqual(strftime(refDate, { format: "%F %T %R %D" }), "2026-05-20 15:07:09 15:07 05/20/26", "shorthands");
});

/** 6. ISO week & year edge cases */
test("6. ISO week & year edge cases", () => {
    const dDec30 = new Date("2024-12-30T00:00:00.000Z");
    assertEqual(strftime(dDec30, { format: "%G-W%V" }), "2025-W01", "2024-12-30 ISO week 1 of 2025");
    const dJan1 = new Date("2027-01-01T00:00:00.000Z");
    assertEqual(strftime(dJan1, { format: "%G-W%V" }), "2026-W53", "2027-01-01 ISO week 53 of 2026");
});

/** 7. Timezone specific formatting */
test("7. Timezone specific formatting", () => {
    const nyFormatted = strftime(refDate, { format: "%Y-%m-%d %H:%M:%S %Z %z", timeZone: "America/New_York" });
    assertEqual(nyFormatted, "2026-05-20 11:07:09 EDT -0400", "NY timezone format");
});

/** 8. Invalid date object returns "" */
test("8. Invalid date object returns \"\"", () => {
    assertEqual(strftime(new Date(NaN), { format: "%Y-%m-%d" }), "", "invalid date returns empty string");
    assertEqual(strftime("2026-01-01" as any, { format: "%Y-%m-%d" }), "", "non-date input returns empty string");
});

/** 9. Non-string format returns "" */
test("9. Non-string format returns \"\"", () => {
    assertEqual(strftime(refDate, { format: null as any }), "", "null format returns empty string");
    assertEqual(strftime(refDate, { format: undefined as any }), "", "undefined format returns empty string");
});

/** 10. Empty format string */
test("10. Empty format string", () => {
    assertEqual(strftime(refDate, { format: "" }), "", "empty format string returns empty string");
});

/** 11. Format with escaped percent signs only */
test("11. Format with escaped percent signs only", () => {
    assertEqual(strftime(refDate, { format: "%%%%" }), "%%", "multiple escaped percent signs");
});

/** 12. Literal text without directives */
test("12. Literal text without directives", () => {
    assertEqual(strftime(refDate, { format: "Hello World!" }), "Hello World!", "literal string without directives");
});

/** 13. Directive 'e' (space-padded day) single digit vs double digit */
test("13. Directive 'e' (space-padded day) single digit vs double digit", () => {
    const singleDigitDay = new Date("2026-05-07T09:04:05.000Z");
    assertEqual(strftime(singleDigitDay, { format: "%e" }), " 7", "single digit day with %e has leading space");
    assertEqual(strftime(refDate, { format: "%e" }), "20", "double digit day with %e has no leading space");
});

/** 14. Directive 'I' (12-hour format) edge cases: midnight (00 -> 12), noon (12 -> 12) */
test("14. Directive 'I' (12-hour format) edge cases: midnight (00 -> 12), noon (12 -> 12)", () => {
    const midnightDate = new Date("2026-05-20T00:00:00.000Z");
    const noonDate = new Date("2026-05-20T12:00:00.000Z");
    assertEqual(strftime(midnightDate, { format: "%I %p" }), "12 AM", "midnight is 12 AM in 12-hour format");
    assertEqual(strftime(noonDate, { format: "%I %p" }), "12 PM", "noon is 12 PM in 12-hour format");
});

/** 15. Directive 'u' (1-7, Mon=1, Sun=7) vs 'w' (0-6, Sun=0) */
test("15. Directive 'u' (1-7, Mon=1, Sun=7) vs 'w' (0-6, Sun=0)", () => {
    const sundayDate = new Date("2026-05-24T12:00:00.000Z"); // Sunday
    assertEqual(strftime(sundayDate, { format: "%u|%w" }), "7|0", "Sunday: %u=7, %w=0");
    const mondayDate = new Date("2026-05-18T12:00:00.000Z"); // Monday
    assertEqual(strftime(mondayDate, { format: "%u|%w" }), "1|1", "Monday: %u=1, %w=1");
});

/** 16. Negative year formatting (BCE) */
test("16. Negative year formatting (BCE)", () => {
    const bceDate = new Date(0);
    bceDate.setUTCFullYear(-45, 2, 15);
    assertEqual(strftime(bceDate, { format: "%Y" }), "-0045", "negative year format");
});

/** 17. Locale-specific month name */
test("17. Locale-specific month name", () => {
    assertEqual(strftime(refDate, { format: "%B", locale: "fr-FR" }).toLowerCase().startsWith("mai"), true, "French month name for May");
});

/** 18. Timezone offset formatting across positive, fractional, and UTC offsets (%z) */
test("18. Timezone offset formatting across positive, fractional, and UTC offsets (%z)", () => {
    const dTokyo = strftime(refDate, { format: "%z", timeZone: "Asia/Tokyo" });
    assertEqual(dTokyo, "+0900", "Tokyo %z format is +0900");

    const dKolkata = strftime(refDate, { format: "%z", timeZone: "Asia/Kolkata" });
    assertEqual(dKolkata, "+0530", "Kolkata %z format is +0530");

    const dKathmandu = strftime(refDate, { format: "%z", timeZone: "Asia/Kathmandu" });
    assertEqual(dKathmandu, "+0545", "Kathmandu %z format is +0545");

    const dUTC = strftime(refDate, { format: "%z", timeZone: "UTC" });
    assertEqual(dUTC, "+0000", "UTC %z format is +0000");
});

/** 19. Combined full ISO with fractional second (%f) and offset (%z) */
test("19. Combined full ISO with fractional second (%f) and offset (%z)", () => {
    const fullIsoStr = strftime(refDate, { format: "%Y-%m-%dT%H:%M:%S.%f%z" });
    assertEqual(fullIsoStr, "2026-05-20T15:07:09.045000+0000", "full ISO format with 6-digit microsecond and basic offset");
});
