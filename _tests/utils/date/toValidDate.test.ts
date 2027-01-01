import { toValidDate } from "../../../src/utils/date";
import { ComputeError } from "../../../src/exceptions";
import { assertEqual, test } from "../../testHelper";


test("Exhaustive toValidDate edge cases", () => {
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

test("Boxed objects", () => {
    assertEqual(toValidDate(Object(1700000000000))?.getTime(), 1700000000000, "toValidDate boxed number failed");
    assertEqual(toValidDate(Object("2026-01-01T00:00:00Z"))?.getTime(), new Date("2026-01-01T00:00:00Z").getTime(), "toValidDate boxed string failed");
});

test("Numeric & bigint multi-scale epoch auto-detection (positive and negative)", () => {
    const baseSec = 1716200000;
    const baseMs = 1716200000000;
    assertEqual(toValidDate(baseSec)?.getTime(), baseSec, "toValidDate numeric value treated strictly as ms");
    assertEqual(toValidDate(baseMs)?.getTime(), baseMs, "toValidDate numeric milliseconds failed");
    assertEqual(toValidDate(-baseSec)?.getTime(), -baseSec, "toValidDate negative numeric value treated strictly as ms");
    assertEqual(toValidDate(-baseMs)?.getTime(), -baseMs, "toValidDate negative numeric milliseconds failed");
});

test("BigInt negative epoch treated strictly as ms", () => {
    const negBigIntDate = toValidDate(-1000n);
    assertEqual(negBigIntDate?.getTime(), -1000, "Negative bigint epoch ms failed");
});

test("toValidDate dateOnly: true option", () => {
    const fullDateSample = new Date("2026-05-20T14:30:45.999Z");
    const strippedDate = toValidDate(fullDateSample, { dateOnly: true });
    assertEqual(strippedDate?.toISOString(), "2026-05-20T00:00:00.000Z", "toValidDate dateOnly Date failed");

    const strippedStr = toValidDate("2026-05-20T14:30:45.999Z", { dateOnly: true });
    assertEqual(strippedStr?.toISOString(), "2026-05-20T00:00:00.000Z", "toValidDate dateOnly string failed");

    const strippedNum = toValidDate(fullDateSample.getTime(), { dateOnly: true });
    assertEqual(strippedNum?.toISOString(), "2026-05-20T00:00:00.000Z", "toValidDate dateOnly number failed");
});
