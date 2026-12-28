import { toValidDate } from "../../../src/utils/date";
import { ComputeError } from "../../../src/exceptions";
import { assertEqual, test } from "../../testHelper";

console.log("Running utils/date/toValidDate.test.ts...");

/** 1. Exhaustive toValidDate edge cases */
test("1. Exhaustive toValidDate edge cases", () => {
    assertEqual(toValidDate(null), null, "toValidDate(null) should be null");
    assertEqual(toValidDate(undefined), null, "toValidDate(undefined) should be null");
    assertEqual(toValidDate(NaN), null, "toValidDate(NaN) should be null");
    assertEqual(toValidDate(Infinity), null, "toValidDate(Infinity) should be null");
    assertEqual(toValidDate(-Infinity), null, "toValidDate(-Infinity) should be null");
    assertEqual(toValidDate(true), null, "toValidDate(true) should be null");
    assertEqual(toValidDate(false), null, "toValidDate(false) should be null");
    assertEqual(toValidDate(Symbol("date") as any), null, "toValidDate(Symbol) should be null");
    assertEqual(toValidDate({}), null, "toValidDate({}) should be null");
    assertEqual(toValidDate([]), null, "toValidDate([]) should be null");
    assertEqual(toValidDate((() => { }) as any), null, "toValidDate(function) should be null");
    assertEqual(toValidDate(""), null, "toValidDate('') should be null");
    assertEqual(toValidDate("   "), null, "toValidDate('   ') should be null");
    assertEqual(toValidDate("invalid-date-string"), null, "toValidDate('invalid-date-string') should be null");
    assertEqual(toValidDate(new Date(NaN)), null, "toValidDate(InvalidDate) should be null");
});

/** 2. Boxed objects */
test("2. Boxed objects", () => {
    assertEqual(toValidDate(Object(1700000000000))?.getTime(), 1700000000000, "toValidDate boxed number failed");
    assertEqual(toValidDate(Object("2026-01-01T00:00:00Z"))?.getTime(), new Date("2026-01-01T00:00:00Z").getTime(), "toValidDate boxed string failed");
});

/** 3. Numeric & bigint multi-scale epoch auto-detection (positive and negative) */
test("3. Numeric & bigint multi-scale epoch auto-detection (positive and negative)", () => {
    const baseSec = 1716200000;
    const baseMs = 1716200000000;
    const baseUs = 1716200000000000n;
    const baseNs = 1716200000000000000n;
    assertEqual(toValidDate(baseSec)?.getTime(), baseMs, "toValidDate numeric seconds failed");
    assertEqual(toValidDate(baseMs)?.getTime(), baseMs, "toValidDate numeric milliseconds failed");
    assertEqual(toValidDate(baseUs)?.getTime(), baseMs, "toValidDate bigint microseconds failed");
    assertEqual(toValidDate(baseNs)?.getTime(), baseMs, "toValidDate bigint nanoseconds failed");
    assertEqual(toValidDate(-baseSec)?.getTime(), -baseMs, "toValidDate negative numeric seconds failed");
    assertEqual(toValidDate(-baseUs)?.getTime(), -baseMs, "toValidDate negative bigint microseconds failed");
    assertEqual(toValidDate(-baseNs)?.getTime(), -baseMs, "toValidDate negative bigint nanoseconds failed");
});

/** 4. BigInt negative epoch normalization */
test("4. BigInt negative epoch normalization", () => {
    const negBigIntDate = toValidDate(-1000n);
    assertEqual(negBigIntDate?.getTime(), -1000000, "Negative bigint epoch sec failed");
});

/** 5. toValidDate dateOnly: true option */
test("5. toValidDate dateOnly: true option", () => {
    const fullDateSample = new Date("2026-05-20T14:30:45.999Z");
    const strippedDate = toValidDate(fullDateSample, { dateOnly: true });
    assertEqual(strippedDate?.toISOString(), "2026-05-20T00:00:00.000Z", "toValidDate dateOnly Date failed");

    const strippedStr = toValidDate("2026-05-20T14:30:45.999Z", { dateOnly: true });
    assertEqual(strippedStr?.toISOString(), "2026-05-20T00:00:00.000Z", "toValidDate dateOnly string failed");

    const strippedNum = toValidDate(fullDateSample.getTime(), { dateOnly: true });
    assertEqual(strippedNum?.toISOString(), "2026-05-20T00:00:00.000Z", "toValidDate dateOnly number failed");
});
