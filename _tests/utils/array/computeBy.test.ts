import { test } from "../../testHelper";
import { computeBy } from "../../../src/utils/array";


test("Compute minIdx target", () => {
    const pairs: [string, number][] = [
        ["Alice", 30],
        ["Bob", 25],
        ["Charlie", 35]
    ];
    const minTarget = computeBy(pairs, "minIdx");
    if (minTarget !== "Bob") throw new Error(`Expected min by target 'Bob', got ${minTarget}`);
});

test("Compute maxIdx target", () => {
    const pairs: [string, number][] = [
        ["Alice", 30],
        ["Bob", 25],
        ["Charlie", 35]
    ];
    const maxTarget = computeBy(pairs, "maxIdx");
    if (maxTarget !== "Charlie") throw new Error(`Expected max by target 'Charlie', got ${maxTarget}`);
});

test("Empty pairs returns null", () => {
    if (computeBy([], "minIdx") !== null) throw new Error("Empty pairs should return null");
});
