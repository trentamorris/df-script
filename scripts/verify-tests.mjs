import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";
import { formatBar, OUTPUT_WIDTH, printHeader, printResultRow, RULE, SPINNER_FRAMES } from "./test-format.mjs";
import { collectBrowserTestFiles, writePerFileTestEntry } from "./generate-test-entry.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const testsDir = path.join(rootDir, "_tests");

function discoverTestFiles(dir, out = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            discoverTestFiles(full, out);
        } else if (entry.name.endsWith(".test.ts")) {
            out.push(path.relative(testsDir, full).replace(/\\/g, "/"));
        }
    }
    return out;
}

const workerScript = path.join(__dirname, "test-worker.mjs");
const tsxBin = path.join(rootDir, "node_modules", ".bin", process.platform === "win32" ? "tsx.cmd" : "tsx");

function printGroup(group, groupFiles, results) {
    const groupPassed = groupFiles.filter((f) => results.get(f)?.ok).length;
    const groupTotal = groupFiles.length;
    const pad = String(groupTotal).length;
    const maxName = Math.max(...groupFiles.map((f) => path.posix.basename(f).length));
    const bar = `${formatBar(groupPassed, groupTotal)} (${groupPassed}/${groupTotal})`;
    const gap = Math.max(1, OUTPUT_WIDTH - group.length - bar.length);
    console.log(`${group}${" ".repeat(gap)}${bar}`);
    for (let i = 0; i < groupFiles.length; i++) {
        const f = groupFiles[i];
        const res = results.get(f);
        printResultRow(i + 1, path.posix.basename(f), maxName, res.ok, res.ms, pad, { pass: res.pass || 0, fail: res.fail || 0 });
    }
}

const ONLY_NODE = process.argv.includes("--node");
const ONLY_BUN = process.argv.includes("--bun");
const ONLY_DENO = process.argv.includes("--deno");
const HAS_FILTER = ONLY_NODE || ONLY_BUN || ONLY_DENO;

function _runCommand(cmd, args) {
    return new Promise((resolve) => {
        const startedAt = Date.now();
        let output = "";
        const child = spawn(cmd, args, {
            cwd: rootDir,
            stdio: ["ignore", "pipe", "pipe"],
            shell: process.platform === "win32",
        });
        child.stdout.on("data", (d) => { output += d.toString(); });
        child.stderr.on("data", (d) => { output += d.toString(); });
        child.on("close", (code) => {
            resolve({ ok: code === 0, ms: Date.now() - startedAt, output });
        });
    });
}

async function runExternalRuntimes() {
    const startAll = Date.now();
    const browserEntry = path.join(testsDir, "run_all_browser_tests.ts");
    const files = collectBrowserTestFiles(browserEntry, testsDir);
    const entryPath = path.join(rootDir, "dist", "deno-per-file-entry.js");
    writePerFileTestEntry(entryPath, testsDir, files, { collectMode: false });

        printHeader(`RUNNING ${files.length} TEST FILES (deno)`, { banner: true });

        const bundle = await _runCommand("npx", [
            "esbuild",
            entryPath,
            "--bundle",
            "--platform=neutral",
            "--format=esm",
            "--conditions=@df-script/source",
            "--outfile=dist/deno-test-bundle.mjs",
            "--external:node:*",
            "--external:fs",
            "--external:path",
            "--ignore-annotations",
        ]);
        if (!bundle.ok) {
            console.error(bundle.output);
            process.exit(1);
        }

        const failures = [];
        let done = 0;
        let totalPass = 0;
        let totalFail = 0;
        const pad = String(files.length).length;

        await new Promise((resolve) => {
            const child = spawn("deno", ["run", "-A", "dist/deno-test-bundle.mjs"], {
                cwd: rootDir,
                stdio: ["ignore", "pipe", "pipe"],
                shell: process.platform === "win32",
            });
            const rl = readline.createInterface({ input: child.stdout });
            rl.on("line", (line) => {
                if (!line.startsWith("__RESULT__")) return;
                const res = JSON.parse(line.slice("__RESULT__".length));
                if (!res.ok) failures.push(res);
                totalPass += res.pass || 0;
                totalFail += res.fail || 0;
                done++;
                printResultRow(done, res.file, 0, res.ok, res.ms, pad, { pass: res.pass || 0, fail: res.fail || 0 });
            });
            child.on("close", () => resolve());
        });

        const elapsed = ((Date.now() - startAll) / 1000).toFixed(1);
        const totalPassed = files.length - failures.length;
        console.log(RULE);
        console.log(`SUMMARY: ${formatBar(totalPassed, files.length)} (${totalPassed}/${files.length} files | ${totalPass.toLocaleString()} pass, ${totalFail.toLocaleString()} fail) in ${elapsed}s`);
        if (failures.length > 0) {
            console.error(`FAILED (${failures.length}):`);
            for (const f of failures) {
                console.error(`  - ${f.file}: ${f.error.split("\n")[0] || "failed"}`);
            }
        process.exit(1);
    }
    console.log(`ALL ${files.length} TEST FILES PASSED!`);
}

