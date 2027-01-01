import { reduceBitwise } from "../../../src/utils/array";
import { assertEqual, test } from "../../testHelper";


test("Bitwise AND reduction", () => {
    assertEqual(reduceBitwise([12, 10], (a, b) => a & b), 8, "Bitwise AND reduction");
});

test("Bitwise OR reduction", () => {
    assertEqual(reduceBitwise([4, 2], (a, b) => a | b), 6, "Bitwise OR reduction");
});

test("Empty array returns null", () => {
    assertEqual(reduceBitwise([], (a, b) => a & b), null, "Empty array should return null");
});
