/**
 * Detects internal runtime exports in `src/` that are not referenced anywhere else in `src/`.
 *
 * Skips public entry points, type-only files, and DataType/Exception definitions to avoid false positives.
 *
 * Run with: node scripts/_tests/unused-exports.test.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "../..");
const srcDir = path.join(rootDir, "src");

const SKIP_FILES = new Set([
    "index.ts",
    "api.ts",
    "types.ts",
    "dataTypes.ts",
    "exceptions.ts",
]);

const PUBLIC_CLASSES = new Set([
    "StringExprNamespace",
    "StructExprNamespace",
    "DateTimeExprNamespace",
    "WhenThenChain",
    "WhenThen",
]);

function _collectSourceFiles(dir, out = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            _collectSourceFiles(full, out);
        } else if (entry.name.endsWith(".ts")) {
            out.push(full);
        }
    }
    return out;
}

const srcFiles = _collectSourceFiles(srcDir);
const contents = new Map(srcFiles.map(f => [f, fs.readFileSync(f, "utf8")]));
const exportsList = [];

for (const [file, text] of contents) {
    if (SKIP_FILES.has(path.basename(file))) continue;
    const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);

    for (const stmt of sf.statements) {
        if (!stmt.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)) continue;
        if (ts.isFunctionDeclaration(stmt) || ts.isClassDeclaration(stmt)) {
            if (stmt.name) exportsList.push({ file, name: stmt.name.text });
        } else if (ts.isVariableStatement(stmt)) {
            for (const decl of stmt.declarationList.declarations) {
                exportsList.push({ file, name: decl.name.getText() });
            }
        }
    }
}

const unused = [];
for (const { file, name } of exportsList) {
    if (PUBLIC_CLASSES.has(name)) continue;
    const re = new RegExp(`\\b${name}\\b`);
    let used = false;
    for (const [otherFile, text] of contents) {
        if (otherFile === file || path.basename(otherFile) === "index.ts") continue;
        if (re.test(text)) {
            used = true;
            break;
        }
    }
    if (!used) {
        unused.push(`${path.relative(rootDir, file).replace(/\\/g, "/")}: ${name}`);
    }
}

console.log(`Scanned ${exportsList.length} internal runtime exports across ${srcFiles.length} src/ files.`);
if (unused.length > 0) {
    console.log(`\nUnused exports (${unused.length}):`);
    for (const line of unused) console.log(`  - ${line}`);
    process.exit(1);
}

console.log("PASS: No unused internal runtime exports found.");
