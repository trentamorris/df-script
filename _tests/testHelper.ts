export function assert(condition: boolean, message: string): void {
    if (!condition) {
        throw new Error(`Assertion failed: ${message}`);
    }
}

export function assertEqual<T>(actual: T, expected: T, message: string): void {
    if (typeof actual === "bigint" || typeof expected === "bigint") {
        if (actual !== expected) {
            throw new Error(`${message} | Expected: ${String(expected)}, Got: ${String(actual)}`);
        }
        return;
    }
    if (typeof actual === "number" && typeof expected === "number" && Number.isNaN(actual) && Number.isNaN(expected)) {
        return;
    }
    const a = JSON.stringify(actual);
    const e = JSON.stringify(expected);
    if (a !== e) {
        throw new Error(`${message} | Expected: ${e}, Got: ${a}`);
    }
}
