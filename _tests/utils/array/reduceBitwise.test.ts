import { reduceBitwise } from "../../../src/utils/array";

console.log("Running utils/array/reduceBitwise.test.ts...");

/** 1. Bitwise AND reduction */ {
    const andRes = reduceBitwise([12, 10], (a, b) => a & b);
    if (andRes !== 8) throw new Error(`Expected 8, got ${andRes}`);
}

/** 2. Bitwise OR reduction */ {
    const orRes = reduceBitwise([4, 2], (a, b) => a | b);
    if (orRes !== 6) throw new Error(`Expected 6, got ${orRes}`);
}

/** 3. Empty array returns null */ {
    if (reduceBitwise([], (a, b) => a & b) !== null) throw new Error("Empty array should return null");
}
