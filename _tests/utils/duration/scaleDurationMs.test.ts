import { scaleDurationMs } from "../../../src/utils/duration";

console.log("Running utils/duration/scaleDurationMs.test.ts...");

/** 1. Scaling 100 across units */
{
    if (scaleDurationMs(100, "ms") !== 100) throw new Error("scaleDurationMs ms failed");
    if (scaleDurationMs(100, "us") !== 100000) throw new Error("scaleDurationMs us failed");
    if (scaleDurationMs(100, "ns") !== 100000000) throw new Error("scaleDurationMs ns failed");
}

/** 2. Scaling 1 across units */
{
    if (scaleDurationMs(1, "ms") !== 1) throw new Error("scaleDurationMs(1, 'ms') failed");
    if (scaleDurationMs(1, "us") !== 1000) throw new Error("scaleDurationMs(1, 'us') failed");
    if (scaleDurationMs(1, "ns") !== 1000000) throw new Error("scaleDurationMs(1, 'ns') failed");
}

/** 3. Zero and negative values */
{
    if (scaleDurationMs(0, "ms") !== 0) throw new Error("scaleDurationMs(0, 'ms') failed");
    if (scaleDurationMs(-5, "ms") !== -5) throw new Error("scaleDurationMs(-5, 'ms') failed");
    if (scaleDurationMs(-5, "us") !== -5000) throw new Error("scaleDurationMs(-5, 'us') failed");
    if (scaleDurationMs(-5, "ns") !== -5000000) throw new Error("scaleDurationMs(-5, 'ns') failed");
}

/** 4. Non-finite values and invalid units return NaN */
{
    if (!Number.isNaN(scaleDurationMs(NaN, "ms"))) throw new Error("scaleDurationMs(NaN) should be NaN");
    if (!Number.isNaN(scaleDurationMs(Infinity, "ms"))) throw new Error("scaleDurationMs(Infinity) should be NaN");
    if (!Number.isNaN(scaleDurationMs(-Infinity, "ms"))) throw new Error("scaleDurationMs(-Infinity) should be NaN");
    if (!Number.isNaN(scaleDurationMs(100, "days" as any))) throw new Error("scaleDurationMs invalid unit should return NaN");
    if (!Number.isNaN(scaleDurationMs(100, "" as any))) throw new Error("scaleDurationMs empty unit should return NaN");
}