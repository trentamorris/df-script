import { chromium, firefox, webkit } from "playwright";
import { execSync } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createSpinner, formatBar, printFailures, printHeader, printResultRow, RULE } from "./test-format.mjs";
import { collectBrowserTestFiles, writePerFileTestEntry } from "./generate-test-entry.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

// 1. Bundle entire project test suite for browser runtime via esbuild
const testsDir = path.join(rootDir, "_tests");
const browserFiles = collectBrowserTestFiles(path.join(testsDir, "run_all_browser_tests.ts"), testsDir);
const entryPath = path.join(rootDir, "dist", "browser-per-file-entry.js");
writePerFileTestEntry(entryPath, testsDir, browserFiles, { collectMode: false });

process.stdout.write("▶ Bundling full test suite for browser runtime via esbuild... ");
const bundlePath = path.join(rootDir, "dist", "browser-test-bundle.js");

try {
  execSync(
    `npx esbuild "${entryPath}" --bundle --platform=browser --format=iife --conditions=@df-script/source --outfile=dist/browser-test-bundle.js --external:fs --external:path --external:node:* --ignore-annotations`,
    { cwd: rootDir, stdio: ["pipe", "pipe", "pipe"] }
  );
  console.log("✓ PASSED");
} catch (err) {
  console.log("✗ FAILED\n");
  if (err.stdout) console.error(err.stdout.toString());
  if (err.stderr) console.error(err.stderr.toString());
  process.exit(1);
}

const browserBundleCode = fs.readFileSync(bundlePath, "utf-8");

const requested = process.argv.slice(2).map((arg) => arg.replace(/^--/, "").toLowerCase());
const allBrowsers = [
  { id: "chromium", name: "Chromium (Chrome / Edge)", launcher: chromium },
  { id: "firefox", name: "Firefox (Gecko)", launcher: firefox },
  { id: "webkit", name: "WebKit (Apple Safari)", launcher: webkit },
];
const browsers = requested.length > 0
  ? allBrowsers.filter((b) => requested.includes(b.id))
  : allBrowsers;
if (browsers.length === 0) {
  console.error(`Unknown browser(s): ${requested.join(", ")}. Expected one of: chromium, firefox, webkit.`);
  process.exit(1);
}

printHeader(`RUNNING BROWSER TEST SUITE (${browsers.map((b) => b.id).join(", ")})`, { banner: true });

async function runBrowserTestSuite(browserMeta) {
  let browser;
  const startedAt = Date.now();
  const pad = String(browserFiles.length).length;
  const failures = [];
  let done = 0;
  let totalPass = 0;
  let totalFail = 0;
  let currentFile = "";
  const spinner = createSpinner((frame) => {
    const elapsed = ((Date.now() - startedAt) / 1000).toFixed(1);
    const lines = currentFile ? [`  [${browserMeta.id}] ${currentFile}`] : [];
    return {
      lines,
      status: `${frame} ${formatBar(done, browserFiles.length)} (${done}/${browserFiles.length} files | ${totalPass.toLocaleString()} pass, ${totalFail.toLocaleString()} fail) ${elapsed}s`
    };
  }, { intervalMs: 100 });
  spinner.start();
  try {
    browser = await browserMeta.launcher.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    const errors = [];

    // Stream per-file results live as each test finishes
    page.on("console", (msg) => {
      const text = msg.text();
      if (text.startsWith("__RESULT__")) {
        const r = JSON.parse(text.slice("__RESULT__".length));
        if (!r.ok) failures.push(r);
        totalPass += r.pass || 0;
        totalFail += r.fail || 0;
        done++;
        currentFile = r.file;
        spinner.clear();
        printResultRow(done, r.file, 0, r.ok, r.ms, pad, { pass: r.pass || 0, fail: r.fail || 0 });
        spinner.render();
        return;
      }
      if (msg.type() === "error") {
        spinner.clear();
        console.error(`  [Browser Error] ${text}`);
        spinner.render();
      }
    });

    page.on("pageerror", (err) => {
      errors.push(err.message || String(err));
    });

      await page.evaluate((code) => {
        window.process = {
        exit() { }
        };
        const runner = new Function(code);
        runner();
      }, browserBundleCode);

      spinner.stop();

      if (errors.length > 0) {
        throw new Error(`Browser test execution encountered ${errors.length} error(s):\n  - ${errors.join("\n  - ")}`);
      }

      const elapsed = ((Date.now() - startedAt) / 1000).toFixed(1);
      const totalPassed = done - failures.length;
      console.log(RULE);
      console.log(`SUMMARY (${browserMeta.id}): ${formatBar(totalPassed, done)} (${totalPassed}/${done} files | ${totalPass.toLocaleString()} pass, ${totalFail.toLocaleString()} fail) in ${elapsed}s`);
      await browser.close();
      if (failures.length > 0) {
        printFailures(failures.map((f) => `${f.file}: ${f.error.split("\n")[0] || "failed"}`));
        return false;
      }
      return true;
    } catch (err) {
      printResultRow(`[${browserMeta.id}]`, browserMeta.name, 0, false, Date.now() - startedAt, 10);
      console.error(err.message || err);
      if (browser) {
        try {
          await browser.close();
        } catch { }
      }
      return false;
    }
  }

async function main() {
    let failed = 0;
    for (const browserMeta of browsers) {
      const ok = await runBrowserTestSuite(browserMeta);
      if (!ok) failed++;
    }

    console.log(RULE);
    if (failed > 0) {
      console.log(`FAILED: ${failed} of ${browsers.length} browser(s) failed.`);
      console.log(RULE);
      process.exit(1);
    }
    console.log(`ALL ${browsers.length} BROWSER(S) PASSED!`);
    console.log(RULE);
  }

  main().catch((err) => {
    console.error("Fatal error:", err);
    process.exit(1);
  });
