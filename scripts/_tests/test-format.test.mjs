/**
 * Strict uniformity validator for `_tests/` `.test.ts`, `.test-d.ts`, and `.bench.ts` files.
 *
 * Enforces:
 * - No top-level `console.log()` calls (the runner owns output).
 * - `.test.ts`: `test("Description", () => { ... })` at column 0, unnumbered, no redundant JSDoc above `test()`.
 * - `.test-d.ts`: `testType("Description", () => { ... })` at column 0, unnumbered, no redundant JSDoc above `testType()`.
 * - `.bench.ts`: `benchCompare(...)` / `bench(...)` at column 0 (or inside `const results = [...]`), unnumbered, no redundant JSDoc.
 * - No duplicating shared `_tests/testHelper.ts` / `_tests/testTypeHelper.ts` helpers.
 * - Top-level helper functions must start with `_` and appear before the first test/bench (highlighted as info).
 *
 * Run with: node scripts/_tests/test-format.test.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "../..");
const testsDir = path.join(rootDir, "_tests");

const SHARED_TEST_HELPERS = new Set([
    "assert",
    "assertEqual",
    "assertApproxEqual",
    "assertDeepEqual",
    "assertThrows",
    "test",
    "testType",
    "runCase",
    "runSuiteList",
]);

const SUITE_CONFIG = [
    { ext: ".test.ts", fnNames: ["test"], label: ".test.ts" },
    { ext: ".test-d.ts", fnNames: ["testType"], label: ".test-d.ts" },
    { ext: ".bench.ts", fnNames: ["benchCompare", "bench"], label: ".bench.ts" },
];

const _LEADING_NUM_RE = /^\d+[a-z]?\.\s+/;

function _collectTestFiles(dir, out = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            _collectTestFiles(full, out);
        } else if (SUITE_CONFIG.some(c => entry.name.endsWith(c.ext))) {
            out.push(full);
        }
    }
    return out;
}

function _lineOf(sf, pos) {
    return sf.getLineAndCharacterOfPosition(pos).line + 1;
}

function _getHelperName(stmt) {
    if (ts.isFunctionDeclaration(stmt)) return stmt.name?.text ?? "<anonymous>";
    if (!ts.isVariableStatement(stmt)) return null;
    for (const decl of stmt.declarationList.declarations) {
        if (decl.initializer && (ts.isArrowFunction(decl.initializer) || ts.isFunctionExpression(decl.initializer))) {
            return decl.name.getText();
        }
    }
    return null;
}

function _isConsoleLog(stmt) {
    return (
        ts.isExpressionStatement(stmt) &&
        ts.isCallExpression(stmt.expression) &&
        ts.isPropertyAccessExpression(stmt.expression.expression) &&
        ts.isIdentifier(stmt.expression.expression.expression) &&
        stmt.expression.expression.expression.text === "console" &&
        stmt.expression.expression.name.text === "log"
    );
}

function _checkTitle(sf, relPath, call, issues) {
    const fnName = call.expression.text;
    const firstArg = call.arguments[0];
    if (!firstArg || !ts.isStringLiteralLike(firstArg)) {
        issues.push(`${relPath}:${_lineOf(sf, call.getStart(sf))}: ${fnName}() title must be a string literal`);
        return;
    }
    if (_LEADING_NUM_RE.test(firstArg.text)) {
        issues.push(`${relPath}:${_lineOf(sf, firstArg.getStart(sf))}: ${fnName}() title "${firstArg.text}" should not have a leading number`);
    }
}

function _checkHelper(sf, relPath, stmt, name, hasTests, displayFn, issues, warnings) {
    const line = _lineOf(sf, stmt.getStart(sf));
    if (SHARED_TEST_HELPERS.has(name)) {
        issues.push(`${relPath}:${line}: local "${name}" duplicates shared test helper — import and reuse it`);
    } else if (!name.startsWith("_")) {
        issues.push(`${relPath}:${line}: top-level helper "${name}" must start with "_"`);
    } else if (hasTests) {
        issues.push(`${relPath}:${line}: top-level helper "${name}" must be declared at the top before the first ${displayFn}()`);
    } else {
        warnings.push(`${relPath}:${line}: local helper "${name}"`);
    }
}

function _checkTestFile(sf, relPath, text, allowed, issues, warnings) {
    const displayFn = allowed[0];
    let testCount = 0;

    for (const stmt of sf.statements) {
        if (_isConsoleLog(stmt)) {
            issues.push(`${relPath}:${_lineOf(sf, stmt.getStart(sf))}: top-level console.log() is not allowed — let the runner print output`);
            continue;
        }
        const helperName = _getHelperName(stmt);
        if (helperName) {
            _checkHelper(sf, relPath, stmt, helperName, testCount > 0, displayFn, issues, warnings);
            continue;
        }
        if (ts.isVariableStatement(stmt)) {
            for (const decl of stmt.declarationList.declarations) {
                if (!decl.initializer || !ts.isArrayLiteralExpression(decl.initializer)) continue;
                for (const el of decl.initializer.elements) {
                    if (ts.isCallExpression(el) && ts.isIdentifier(el.expression) && allowed.includes(el.expression.text)) {
                        testCount++;
                        _checkTitle(sf, relPath, el, issues);
                    }
                }
            }
            continue;
        }
        if (
            ts.isExpressionStatement(stmt) &&
            ts.isCallExpression(stmt.expression) &&
            ts.isIdentifier(stmt.expression.expression) &&
            allowed.includes(stmt.expression.expression.text)
        ) {
            const matchedFn = stmt.expression.expression.text;
            testCount++;
            const pos = sf.getLineAndCharacterOfPosition(stmt.getStart(sf));
            if (pos.character !== 0) {
                issues.push(`${relPath}:${pos.line + 1}: ${matchedFn}() must start at column 0 (not indented)`);
            }
            const leading = ts.getLeadingCommentRanges(text, stmt.getFullStart()) ?? [];
            const lastJsDoc = [...leading].reverse().find(c => text.slice(c.pos, c.end).startsWith("/**"));
            if (lastJsDoc) {
                issues.push(`${relPath}:${_lineOf(sf, lastJsDoc.pos)}: redundant JSDoc comment above ${matchedFn}() — use the ${matchedFn}() title instead`);
            }
            _checkTitle(sf, relPath, stmt.expression, issues);
        }
    }

    if (testCount === 0) {
        issues.push(`${relPath}:1: no ${displayFn}() blocks found`);
    }
}

const files = _collectTestFiles(testsDir).sort();
const issuesByLabel = Object.fromEntries(SUITE_CONFIG.map(c => [c.label, []]));
const helperWarnings = [];

for (const file of files) {
    const cfg = SUITE_CONFIG.find(c => file.endsWith(c.ext));
    const text = fs.readFileSync(file, "utf8");
    const relPath = path.relative(rootDir, file).replace(/\\/g, "/");
    const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
    _checkTestFile(sf, relPath, text, cfg.fnNames, issuesByLabel[cfg.label], helperWarnings);
}

const allIssues = SUITE_CONFIG.flatMap(c => issuesByLabel[c.label]);
console.log(`Checked ${files.length} test files under _tests/`);
for (const c of SUITE_CONFIG) {
    console.log(`  ${c.label.padEnd(10)} issues: ${issuesByLabel[c.label].length}`);
}
if (helperWarnings.length > 0) {
    console.log(`  local helpers (info): ${helperWarnings.length}`);
    for (const line of helperWarnings) console.log(`    [helper] ${line}`);
}

if (allIssues.length > 0) {
    console.log("\nViolations (first 50):");
    for (const line of allIssues.slice(0, 50)) console.log(`  - ${line}`);
    if (allIssues.length > 50) console.log(`  ... and ${allIssues.length - 50} more`);
    process.exit(1);
}

console.log("\nPASS: All test files follow the strict format.");
