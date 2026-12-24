export function assert(condition: boolean, message: string): void {
    if (!condition) {
        throw new Error(`Assertion failed: ${message}`);
    }
}

export function assertEqual<T>(actual: T, expected: T, message: string = "Assertion failed"): void {
    if (Object.is(actual, expected)) {
        return;
    }
    if (typeof actual === "bigint" || typeof expected === "bigint") {
        if (actual !== expected) {
            throw new Error(`${message} | Expected: ${String(expected)}, Got: ${String(actual)}`);
        }
        return;
    }
        if (typeof actual === "number" && typeof expected === "number") {
            if (Number.isNaN(actual) && Number.isNaN(expected)) {
                return;
            }
            throw new Error(`${message} | Expected: ${String(expected)}, Got: ${String(actual)}`);
        }
        const a = JSON.stringify(actual);
        const e = JSON.stringify(expected);
        if (a !== e) {
            throw new Error(`${message} | Expected: ${e}, Got: ${a}`);
        }
    }

    export function assertApproxEqual(actual: unknown, expected: number, eps: number, message: string = "Assertion failed"): void {
        if (typeof actual !== "number" || Math.abs(actual - expected) > eps) {
            throw new Error(`${message}: expected ~${expected}, got ${String(actual)}`);
        }
    }

    export function assertDeepEqual(actual: unknown, expected: unknown, label: string = "Assertion failed"): void {
        if (ArrayBuffer.isView(actual)) {
            actual = Array.from(actual as unknown as ArrayLike<unknown>);
        }
        const replacer = (_k: string, v: unknown) => {
            if (typeof v === "bigint") return `${v}n`;
            if (typeof v === "number" && Number.isNaN(v)) return "__NaN__";
            return v;
        };
        const a = JSON.stringify(actual, replacer);
        const e = JSON.stringify(expected, replacer);
        if (a !== e) {
            throw new Error(`${label}: expected ${e}, got ${a}`);
        }
    }

    export function runCase(num: number, name: string, fn: () => void, failures: string[]): void {
        try {
            fn();
        } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            failures.push(`  [${num}] ${name}: ${msg}`);
        }
    }
