// npm run test:dist
// 1. Rebuilds dist/ (which also writes build/mangle-cache.json)
// 2. Compiles _tests/run_all_dist_tests.ts with the SAME property-mangle map, keeping the package external,
//    so tests import the real, unmodified dist/*.mjs files through package.json "exports"
// 3. Runs that single bundle in every installed runtime (Node always; Bun / Deno when present)
import esbuild from "esbuild";
import { execSync, spawn } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { formatBar, printHeader, printResultRow, SPINNER_FRAMES } from "./test-format.mjs";

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_ESM = path.join(ROOT_DIR, "build", "dist-tests.mjs");
const OUT_CJS = path.join(ROOT_DIR, "build", "dist-tests.cjs");
const PKG_NAME = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, "package.json"), "utf8")).name;
const ONLY_NODE = process.argv.includes("--node");
const ONLY_BUN = process.argv.includes("--bun");
const ONLY_DENO = process.argv.includes("--deno");
const HAS_FILTER = ONLY_NODE || ONLY_BUN || ONLY_DENO;

const ESM_RUNTIMES = [
    { id: "node", name: "Node (ESM)", probe: "node --version", run: "node" },
    { id: "bun", name: "Bun (ESM)", probe: "bun --version", run: "bun run" },
    { id: "deno", name: "Deno (ESM)", probe: "deno --version", run: "deno run -A" },
];
const CJS_RUNTIMES = [
    { id: "node", name: "Node (CJS)", probe: "node --version", run: "node" },
    { id: "bun", name: "Bun (CJS)", probe: "bun --version", run: "bun run" },
];

function _isInstalled(probe) {
    try {
        execSync(probe, { stdio: "ignore" });
        return true;
    } catch {
        return false;
    }
}

// Resolve "df-script[/sub]" through package.json exports, then emit it as a relative external import
function _externalPackage(outFile, kindOverride) {
    return {
        name: "external-package",
        setup(build) {
            const filter = new RegExp(`^${PKG_NAME}(/.*)?$`);
            build.onResolve({ filter }, async (args) => {
                if (args.pluginData === "resolving") return undefined;
                const res = await build.resolve(args.path, { kind: kindOverride || args.kind, resolveDir: args.resolveDir, pluginData: "resolving" });
                if (res.errors.length > 0) return { errors: res.errors };
                const rel = path.relative(path.dirname(outFile), res.path).replace(/\\/g, "/");
                return { path: rel.startsWith(".") ? rel : `./${rel}`, external: true };
            });
        }
    };
}

const isTTY = Boolean(process.stdout.isTTY);

async function _runPhase(label, fn) {
    const start = Date.now();
    let spinIdx = 0;
    const draw = () => {
        if (!isTTY) return;
        const frame = SPINNER_FRAMES[spinIdx++ % SPINNER_FRAMES.length];
        const sec = ((Date.now() - start) / 1000).toFixed(1);
        process.stdout.write(`\r${frame} ${label} (${sec}s)`);
    };
    const timer = isTTY ? setInterval(draw, 100) : null;
    draw();
    try {
        await fn();
    } finally {
        if (timer) clearInterval(timer);
        if (isTTY) process.stdout.write("\r\x1b[K");
    }
    return Date.now() - start;
}

