import { test } from "../../testHelper";
import { getArrayElement } from "../../../src/utils/array";


test("Positive and negative in-bounds indexing", () => {
    const arr = [10, 20, 30];
    if (getArrayElement(arr, 0, false) !== 10) throw new Error("index 0 failed");
    if (getArrayElement(arr, 2, false) !== 30) throw new Error("index 2 failed");
    if (getArrayElement(arr, -1, false) !== 30) throw new Error("index -1 failed");
    if (getArrayElement(arr, -3, false) !== 10) throw new Error("index -3 failed");
});

test("Out-of-bounds with nullOnOob: true", () => {
    const arr = [10, 20, 30];
    if (getArrayElement(arr, 5, true) !== null) throw new Error("nullOnOob: true positive failed");
    if (getArrayElement(arr, -5, true) !== null) throw new Error("nullOnOob: true negative failed");
});

test("Positive out-of-bounds with nullOnOob: false throws", () => {
    const arr = [10, 20, 30];
    let threw = false;
    try {
        getArrayElement(arr, 5, false);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("nullOnOob: false should throw on positive OOB");
});

test("Negative out-of-bounds with nullOnOob: false throws", () => {
    const arr = [10, 20, 30];
    let threw = false;
    try {
        getArrayElement(arr, -4, false);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("nullOnOob: false should throw on negative OOB");
});
