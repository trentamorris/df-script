declare const process: any;

export const TEST_RESULTS = {
    passed: 0,
    failed: 0,
    errors: {} as Record<string, string>,
};
(globalThis as any).__dfTestStats = TEST_RESULTS;

function _recordPass(): void {
    TEST_RESULTS.passed++;
}

function _recordFail(err: Error): never {
    TEST_RESULTS.failed++;
    throw err;
}

export function assert(condition: boolean, message: string): void {
    if (!condition) {
        _recordFail(new Error(`Assertion failed: ${message}`));
    }
}

export function assertEqual<T>(actual: T, expected: T, message: string = "Assertion failed"): void {
    if (Object.is(actual, expected)) {
        return;
    }
    if (typeof actual === "bigint" || typeof expected === "bigint") {
        if (actual !== expected) {
            _recordFail(new Error(`${message} | Expected: ${String(expected)}, Got: ${String(actual)}`));
        }
        return;
    }
    if (typeof actual === "number" && typeof expected === "number") {
        if (Number.isNaN(actual) && Number.isNaN(expected)) {
            return;
        }
        _recordFail(new Error(`${message} | Expected: ${String(expected)}, Got: ${String(actual)}`));
    }
    const a = JSON.stringify(actual);
    const e = JSON.stringify(expected);
    if (a !== e) {
        _recordFail(new Error(`${message} | Expected: ${e}, Got: ${a}`));
    }
}

export function assertApproxEqual(actual: unknown, expected: number, eps: number, message: string = "Assertion failed"): void {
    if (typeof actual !== "number" || Math.abs(actual - expected) > eps) {
        _recordFail(new Error(`${message}: expected ~${expected}, got ${String(actual)}`));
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
        _recordFail(new Error(`${label}: expected ${e}, got ${a}`));
    }
}

export function assertThrows(fn: () => void, expected?: string | RegExp): void {
    try {
        fn();
    } catch (err: any) {
        const msg = err instanceof Error ? err.message : String(err);
        if (expected === undefined) return;
        if (expected instanceof RegExp) {
            if (!expected.test(msg)) {
                _recordFail(new Error(`Expected error matching ${expected}, got: "${msg}"`));
            }
            return;
        }
        if (!msg.includes(expected)) {
            _recordFail(new Error(`Expected error containing "${expected}", got: "${msg}"`));
        }
        return;
    }
    _recordFail(new Error("Expected function to throw, but it succeeded."));
}

export function test(name: string, fn: () => void): void {
    const isDist = typeof process !== "undefined" && process.env?.DF_DIST_JSON === "1";
    try {
        fn();
        _recordPass();
        if (isDist) console.log("__PASS__");
    } catch (err: any) {
        const msg = err instanceof Error ? `${name}: ${err.message}` : `${name}: ${err}`;
            if (isDist) {
                TEST_RESULTS.failed++;
                TEST_RESULTS.errors[name] = msg;
                console.log(`__FAIL__${JSON.stringify(msg)}`);
                return;
            }
            _recordFail(new Error(msg));
        }
    }

    export function resetTestResults(): void {
        TEST_RESULTS.passed = 0;
        TEST_RESULTS.failed = 0;
        TEST_RESULTS.errors = {};
    }

    export function formatProgressBar(current: number, total: number, width: number = 20): string {
        const ratio = total > 0 ? Math.min(1, Math.max(0, current / total)) : 1;
        const filled = Math.round(ratio * width);
        const pct = String(Math.round(ratio * 100)).padStart(3, " ");
        const bar = "█".repeat(filled) + "░".repeat(width - filled);
        return `[${bar}] ${pct}%`;
    }

    export function runSuiteList(
        title: string,
        suites: Array<[string, string]>,
        loader: (path: string) => void
    ): string[] {
        const failedSuites: string[] = [];
        const total = suites.length;
        const pad = String(total).length;
        const origLog = console.log;
        const origErr = console.error;
        const proc = typeof process !== "undefined" ? (process as any) : null;

        console.log("=========================================");
        console.log(title);
        console.log("=========================================");

        for (let i = 0; i < total; i++) {
            const [name, path] = suites[i];
            const prevPassed = TEST_RESULTS.passed;
            const prevFailed = TEST_RESULTS.failed;
            const start = Date.now();
            let threw = false;

            console.log = () => { };
            console.error = () => { };
            try {
                loader(path);
            } catch (err: any) {
                threw = true;
                failedSuites.push(`${name}: ${err?.message || err}`);
            } finally {
                console.log = origLog;
                console.error = origErr;
            }

            const suitePassed = TEST_RESULTS.passed - prevPassed;
            const suiteFailed = TEST_RESULTS.failed - prevFailed;
            const suiteTotal = suitePassed + suiteFailed;
            const failed = threw || suiteFailed > 0;
            const ms = Date.now() - start;
            if (proc?.env?.DF_DIST_JSON) {
                proc.stdout.write(`__RESULT__${JSON.stringify({ file: name, ok: !failed, ms, pass: suitePassed, fail: suiteFailed })}\n`);
                continue;
            }
            const bar = suiteTotal > 0
                ? formatProgressBar(suitePassed, suiteTotal)
                : formatProgressBar(failed ? 0 : 1, 1);
            const counts = suiteTotal > 0 ? ` (${suitePassed}/${suiteTotal})` : "";
            const line = `${bar}${counts} ${name} ... ${failed ? "FAIL" : "PASS"}`;
            if (proc?.stdout?.isTTY && !failed) {
                proc.stdout.write(`\r${line.padEnd(80, " ")}`);
            } else {
                console.log(failed ? `\n${line}` : line);
            }
        }
        if (proc?.stdout?.isTTY) {
            proc.stdout.write("\n");
        }
        return failedSuites;
    }

    export function runCase(num: number, name: string, fn: () => void, failures?: string[]): void {
        try {
            fn();
            TEST_RESULTS.passed++;
        } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            TEST_RESULTS.failed++;
            TEST_RESULTS.errors[`[${num}] ${name}`] = msg;
            if (failures) failures.push(`  [${num}] ${name}: ${msg}`);
        }
    }

declare const require: any;
const _vmMod = "vm";
export const nodeVm: any = typeof process !== "undefined" && typeof require === "function"
    ? require(_vmMod)
    : null;