async function main() {
    if (ONLY_DENO && !ONLY_NODE && !ONLY_BUN) {
        await runExternalRuntimes();
        return;
    }
    const useBun = ONLY_BUN && !ONLY_NODE;
    const workerCmd = useBun ? "bun" : tsxBin;
    const runtimeLabel = useBun ? " (bun)" : "";
    const startAll = Date.now();
    const files = discoverTestFiles(testsDir).sort();
    const concurrency = Math.max(1, Math.min(os.cpus().length, files.length));

    const groups = new Map();
    const groupRemaining = new Map();
    for (const f of files) {
        const idx = f.lastIndexOf("/");
        const group = idx === -1 ? "root" : f.slice(0, idx);
        if (!groups.has(group)) {
            groups.set(group, []);
            groupRemaining.set(group, 0);
        }
        groups.get(group).push(f);
        groupRemaining.set(group, groupRemaining.get(group) + 1);
    }

    printHeader(`RUNNING ${files.length} TEST FILES IN ${groups.size} GROUPS (${concurrency} persistent workers)${runtimeLabel}`, { banner: true });

    const results = new Map();
    const failures = [];
    const queue = [...files];
    let done = 0;
    let totalPass = 0;
    let totalFail = 0;
    let spinIdx = 0;

    const clearSpinner = () => {
        if (process.stdout.isTTY) process.stdout.write("\r\x1b[K");
    };

    const renderSpinner = () => {
        if (!process.stdout.isTTY) return;
        const frame = SPINNER_FRAMES[spinIdx++ % SPINNER_FRAMES.length];
        process.stdout.write(`\r${frame} ${formatBar(done, files.length)} (${done}/${files.length} files | ${totalPass.toLocaleString()} pass, ${totalFail.toLocaleString()} fail)`);
    };

    const spinnerTimer = process.stdout.isTTY ? setInterval(renderSpinner, 80) : null;

    const spawnWorker = () => new Promise((resolve) => {
        const child = spawn(workerCmd, ["--conditions=@df-script/source", workerScript], {
            cwd: rootDir,
            stdio: ["pipe", "pipe", "ignore"],
            shell: process.platform === "win32",
        });

        const sendNext = () => {
            if (queue.length === 0) {
                child.stdin.end();
                return;
            }
            child.stdin.write(queue.shift() + "\n");
        };

        const rl = readline.createInterface({ input: child.stdout });
        rl.on("line", (line) => {
            if (!line.startsWith("__RESULT__")) return;
            const res = JSON.parse(line.slice("__RESULT__".length));
            results.set(res.file, res);
            if (!res.ok) failures.push(res);
            totalPass += res.pass || 0;
            totalFail += res.fail || 0;
            done++;

            clearSpinner();
            printResultRow(done, res.file, 0, res.ok, res.ms, String(files.length).length, { pass: res.pass || 0, fail: res.fail || 0 });
            renderSpinner();
            sendNext();
        });

        child.on("close", () => resolve());
        sendNext();
    });

    await Promise.all(Array.from({ length: concurrency }, spawnWorker));

    if (spinnerTimer) clearInterval(spinnerTimer);
    clearSpinner();

    const elapsed = ((Date.now() - startAll) / 1000).toFixed(1);
    const totalPassed = files.length - failures.length;
    console.log(RULE);
    console.log(`SUMMARY: ${formatBar(totalPassed, files.length)} (${totalPassed}/${files.length} files | ${totalPass.toLocaleString()} pass, ${totalFail.toLocaleString()} fail) in ${elapsed}s`);
    if (failures.length > 0) {
        console.error(`FAILED (${failures.length}):`);
        for (const f of failures) {
            console.error(`  - ${f.file}: ${f.error.split("\n")[0] || "non-zero exit"}`);
        }
        process.exit(1);
    }
    console.log(`ALL ${files.length} TEST FILES PASSED!`);
}

main();
