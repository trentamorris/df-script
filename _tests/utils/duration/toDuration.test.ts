import { test } from "../../testHelper";
import { toDuration } from "../../../src/utils/duration";

console.log("Running utils/duration/toDuration.test.ts...");

/** 1. Duration strings */
test("1. Duration strings", () => {
    if (toDuration("1d") !== 86400000) throw new Error("toDuration string failed");
});

/** 2. Duration strings with unit conversion */
test("2. Duration strings with unit conversion", () => {
    if (toDuration("1d", { to: "h" }) !== 24) throw new Error("toDuration { to: 'h' } failed");
    if (toDuration("1d", { to: "s" }) !== 86400) throw new Error("toDuration { to: 's' } failed");
});

/** 3. Numeric durations and unit conversion */
test("3. Numeric durations and unit conversion", () => {
    if (toDuration(5000) !== 5000) throw new Error("toDuration number failed");
    if (toDuration(5000, { to: "s" }) !== 5) throw new Error("toDuration number { to: 's' } failed");
});

/** 4. BigInt durations */
test("4. BigInt durations", () => {
    if (toDuration(1000n) !== 1000) throw new Error("toDuration BigInt failed");
});

/** 5. Fallbacks */
test("5. Fallbacks", () => {
    if (toDuration(null, { fallback: 100 }) !== 100) throw new Error("toDuration null fallback failed");
    if (toDuration(undefined, { fallback: 200 }) !== 200) throw new Error("toDuration undefined fallback failed");
});

/** 6. Negative zero */
test("6. Negative zero", () => {
    const negZero = toDuration(-0);
    if (Object.is(negZero, -0) || negZero !== 0) throw new Error("toDuration(-0) should normalize to +0");
});

/** 7. Index steps */
test("7. Index steps", () => {
    if (toDuration("10i") !== 10) throw new Error("toDuration('10i') failed");
    if (toDuration(50, { to: "i" }) !== 50) throw new Error("toDuration(50, { to: 'i' }) failed");
});

/** 8. Invalid inputs return NaN */
test("8. Invalid inputs return NaN", () => {
    if (!Number.isNaN(toDuration("invalid"))) throw new Error("toDuration('invalid') should return NaN");
    if (!Number.isNaN(toDuration(true as any))) throw new Error("toDuration(true) should return NaN");
    if (!Number.isNaN(toDuration(Infinity))) throw new Error("toDuration(Infinity) should return NaN");
});