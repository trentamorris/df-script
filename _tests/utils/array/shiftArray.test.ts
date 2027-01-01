import { test } from "../../testHelper";
import { shiftArray } from "../../../src/utils/array";


test("Shift forward (positive offset)", () => {
    const arr = [1, 2, 3, 4];
    const shiftedFwd = shiftArray(arr, 1);
    if (shiftedFwd.length !== 4 || shiftedFwd[0] !== null || shiftedFwd[1] !== 1 || shiftedFwd[3] !== 3) {
        throw new Error("shift forward failed: " + JSON.stringify(shiftedFwd));
    }
});

test("Shift backward (negative offset)", () => {
    const arr = [1, 2, 3, 4];
    const shiftedBack = shiftArray(arr, -1);
    if (shiftedBack.length !== 4 || shiftedBack[0] !== 2 || shiftedBack[3] !== null) {
        throw new Error("shift backward failed: " + JSON.stringify(shiftedBack));
    }
});

test("Shift by zero", () => {
    const arr = [1, 2, 3, 4];
    const shiftZero = shiftArray(arr, 0);
    if (shiftZero[0] !== 1 || shiftZero[3] !== 4) throw new Error("shift 0 failed");
});
