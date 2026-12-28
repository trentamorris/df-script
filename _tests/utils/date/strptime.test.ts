import { strptime } from "../../../src/utils/date";
import { ComputeError } from "../../../src/exceptions";
import { assert, assertEqual, test } from "../../testHelper";

console.log("Running utils/date/strptime.test.ts...");

/** 1. Parsing year 0-99 */
test("1. Parsing year 0-99", () => {
    const parsedYear50 = strptime("0050-05-25 10:37:16.123", { format: "%Y-%m-%d %H:%M:%S.%ms" });
    assert(parsedYear50 !== null && parsedYear50.getUTCFullYear() === 50 && parsedYear50.getUTCMonth() === 4 && parsedYear50.getUTCDate() === 25, "parsed year 50");
});

/** 2. Invalid timezone fallback */
test("2. Invalid timezone fallback", () => {
    const dInvalidTz = new Date("2026-05-25T10:37:16.123Z");
    const parsedInvalidTz = strptime("2026-05-25 10:37:16.123", { format: "%Y-%m-%d %H:%M:%S.%ms", strict: true, defaultTimeZone: "Invalid/TimeZone_Name" });
    assertEqual(parsedInvalidTz?.getTime(), dInvalidTz.getTime(), "invalid timezone fallback to UTC");
});

/** 3. Standard format parsing */
test("3. Standard format parsing", () => {
    const parsedStd = strptime("2026-05-20 15:07:09", { format: "%Y-%m-%d %H:%M:%S" });
    assertEqual(parsedStd?.toISOString(), "2026-05-20T15:07:09.000Z", "standard format parsing");
});

/** 4. defaultTimeZone EST / EDT */
test("4. defaultTimeZone EST / EDT", () => {
    const parsedEST = strptime("2026-01-15 12:00:00", { format: "%Y-%m-%d %H:%M:%S", defaultTimeZone: "America/New_York" });
    assertEqual(parsedEST?.toISOString(), "2026-01-15T17:00:00.000Z", "EST defaultTimeZone");

    const parsedEDT = strptime("2026-07-15 12:00:00", { format: "%Y-%m-%d %H:%M:%S", defaultTimeZone: "America/New_York" });
    assertEqual(parsedEDT?.toISOString(), "2026-07-15T16:00:00.000Z", "EDT defaultTimeZone");
});

/** 5. Explicit offset in string overrides defaultTimeZone */
test("5. Explicit offset in string overrides defaultTimeZone", () => {
    const parsedExplicitOffset = strptime("2026-01-15 12:00:00 +0900", { format: "%Y-%m-%d %H:%M:%S %z", defaultTimeZone: "America/New_York" });
    assertEqual(parsedExplicitOffset?.toISOString(), "2026-01-15T03:00:00.000Z", "explicit offset overrides defaultTimeZone");
});

/** 6. defaultTimeZone: "UTC" */
test("6. defaultTimeZone: \"UTC\"", () => {
    const parsedUTC = strptime("2026-01-15 12:00:00", { format: "%Y-%m-%d %H:%M:%S", defaultTimeZone: "UTC" });
    assertEqual(parsedUTC?.toISOString(), "2026-01-15T12:00:00.000Z", "UTC defaultTimeZone");
});

/** 7. Invalid string syntax returns null */
test("7. Invalid string syntax returns null", () => {
    assertEqual(strptime("not-a-date", { format: "%Y-%m-%d" }), null, "invalid date string returns null");
    assertEqual(strptime("2026-02-31", { format: "%Y-%m-%d", strict: true }), null, "strict rejects invalid calendar date Feb 31");
});

/** 8. Non-string inputs or non-string format return null */
test("8. Non-string inputs or non-string format return null", () => {
    assertEqual(strptime(null as any, { format: "%Y-%m-%d" }), null, "null input string returns null");
    assertEqual(strptime(12345 as any, { format: "%Y-%m-%d" }), null, "number input returns null");
    assertEqual(strptime("2026-05-20", { format: null as any }), null, "null format returns null");
});

