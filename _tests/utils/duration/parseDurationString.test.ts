import { test } from "../../testHelper";
import { parseDurationString } from "../../../src/utils/duration";

console.log("Running utils/duration/parseDurationString.test.ts...");

/** 1. Simple units */
test("1. Simple units", () => {
    if (parseDurationString("10s") !== 10000) throw new Error("10s failed");
    if (parseDurationString("1m") !== 60000) throw new Error("1m failed");
    if (parseDurationString("2h") !== 7200000) throw new Error("2h failed");
    if (parseDurationString("1d") !== 86400000) throw new Error("1d failed");
    if (parseDurationString("500ms") !== 500) throw new Error("500ms failed");
});

/** 2. Compound durations */
test("2. Compound durations", () => {
    if (parseDurationString("1h 30m") !== 5400000) throw new Error("1h 30m compound failed");
    if (parseDurationString("1d 12h") !== 129600000) throw new Error("1d 12h compound failed");
    if (parseDurationString("2m 15s") !== 135000) throw new Error("2m 15s compound failed");
});

/** 3. Negative durations */
test("3. Negative durations", () => {
    if (parseDurationString("-2.5s") !== -2500) throw new Error("-2.5s failed");
    if (parseDurationString("-1h 30m") !== -5400000) throw new Error("-1h 30m failed");
});

/** 4. Scientific notation */
test("4. Scientific notation", () => {
    if (parseDurationString("1e3s") !== 1000000) throw new Error("1e3s failed");
    if (parseDurationString("1.5e-3s") !== 1.5) throw new Error("1.5e-3s failed");
});

/** 5. Microseconds */
test("5. Microseconds", () => {
    if (parseDurationString("1000us") !== 1) throw new Error("us failed");
});

/** 6. Conversions */
test("6. Conversions", () => {
    if (parseDurationString("1h", { to: "s" }) !== 3600) throw new Error("1h to s failed");
    if (parseDurationString("1m", { to: "s" }) !== 60) throw new Error("1m to s failed");
});

/** 7. Row index steps */
test("7. Row index steps", () => {
    if (parseDurationString("10i") !== 10) throw new Error("10i failed");
    if (parseDurationString("-5i") !== -5) throw new Error("-5i failed");
});

/** 8. Rejection of invalid / calendar / mixed syntaxes */
test("8. Rejection of invalid / calendar / mixed syntaxes", () => {
    const rejections = ["", "1h 30", "1q", "1M", "10i 5s", "1h -30m", "NaNs", "Infinitys"];
    for (const rej of rejections) {
        let threw = false;
        try {
            parseDurationString(rej);
        } catch {
            threw = true;
        }
        if (!threw) throw new Error(`Expected '${rej}' to throw in parseDurationString`);
    }
});