printHeader("VERIFYING DIST BUILD", { banner: true });

    const buildMs = await _runPhase("Building dist/ (clean, tsc, esbuild)...", () => new Promise((resolve, reject) => {
        const child = spawn("npm run clean && tsc --emitDeclarationOnly && node scripts/build.mjs", { cwd: ROOT_DIR, shell: true });
        let errBuf = "";
        child.stdout.on("data", () => { });
        child.stderr.on("data", (chunk) => { errBuf += chunk.toString(); });
        child.on("close", (code) => {
            if (code === 0) resolve();
            else reject(new Error(errBuf || `Build exited with code ${code}`));
        });
    }));
    printResultRow(1, "Build dist/ (clean, tsc, esbuild)", 0, true, buildMs, 1);

    const bundleMs = await _runPhase("Bundling dist tests (ESM & CJS)...", async () => {
        const mangleCache = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, "build", "mangle-cache.json"), "utf8"));
        const mangledNames = Object.keys(mangleCache).filter((k) => mangleCache[k] !== false);
        const MANGLE_REGEX = new RegExp(`^(${mangledNames.join("|")})$`);
        const commonBuild = {
            entryPoints: [path.join(ROOT_DIR, "_tests", "run_all_dist_tests.ts")],
            bundle: true,
            mangleProps: MANGLE_REGEX,
            mangleCache,
            external: ["node:*"],
            ignoreAnnotations: true,
            logLevel: "warning",
        };
        await Promise.all([
            esbuild.build({ ...commonBuild, platform: "neutral", format: "esm", outfile: OUT_ESM, plugins: [_externalPackage(OUT_ESM)] }),
            esbuild.build({ ...commonBuild, platform: "node", format: "cjs", outfile: OUT_CJS, plugins: [_externalPackage(OUT_CJS, "require-call")] }),
        ]);
    });
    printResultRow(2, "Bundle dist tests (ESM & CJS)", 0, true, bundleMs, 1);

    const tasks = [];
    for (const [runtimes, outFile, fmt] of [[ESM_RUNTIMES, OUT_ESM, "esm"], [CJS_RUNTIMES, OUT_CJS, "cjs"]]) {
        for (let i = 0; i < runtimes.length; i++) {
            const rt = runtimes[i];
            if (HAS_FILTER && !((rt.id === "node" && ONLY_NODE) || (rt.id === "bun" && ONLY_BUN) || (rt.id === "deno" && ONLY_DENO))) {
                continue;
            }
            if (!_isInstalled(rt.probe)) {
                console.log(`⏭  ${rt.name} not installed, skipping`);
                continue;
            }
            tasks.push({ name: rt.name, tag: `${rt.id}/${fmt}`, cmd: `${rt.run} "${outFile}"` });
        }
    }
    tasks.push({
        name: "Shipped .d.ts declarations",
        tag: "tsc/dts",
        cmd: "npx tsc --target ES2022 --module ESNext --moduleResolution bundler --strict --noEmit --skipLibCheck --rootDir . _tests/dataframe/select.test-d.ts _tests/dataframe/withColumns.test-d.ts _tests/functions/readJson.test-d.ts",
    });

    printHeader(`RUNNING ${tasks.length} DIST CHECKS IN PARALLEL`);

    const EXPECTED_RUNNING_LINES = 350;

    const startAll = Date.now();
    const maxName = tasks.reduce((max, t) => (t.name.length > max ? t.name.length : max), 0);
    const progress = tasks.map(() => 0);
    const currentFiles = tasks.map(() => "");
    const currentStarts = tasks.map(() => 0);
    let done = 0;
    let spinIdx = 0;

    const renderSpinner = () => {
        if (!isTTY) return;
        const frame = SPINNER_FRAMES[spinIdx++ % SPINNER_FRAMES.length];
        const elapsed = ((Date.now() - startAll) / 1000).toFixed(1);
        const avg = progress.reduce((sum, p) => sum + p, 0) / tasks.length;
        process.stdout.write(`\r\x1b[K${frame} ${formatBar(avg, 1)} (${done}/${tasks.length}) ${elapsed}s`);
    };
    const clearSpinner = () => {
        if (!isTTY) return;
        process.stdout.write("\r\x1b[K");
    };

    const spinnerTimer = isTTY ? setInterval(renderSpinner, 100) : null;
    renderSpinner();

    const results = await Promise.all(
        tasks.map(
            (task, i) =>
                new Promise((resolve) => {
                    const start = Date.now();
                    const child = spawn(task.cmd, { cwd: ROOT_DIR, shell: true, env: { ...process.env, DF_DIST_JSON: "1" } });
                    let output = "";
                    let seen = 0;
                    let lineBuf = "";
                    let lastFile = "";
                    let lastStart = start;
                    const tag = `[${task.tag}]`.padEnd(10, " ");

                    child.stdout.on("data", (chunk) => {
                        const text = chunk.toString();
                        output += text;
                        lineBuf += text;
                        const lines = lineBuf.split(/\r?\n/);
                        lineBuf = lines.pop() ?? "";
                        for (const line of lines) {
                            if (line.startsWith("__RESULT__")) {
                                const r = JSON.parse(line.slice("__RESULT__".length));
                                seen++;
                                progress[i] = Math.min(0.99, seen / EXPECTED_RUNNING_LINES);
                                clearSpinner();
                                printResultRow(tag, r.file, 0, r.ok, r.ms, 0, { pass: r.pass || 0, fail: r.fail || 0 });
                                renderSpinner();
                            } else if (line.startsWith("Running ")) {
                                const now = Date.now();
                                if (lastFile) {
                                    clearSpinner();
                                    printResultRow(tag, lastFile, 0, true, now - lastStart, 0);
                                    renderSpinner();
                                }
                                seen++;
                                progress[i] = Math.min(0.99, seen / EXPECTED_RUNNING_LINES);
                                lastFile = line.slice("Running ".length).replace(/\.\.\.$/, "");
                                lastStart = now;
                                currentFiles[i] = lastFile;
                                currentStarts[i] = now;
                            }
                        }
                    });
                    child.stderr.on("data", (chunk) => {
                        output += chunk.toString();
                    });

                    child.on("close", (code) => {
                        progress[i] = 1;
                        currentFiles[i] = "";
                        done++;
                        const ok = code === 0;
                        if (lastFile) {
                            clearSpinner();
                            printResultRow(tag, lastFile, 0, ok, Date.now() - lastStart, 0);
                            renderSpinner();
                        }
                        const res = { name: task.name, ok, ms: Date.now() - start, output: output.trim() };
                        resolve(res);
                    });
                })
        )
    );

    if (spinnerTimer) clearInterval(spinnerTimer);
    clearSpinner();

    let failed = 0;
    printHeader(`SUMMARY`);
    for (let i = 0; i < results.length; i++) {
        const r = results[i];
        printResultRow(i + 1, r.name, maxName, r.ok, r.ms);
        if (!r.ok) failed++;
    }

    printHeader(`TOTAL: ${results.length - failed}/${results.length} passed (${Date.now() - startAll}ms)`);

    for (let i = 0; i < results.length; i++) {
        const r = results[i];
        if (!r.ok && r.output) {
            console.error(`\n--- ${r.name} ---\n${r.output}`);
        }
    }

    process.exit(failed > 0 ? 1 : 0);