/** 9. 2-digit year pivot (%y): >=69 -> 1900s, <69 -> 2000s */
test("9. 2-digit year pivot (%y): >=69 -> 1900s, <69 -> 2000s", () => {
    const p69 = strptime("69-05-20", { format: "%y-%m-%d" });
    assertEqual(p69?.getUTCFullYear(), 1969, "%y: 69 maps to 1969");
    const p68 = strptime("68-05-20", { format: "%y-%m-%d" });
    assertEqual(p68?.getUTCFullYear(), 2068, "%y: 68 maps to 2068");
    const p00 = strptime("00-05-20", { format: "%y-%m-%d" });
    assertEqual(p00?.getUTCFullYear(), 2000, "%y: 00 maps to 2000");
});

/** 10. 12-hour clock with %I and %p: 12 AM is midnight (00), 12 PM is noon (12) */
test("10. 12-hour clock with %I and %p: 12 AM is midnight (00), 12 PM is noon (12)", () => {
    const pMidnight = strptime("2026-05-20 12:00:00 AM", { format: "%Y-%m-%d %I:%M:%S %p" });
    assertEqual(pMidnight?.getUTCHours(), 0, "12 AM is parsed as hour 0");
    const pNoon = strptime("2026-05-20 12:00:00 PM", { format: "%Y-%m-%d %I:%M:%S %p" });
    assertEqual(pNoon?.getUTCHours(), 12, "12 PM is parsed as hour 12");
    const p1PM = strptime("2026-05-20 01:30:00 PM", { format: "%Y-%m-%d %I:%M:%S %p" });
    assertEqual(p1PM?.getUTCHours(), 13, "01 PM is parsed as hour 13");
});

/** 11. Ordinal day parsing (%j) */
test("11. Ordinal day parsing (%j)", () => {
    const pOrd1 = strptime("2026 001", { format: "%Y %j" });
    assertEqual(pOrd1?.toISOString(), "2026-01-01T00:00:00.000Z", "%j day 1 of 2026");
    const pOrdLeap = strptime("2024 060", { format: "%Y %j" });
    assertEqual(pOrdLeap?.toISOString(), "2024-02-29T00:00:00.000Z", "%j day 60 in leap year 2024 is Feb 29");
    const pOrd365 = strptime("2026 365", { format: "%Y %j" });
    assertEqual(pOrd365?.toISOString(), "2026-12-31T00:00:00.000Z", "%j day 365 of 2026 is Dec 31");
});

/** 12. Milliseconds with %ms */
test("12. Milliseconds with %ms", () => {
    const pMs = strptime("2026-05-20 10:00:00.5", { format: "%Y-%m-%d %H:%M:%S.%ms" });
    assertEqual(pMs?.getUTCMilliseconds(), 500, ".5 with %ms normalizes to 500ms");
});

/** 13. Microseconds with %f */
test("13. Microseconds with %f", () => {
    const pMicro = strptime("2026-05-20 10:00:00.123456", { format: "%Y-%m-%d %H:%M:%S.%f" });
    assertEqual(pMicro?.getUTCMilliseconds(), 123, "microsecond string with %f normalizes to 123ms");
});

/** 14. Timezone offset with colon in %z */
test("14. Timezone offset with colon in %z", () => {
    const pZoneColon = strptime("2026-05-20 10:00:00 -04:00", { format: "%Y-%m-%d %H:%M:%S %z" });
    assertEqual(pZoneColon?.toISOString(), "2026-05-20T14:00:00.000Z", "-04:00 offset parsed accurately");
});

/** 15. Timezone offset without colon in %z */
test("15. Timezone offset without colon in %z", () => {
    const pZoneNoColon = strptime("2026-05-20 10:00:00 +0200", { format: "%Y-%m-%d %H:%M:%S %z" });
    assertEqual(pZoneNoColon?.toISOString(), "2026-05-20T08:00:00.000Z", "+0200 offset parsed accurately");
});

/** 16. Space-padded day (%e) */
test("16. Space-padded day (%e)", () => {
    const pSpaceDay = strptime("2026-05- 7", { format: "%Y-%m-%e" });
    assertEqual(pSpaceDay?.getUTCDate(), 7, "space padded %e parses single digit day");
});

/** 17. Literal percent sign %% in format */
test("17. Literal percent sign %% in format", () => {
    const pPercent = strptime("2026%05%20", { format: "%Y%%%m%%%d" });
    assertEqual(pPercent?.toISOString(), "2026-05-20T00:00:00.000Z", "escaped %% matches literal %");
});

