import { test } from "../../testHelper";
import { computeHalfLifeDecay } from "../../../src/utils/number";


test("Delta = 0 -> weight = 1", () => {
    const d = computeHalfLifeDecay(0, 100);
    if (d !== 1) throw new Error(`Test 1 Failed: expected 1, got ${d}`);
});

test("Delta = halfLife -> weight = 0.5", () => {
    const d = computeHalfLifeDecay(50, 50);
    if (Math.abs(d - 0.5) > 1e-12) throw new Error(`Test 2 Failed: expected 0.5, got ${d}`);
});

test("Negative delta clamped to 0 (future observations do not amplify past observations)", () => {
    const d = computeHalfLifeDecay(-50, 100);
    if (d !== 1) throw new Error(`Test 4 Failed: expected 1 for negative delta, got ${d}`);
});
