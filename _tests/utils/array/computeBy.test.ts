import { computeBy } from "../../../src/utils/array";

console.log("Running utils/array/computeBy.test.ts...");

/** 1. Compute minIdx and maxIdx targets */
{
    const pairs: [string, number][] = [
        ["Alice", 30],
        ["Bob", 25],
        ["Charlie", 35]
    ];
    const minTarget = computeBy(pairs, "minIdx");
    if (minTarget !== "Bob") throw new Error(`Expected min by target 'Bob', got ${minTarget}`);

    const maxTarget = computeBy(pairs, "maxIdx");
    if (maxTarget !== "Charlie") throw new Error(`Expected max by target 'Charlie', got ${maxTarget}`);
}

/** 2. Empty pairs returns null */
{
    if (computeBy([], "minIdx") !== null) throw new Error("Empty pairs should return null");
}