/** 18. Strict rejection on calendar overflow (leap day in non-leap year, month > 12, day > 31) */
test("18. Strict rejection on calendar overflow (leap day in non-leap year, month > 12, day > 31)", () => {
    assertEqual(strptime("2023-02-29", { format: "%Y-%m-%d", strict: true }), null, "strict rejects Feb 29 in non-leap year");
    assertEqual(strptime("2026-13-01", { format: "%Y-%m-%d", strict: true }), null, "strict rejects month 13");
    assertEqual(strptime("2026-04-31", { format: "%Y-%m-%d", strict: true }), null, "strict rejects April 31");
});

/** 19. %z short offsets (+05, -08) */
test("19. %z short offsets (+05, -08)", () => {
    const pShortOffsetPlus = strptime("2026-05-20 12:00:00 +05", { format: "%Y-%m-%d %H:%M:%S %z" });
    assertEqual(pShortOffsetPlus?.toISOString(), "2026-05-20T07:00:00.000Z", "+05 short offset parses as 5 hours");

    const pShortOffsetMinus = strptime("2026-05-20 12:00:00 -08", { format: "%Y-%m-%d %H:%M:%S %z" });
    assertEqual(pShortOffsetMinus?.toISOString(), "2026-05-20T20:00:00.000Z", "-08 short offset parses as -8 hours");
});

/** 20. %z fractional offsets (+05:45, -03:30) */
test("20. %z fractional offsets (+05:45, -03:30)", () => {
    const pFractionalOffsetKathmandu = strptime("2026-05-20 12:00:00 +05:45", { format: "%Y-%m-%d %H:%M:%S %z" });
    assertEqual(pFractionalOffsetKathmandu?.toISOString(), "2026-05-20T06:15:00.000Z", "+05:45 Kathmandu fractional offset");

    const pFractionalOffsetNewfoundland = strptime("2026-05-20 12:00:00 -03:30", { format: "%Y-%m-%d %H:%M:%S %z" });
    assertEqual(pFractionalOffsetNewfoundland?.toISOString(), "2026-05-20T15:30:00.000Z", "-03:30 Newfoundland fractional offset");
});

/** 21. %z zero offsets (+00:00, -0000) */
test("21. %z zero offsets (+00:00, -0000)", () => {
    const pZeroOffsetIso = strptime("2026-05-20 12:00:00 +00:00", { format: "%Y-%m-%d %H:%M:%S %z" });
    assertEqual(pZeroOffsetIso?.toISOString(), "2026-05-20T12:00:00.000Z", "+00:00 zero offset");

    const pNegativeZeroOffset = strptime("2026-05-20 12:00:00 -0000", { format: "%Y-%m-%d %H:%M:%S %z" });
    assertEqual(pNegativeZeroOffset?.toISOString(), "2026-05-20T12:00:00.000Z", "-0000 zero offset");
});

/** 22. Combined full round-trip: %Y-%m-%dT%H:%M:%S.%ms%z */
test("22. Combined full round-trip: %Y-%m-%dT%H:%M:%S.%ms%z", () => {
    const pFullIso = strptime("2026-12-31T23:59:59.999-0500", { format: "%Y-%m-%dT%H:%M:%S.%ms%z" });
    assertEqual(pFullIso?.toISOString(), "2027-01-01T04:59:59.999Z", "full ISO format with ms and offset");
});

/** 23. Combined shorthands: %F %T */
test("23. Combined shorthands: %F %T", () => {
    const pShorthands = strptime("2026-05-20 15:30:45", { format: "%F %T" });
    assertEqual(pShorthands?.toISOString(), "2026-05-20T15:30:45.000Z", "%F %T shorthands parsing");
});

/** 24. Combined shorthands: %F %R */
test("24. Combined shorthands: %F %R", () => {
    const pShorthandR = strptime("2026-05-20 15:30", { format: "%F %R" });
    assertEqual(pShorthandR?.toISOString(), "2026-05-20T15:30:00.000Z", "%F %R shorthands parsing");
});

/** 25. Combined shorthand: %D */
test("25. Combined shorthand: %D", () => {
    const pShorthandD = strptime("05/20/26", { format: "%D" });
    assertEqual(pShorthandD?.toISOString(), "2026-05-20T00:00:00.000Z", "%D shorthand parsing");
});
