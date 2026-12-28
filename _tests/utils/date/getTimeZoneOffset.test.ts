import { getTimeZoneOffset } from "../../../src/utils/date";
import { ComputeError } from "../../../src/exceptions";
import { assert, assertEqual, test } from "../../testHelper";

console.log("Running utils/date/getTimeZoneOffset.test.ts...");

const janDate = new Date("2026-01-15T12:00:00.000Z");
const julDate = new Date("2026-07-15T12:00:00.000Z");

/** 1. Total offset for New York: -300 min (EST) / -240 min (EDT) */
test("1. Total offset for New York: -300 min (EST) / -240 min (EDT)", () => {
    assertEqual(getTimeZoneOffset(janDate, "America/New_York", { format: "minutes" }), -300, "Jan NY total minutes");
    assertEqual(getTimeZoneOffset(julDate, "America/New_York", { format: "minutes" }), -240, "Jul NY total minutes");
});

/** 2. DST offset: 0 in winter, 60 in summer */
test("2. DST offset: 0 in winter, 60 in summer", () => {
    assertEqual(getTimeZoneOffset(janDate, "America/New_York", { type: "daylightSavingTime", format: "minutes" }), 0, "Jan NY DST");
    assertEqual(getTimeZoneOffset(julDate, "America/New_York", { type: "daylightSavingTime", format: "minutes" }), 60, "Jul NY DST");
});

/** 3. Base (standard) offset: -300 for both */
test("3. Base (standard) offset: -300 for both", () => {
    assertEqual(getTimeZoneOffset(janDate, "America/New_York", { type: "base", format: "minutes" }), -300, "Jan NY base");
    assertEqual(getTimeZoneOffset(julDate, "America/New_York", { type: "base", format: "minutes" }), -300, "Jul NY base");
});

/** 4. UTC should always be 0 */
test("4. UTC should always be 0", () => {
    assertEqual(getTimeZoneOffset(janDate, "UTC", { format: "minutes" }), 0, "UTC should be 0");
});

/** 5. ISO format output */
test("5. ISO format output", () => {
    assertEqual(getTimeZoneOffset(janDate, "America/New_York", { format: "iso" }), "-05:00", "iso format");
});

/** 6. Basic format output */
test("6. Basic format output", () => {
    assertEqual(getTimeZoneOffset(janDate, "America/New_York", { format: "basic" }), "-0500", "basic format");
});

/** 7. Invalid timeZone fallback to UTC */
test("7. Invalid timeZone fallback to UTC", () => {
    assertEqual(getTimeZoneOffset(janDate, "Invalid_Timezone/Bad_Name", { format: "minutes" }), 0, "invalid timezone fallback to UTC");
    assertEqual(getTimeZoneOffset(janDate, "Invalid_Timezone/Bad_Name", { format: "iso" }), "+00:00", "invalid timezone iso format");
});

/** 8. format: "hours" */
test("8. format: \"hours\"", () => {
    assertEqual(getTimeZoneOffset(janDate, "America/New_York", { format: "hours" }), -5, "Jan NY format: 'hours'");
    assertEqual(getTimeZoneOffset(julDate, "America/New_York", { format: "hours" }), -4, "Jul NY format: 'hours'");
});

/** 9. format: "milliseconds" (default format) */
test("9. format: \"milliseconds\" (default format)", () => {
    assertEqual(getTimeZoneOffset(janDate, "America/New_York"), -300 * 60 * 1000, "default format is milliseconds");
    assertEqual(getTimeZoneOffset(janDate, "America/New_York", { format: "milliseconds" }), -300 * 60 * 1000, "explicit milliseconds format");
});

/** 10. Positive offset timezone: Tokyo (+09:00, no DST) */
test("10. Positive offset timezone: Tokyo (+09:00, no DST)", () => {
    assertEqual(getTimeZoneOffset(janDate, "Asia/Tokyo", { format: "minutes" }), 540, "Tokyo total minutes");
    assertEqual(getTimeZoneOffset(janDate, "Asia/Tokyo", { format: "iso" }), "+09:00", "Tokyo iso format");
    assertEqual(getTimeZoneOffset(janDate, "Asia/Tokyo", { format: "basic" }), "+0900", "Tokyo basic format");
    assertEqual(getTimeZoneOffset(janDate, "Asia/Tokyo", { type: "daylightSavingTime", format: "minutes" }), 0, "Tokyo DST is 0");
});

/** 11. Half-hour offset timezone: Kolkata (+05:30) */
test("11. Half-hour offset timezone: Kolkata (+05:30)", () => {
    assertEqual(getTimeZoneOffset(janDate, "Asia/Kolkata", { format: "minutes" }), 330, "Kolkata total minutes");
    assertEqual(getTimeZoneOffset(janDate, "Asia/Kolkata", { format: "iso" }), "+05:30", "Kolkata iso format");
    assertEqual(getTimeZoneOffset(janDate, "Asia/Kolkata", { format: "basic" }), "+0530", "Kolkata basic format");
});

/** 12. 45-minute offset timezone: Kathmandu (+05:45) */
test("12. 45-minute offset timezone: Kathmandu (+05:45)", () => {
    assertEqual(getTimeZoneOffset(janDate, "Asia/Kathmandu", { format: "minutes" }), 345, "Kathmandu total minutes");
    assertEqual(getTimeZoneOffset(janDate, "Asia/Kathmandu", { format: "iso" }), "+05:45", "Kathmandu iso format");
});

/** 13. Southern hemisphere DST (Sydney: +11:00 in Jan DST, +10:00 in Jul base) */
test("13. Southern hemisphere DST (Sydney: +11:00 in Jan DST, +10:00 in Jul base)", () => {
    assertEqual(getTimeZoneOffset(janDate, "Australia/Sydney", { format: "minutes" }), 660, "Sydney Jan total minutes (DST)");
    assertEqual(getTimeZoneOffset(julDate, "Australia/Sydney", { format: "minutes" }), 600, "Sydney Jul total minutes (Standard)");
    assertEqual(getTimeZoneOffset(janDate, "Australia/Sydney", { type: "daylightSavingTime", format: "minutes" }), 60, "Sydney Jan DST minutes");
    assertEqual(getTimeZoneOffset(julDate, "Australia/Sydney", { type: "daylightSavingTime", format: "minutes" }), 0, "Sydney Jul DST minutes");
});

/** 14. UTC with empty or undefined options */
test("14. UTC with empty or undefined options", () => {
    assertEqual(getTimeZoneOffset(janDate, "UTC"), 0, "UTC default format returns 0");
    assertEqual(getTimeZoneOffset(janDate, "UTC", { format: "iso" }), "+00:00", "UTC iso format");
    assertEqual(getTimeZoneOffset(janDate, "UTC", { format: "basic" }), "+0000", "UTC basic format");
});

/** 15. 'local' timezone keyword resolves to system timezone */
test("15. 'local' timezone keyword resolves to system timezone", () => {
    const localResult = getTimeZoneOffset(janDate, "local", { format: "minutes" });
    assert(typeof localResult === "number", "'local' resolves to numeric offset");
});

/** 16. Negative zero / boundary signs in iso format */
test("16. Negative zero / boundary signs in iso format", () => {
    const utcIso = getTimeZoneOffset(janDate, "UTC", { format: "iso" }) as string;
    assertEqual(utcIso.startsWith("+"), true, "UTC iso prefix is '+' not '-'");
});
