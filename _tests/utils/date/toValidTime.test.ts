import { toValidTime } from "../../../src/utils/date";
import { ComputeError } from "../../../src/exceptions";
import { assertEqual, test } from "../../testHelper";

console.log("Running utils/date/toValidTime.test.ts...");

/** 1. Invalid and non-time inputs */
test("1. Invalid and non-time inputs", () => {
    assertEqual(toValidTime(null), null, "toValidTime(null) should be null");
    assertEqual(toValidTime(undefined), null, "toValidTime(undefined) should be null");
    assertEqual(toValidTime(NaN), null, "toValidTime(NaN) should be null");
    assertEqual(toValidTime(Infinity), null, "toValidTime(Infinity) should be null");
    assertEqual(toValidTime(true), null, "toValidTime(true) should be null");
    assertEqual(toValidTime(false), null, "toValidTime(false) should be null");
    assertEqual(toValidTime({}), null, "toValidTime({}) should be null");
    assertEqual(toValidTime([]), null, "toValidTime([]) should be null");
    assertEqual(toValidTime(""), null, "toValidTime('') should be null");
    assertEqual(toValidTime("   "), null, "toValidTime('   ') should be null");
    assertEqual(toValidTime("not-a-date-or-time"), null, "toValidTime('not-a-date-or-time') should be null");
    assertEqual(toValidTime("25:00:00"), null, "toValidTime('25:00:00') should be null");
    assertEqual(toValidTime("12:65:00"), null, "toValidTime('12:65:00') should be null");
});

/** 2. Standard time strings */
test("2. Standard time strings", () => {
    assertEqual(toValidTime("14:30"), "14:30:00.000", "toValidTime '14:30' failed");
    assertEqual(toValidTime("14:30:15"), "14:30:15.000", "toValidTime standard failed");
    assertEqual(toValidTime("14:30:15.123"), "14:30:15.123", "toValidTime standard with ms failed");
    assertEqual(toValidTime("14:30:15.123456"), "14:30:15.123", "toValidTime standard with microseconds failed");
});

/** 3. Timezone offsets */
test("3. Timezone offsets", () => {
    assertEqual(toValidTime("14:30:15+02:00"), "12:30:15.000", "toValidTime zone offset failed");
    assertEqual(toValidTime("14:30:15-05:00"), "19:30:15.000", "toValidTime negative zone offset failed");
    assertEqual(toValidTime("14:30:15Z"), "14:30:15.000", "toValidTime Z zone offset failed");
});

/** 4. ISO date string input */
test("4. ISO date string input", () => {
    assertEqual(toValidTime("2026-05-20T10:15:30.500Z"), "10:15:30.500", "toValidTime ISO date string failed");
});

/** 5. Date object input */
test("5. Date object input", () => {
    assertEqual(toValidTime(new Date("2026-05-20T08:00:00.123Z")), "08:00:00.123", "toValidTime Date object failed");
});

/** 6. Numeric timestamp input */
test("6. Numeric timestamp input", () => {
    assertEqual(toValidTime(1700000000000), "22:13:20.000", "toValidTime timestamp failed");
});
