import path from "node:path";
import readline from "node:readline";
import { createRequire } from "node:module";

const req = createRequire(import.meta.url);
const rootDir = process.cwd();
const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
const origLog = console.log;
const origErr = console.error;

for await (const line of rl) {
    const file = line.trim();
    if (!file) continue;
    const start = Date.now();
    let ok = true;
    let error = "";
    const stats = globalThis.__dfTestStats;
    const prevPass = stats ? stats.passed : 0;
    const prevFail = stats ? stats.failed : 0;
    console.log = () => {};
    console.error = () => {};
    try {
        req(path.join(rootDir, "_tests", file));
    } catch (err) {
        ok = false;
        error = err && err.message ? err.message : String(err);
    } finally {
        console.log = origLog;
        console.error = origErr;
    }
    const afterStats = globalThis.__dfTestStats;
    const pass = afterStats ? afterStats.passed - prevPass : 0;
    const fail = afterStats ? afterStats.failed - prevFail : 0;
    process.stdout.write(`__RESULT__${JSON.stringify({ file, ok, ms: Date.now() - start, pass, fail, error })}\n`);
}
