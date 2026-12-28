import fs from "node:fs";
import path from "node:path";

/**
 * Recursively collects every `.test.ts` file imported from an entry runner file
 * (such as `_tests/run_all_browser_tests.ts`), preserving declaration order.
 */
export function collectBrowserTestFiles(entryPath, testsDir) {
    const seen = new Set();
    const result = [];

    const visit = (filePath) => {
        const resolved = path.resolve(filePath);
        if (seen.has(resolved) || !fs.existsSync(resolved)) return;
        seen.add(resolved);

        const content = fs.readFileSync(resolved, "utf8");
        const importRe = /^\s*import\s+["'](\.[^"']+)["'];?/gm;
        let match;
        while ((match = importRe.exec(content)) !== null) {
            const target = path.resolve(path.dirname(resolved), match[1]);
            if (target.endsWith(".test.ts")) {
                const rel = path.relative(testsDir, target).replace(/\\/g, "/");
                if (!result.includes(rel)) result.push(rel);
            } else {
                visit(target);
            }
        }
    };

    visit(entryPath);
    return result;
}

/**
 * Writes an esbuild entry file that executes each `.test.ts` inside try/catch
 * and emits `__RESULT__` JSON lines matching `test-worker.mjs`.
 */
export function writePerFileTestEntry(outPath, testsDir, files, options = {}) {
    const { collectMode = false } = options;
    const relFromOut = (f) => {
        const abs = path.join(testsDir, f);
        return path.relative(path.dirname(outPath), abs).replace(/\\/g, "/");
    };

    const entries = files.map((f) => `    [${JSON.stringify(f)}, () => require(${JSON.stringify(relFromOut(f))})],`).join("\n");

    const runner = collectMode
        ? `const __results = [];`
        : `const __emit = (r) => console.log("__RESULT__" + JSON.stringify(r));`;

    const record = collectMode
        ? `__results.push(res);`
        : `__emit(res);`;

    const finish = collectMode
        ? `globalThis.__dfBrowserResults = __results;`
        : `if (__resultsFailed > 0) globalThis.process?.exit?.(1);`;

    const code = `const __tests = [\n${entries}\n];\n`
        + `const __origLog = console.log;\n`
        + `const __origErr = console.error;\n`
        + `${runner}\n`
        + `let __resultsFailed = 0;\n`
        + `for (let __i = 0; __i < __tests.length; __i++) {\n`
        + `    const [file, run] = __tests[__i];\n`
        + `    const start = Date.now();\n`
        + `    let ok = true;\n`
        + `    let error = "";\n`
        + `    const stats = globalThis.__dfTestStats;\n`
        + `    const prevPass = stats ? stats.passed : 0;\n`
        + `    const prevFail = stats ? stats.failed : 0;\n`
        + `    console.log = () => {};\n`
        + `    console.error = () => {};\n`
        + `    try {\n`
        + `        run();\n`
        + `    } catch (err) {\n`
        + `        ok = false;\n`
        + `        __resultsFailed++;\n`
        + `        error = err && err.message ? err.message : String(err);\n`
        + `    } finally {\n`
        + `        console.log = __origLog;\n`
        + `        console.error = __origErr;\n`
        + `    }\n`
        + `    const afterStats = globalThis.__dfTestStats;\n`
        + `    const pass = afterStats ? afterStats.passed - prevPass : 0;\n`
        + `    const fail = afterStats ? afterStats.failed - prevFail : 0;\n`
        + `    const res = { file, ok, ms: Date.now() - start, pass, fail, error };\n`
        + `    ${record}\n`
        + `}\n`
        + `${finish}\n`;

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, code, "utf8");
    return code;
}
