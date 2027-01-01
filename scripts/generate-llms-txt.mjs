/**
 * generate-llms-txt.mjs
 *
 * Generates llms.txt and llms-full.txt following the llmstxt.org specification:
 * - llms.txt: Built directly from README.md with visual shields stripped, ensuring zero
 *   documentation drift between human and machine indexes.
 * - llms-full.txt: Complete, comprehensive API reference with signatures, parameters, return types,
 *   examples, and a consolidated flat type definitions catalog from docs.json.
 *
 * Usage:
 *   node scripts/generate-llms-txt.mjs
 */

import fs from "fs";
import path from "path";
import vm from "vm";
import zlib from "zlib";
import { createRequire } from "module";
import { fileURLToPath } from "url";
import ts from "typescript";

const require = createRequire(import.meta.url);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, "..");
const docsJsonPath = path.resolve(rootDir, "docs.json");
const packageJsonPath = path.resolve(rootDir, "package.json");
const readmePath = path.resolve(rootDir, "README.md");

let _dfLib = null;
try {
  const distPath = path.resolve(rootDir, "dist/index.js");
  if (fs.existsSync(distPath)) {
    const mod = require(distPath);
    _dfLib = mod.$df || mod.default?.$df || null;
  }
} catch { /* ignore */ }

function _verifyExample(code) {
  if (!code) return { ok: false, error: "Empty example" };
  try {
    const sf = ts.createSourceFile("example.ts", code, ts.ScriptTarget.Latest, true);
    if (sf.parseDiagnostics && sf.parseDiagnostics.length > 0) {
      const msg = ts.flattenDiagnosticMessageText(sf.parseDiagnostics[0].messageText, "\n");
      return { ok: false, error: `TypeScript syntax error: ${msg}` };
    }
    if (!_dfLib) return { ok: true };
    const ctx = vm.createContext({ $df: _dfLib, console: { log: () => { } } });
    let lastVal;
    for (const stmt of sf.statements) {
      const stmtCode = code.slice(stmt.getStart(sf), stmt.end).trim();
      if (stmtCode) lastVal = vm.runInContext(stmtCode, ctx, { timeout: 500 });
    }
    if (lastVal && typeof lastVal === "object" && typeof lastVal.width === "number" && lastVal.width === 0) {
      return { ok: false, error: "Example produced an empty (0-width) DataFrame" };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err?.message || String(err) };
  }
}

const DOCS_BASE_URL = "https://df-script.js.org/docs";

function _getLocalBundleSizeLabel() {
  const distEsmPath = path.resolve(rootDir, "dist/index.mjs");
  if (!fs.existsSync(distEsmPath)) return null;
  const gzipped = zlib.gzipSync(fs.readFileSync(distEsmPath), { level: 9 });
  return `~${Math.round(gzipped.length / 1024)} kB`;
}

async function _getBundleSizeLabel(pkgName = "df-script") {
  try {
    const res = await fetch(`https://bundlephobia.com/api/size?package=${encodeURIComponent(pkgName)}`, {
      signal: AbortSignal.timeout(3000),
    });
    if (res.ok) {
      const data = await res.json();
      if (typeof data?.gzip === "number" && data.gzip > 0) {
        return `${(data.gzip / 1024).toFixed(1)} kB`;
      }
    }
  } catch { /* offline or timeout; fall back to local build */ }
  return _getLocalBundleSizeLabel();
}

export function syncReadmeTables(readmeContent, docs, bundleSizeLabel = _getLocalBundleSizeLabel()) {
  if (!docs?.functions) return readmeContent;
  const groups = [
    {
      heading: "## Functions",
      intro: "The `$df` entry point provides top-level functions to create DataFrames, construct expressions, and parse tabular inputs:",
      summary: "View all <code>$df</code> functions",
      colHeader: "Function",
      prefix: "",
      namePrefix: "$df.",
      match: (k, op) => op?.namespace === "$df" && op?.visibility === "public",
    },
    {
      heading: "## DataFrame Operations",
      intro: "All operations and getters on `DataFrame` in alphabetical order:",
      summary: "View all <code>DataFrame</code> methods &amp; properties",
      colHeader: "Method / Property",
      prefix: "DataFrame.",
      namePrefix: ".",
    },
    {
      heading: "### Standard Expressions",
      summary: "View all <code>StandardExpr</code> methods",
      colHeader: "Method",
      prefix: "StandardExpr.",
      namePrefix: ".",
    },
    {
      heading: "### String Namespace (`.str`)",
      summary: "View all <code>.str</code> methods",
      colHeader: "Method",
      prefix: "StringExpr.",
      namePrefix: ".str.",
    },
    {
      heading: "### Temporal Namespace (`.dt`)",
      summary: "View all <code>.dt</code> methods",
      colHeader: "Method",
      prefix: "TemporalExpr.",
      namePrefix: ".dt.",
    },
    {
      heading: "### Array Namespace (`.arr`)",
      summary: "View all <code>.arr</code> methods",
      colHeader: "Method",
      prefix: "ArrayExpr.",
      namePrefix: ".arr.",
    },
    {
      heading: "### Struct Namespace (`.struct`)",
      summary: "View all <code>.struct</code> methods",
      colHeader: "Method",
      prefix: "StructExpr.",
      namePrefix: ".struct.",
    },
  ];

  let updated = readmeContent.replace(/\r\n/g, "\n");

  if (bundleSizeLabel) {
    updated = updated.replace(
      /(> A |is a |introduces a |\*\*df-script`\*\* \| Yes \| \*\*0\*\* \| \*\*)~?\d+(?:\.\d+)? kB/g,
      `$1${bundleSizeLabel}`
    );
  }

  for (const { heading, intro, summary, colHeader, prefix, namePrefix, match } of groups) {
    const entries = Object.entries(docs.functions)
      .filter(([k, op]) => (match ? match(k, op) : k.startsWith(prefix) && op?.visibility === "public"))
      .sort(([a], [b]) => a.localeCompare(b));
    if (entries.length === 0) continue;

    const rows = entries.map(([k, op]) => {
      const method = prefix ? k.slice(prefix.length) : (k.startsWith(namePrefix) ? k.slice(namePrefix.length) : k);
      const desc = (op.desc || "").split(/\r?\n/)[0].replace(/\|/g, "\\|").trim();
      const mcpCol = op.mcpUri ? `\`${op.mcpUri}\`` : "";
      return `| [**\`${namePrefix}${method}\`**](${op.url ?? `${DOCS_BASE_URL}/${k}`}) | ${desc} | ${mcpCol} |`;
    });

    const headerPart = intro ? `${heading}\n\n${intro}` : heading;
    const detailsBlock = `${headerPart}\n\n<details>\n<summary><strong>${summary}</strong> (${entries.length})</summary>\n\n| ${colHeader} | Description | MCP |\n| :--- | :--- | :--- |\n${rows.join("\n")}\n\n</details>`;
    const escHeader = headerPart.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const escCol = colHeader.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(
      `${escHeader}\\n\\n(?:<details>[\\s\\S]*?<\\/details>\\n?|\\| ${escCol} \\| Description(?: \\| MCP)? \\|\\n\\| :--- \\| :---(?: \\| :---)? \\|\\n(?:\\|.*\\n?)*)`
    );
    updated = updated.replace(regex, detailsBlock + "\n");
  }
  return updated;
}

// ─── 1. Generate llms.txt from README.md ──────────────────────────────────────

export function buildLlmsTxtFromReadme(readmeContent) {
  // Normalize Windows CRLF to LF first
  const normalized = readmeContent.replace(/\r\n/g, "\n");

  // 1. Strip shields / badge images: [![...](...)](...)
  let clean = normalized.replace(/\[\!\[.*?\]\(.*?\)\]\(.*?\)\s*\n?/g, "");

  // 1b. Strip "## Why df-script?" marketing section (AI doesn't need it)
  clean = clean.replace(/## Why df-script\?[\s\S]*?(?=\n## )/g, "");

  // 1c. Unwrap <details>/<summary> tags so llms.txt stays pure Markdown
  clean = clean.replace(/<details>\s*\n<summary>.*?<\/summary>\s*\n+/g, "");
  clean = clean.replace(/\n*<\/details>/g, "");

  // 2. Normalize repeated empty newlines down to max 2
  clean = clean.replace(/\n{3,}/g, "\n\n").trim();

  return clean + "\n";
}

// ─── 2. Generate llms-full.txt ─────────────────────────────────────────────────

export function buildLlmsFullTxt({ pkg, docs, readme = "" }) {
  const lines = [];

  lines.push(`# ${pkg.name} API Reference (v${pkg.version})`);
  lines.push("");
  lines.push(`> ${pkg.description}`);
  lines.push("");
  lines.push("- **License**: MIT (Trent Morris)");
  lines.push("- **npm Package**: [https://www.npmjs.com/package/df-script](https://www.npmjs.com/package/df-script)");
  lines.push("- **Interactive Documentation**: [https://df-script.js.org](https://df-script.js.org)");
  lines.push("- **In-Browser Notebook**: [https://df-script.js.org/notebook](https://df-script.js.org/notebook)");
  lines.push("- **Repository**: [https://github.com/trentamorris/df-script](https://github.com/trentamorris/df-script)");
  lines.push("- **Tests Base URL**: https://github.com/trentamorris/df-script/blob/main/ *(prefix relative `_tests/...` paths below)*");
  lines.push("- **Full LLM Reference (Markdown)**: [llms-full.txt](https://df-script.js.org/llms-full.txt)");
  lines.push("- **Raw API Schema (JSON)**: [docs.json](https://df-script.js.org/docs.json) *(includes full TypeScript source, internal utilities, and tests)*");
  lines.push("");

  for (const heading of ["Installation", "Compatibility"]) {
    const match = readme.match(new RegExp(`(## ${heading}[\\s\\S]*?)(?=\\n---\\s*\\n|\\n## |$)`));
    if (match) {
      lines.push(match[1].trim());
      lines.push("");
    }
  }

  const exampleErrors = [];

  const stripExampleComments = (example) => {
    const text = Array.isArray(example)
      ? example.map((s) => (typeof s === "object" && s !== null ? s.code : s)).join("\n")
      : example;
    const cleaned = text
      .split(/\r?\n/)
      .filter((line) => !/^\s*\/\//.test(line))
      .join("\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    return cleaned;
  };

  const formatOperation = (op, headingLevel = "###", key = "") => {
    const callExpr = op.callExpression || op.name || op.id || key || "Operation";
    let title;
    if (op.namespace === "$df") {
      title = callExpr.startsWith("$df.") ? callExpr : `$df.${callExpr}`;
    } else if (op.namespace === "df") {
      title = callExpr.startsWith("df") ? callExpr : `df${callExpr}`;
    } else if (op.namespace === "$df.col") {
      title = callExpr.startsWith(".") ? `$df.col()${callExpr}` : `$df.${callExpr}`;
    } else if (op.namespace === "Exception") {
      title = callExpr;
    } else {
      title = callExpr;
    }
    title = title.replace(/<.*>$/, "").trim();
    const subHeading = headingLevel + "#";

    lines.push(`${headingLevel} ${title}`);
    lines.push("");
    if (op.desc) {
      lines.push(op.desc);
      lines.push("");
    }
    if (op.url || op.mcpUri || op.tests?.test || op.tests?.["test-d"] || op.tests?.bench) {
      const linkLines = [];
      if (op.url) linkLines.push(`- Docs: ${op.url}`);
      if (op.mcpUri) linkLines.push(`- MCP: ${op.mcpUri}`);
      const githubPrefix = "https://github.com/trentamorris/df-script/blob/main/";
      if (op.tests?.test) {
        const rel = op.tests.test.githubUrl.replace(githubPrefix, "");
        linkLines.push(`- Tests (${op.tests.test.count}): \`${rel}\``);
      }
      if (op.tests?.["test-d"]) {
        const rel = op.tests["test-d"].githubUrl.replace(githubPrefix, "");
        linkLines.push(`- Type Tests (${op.tests["test-d"].count}): \`${rel}\``);
      }
      if (op.tests?.bench) {
        const rel = op.tests.bench.githubUrl.replace(githubPrefix, "");
        linkLines.push(`- Benchmarks (${op.tests.bench.count}): \`${rel}\``);
      }
      if (linkLines.length > 0) {
        lines.push(`${subHeading} Links`);
        lines.push(...linkLines);
        lines.push("");
      }
    }
    if (op.signature || op.signatureDetailed) {
      let sig = (op.signature || op.signatureDetailed).trim();
      const abstractSelectors = {
        FloatDataType: "$df.Float",
        IntegerDataType: "$df.Integer",
        NestedDataType: "$df.Nested",
        NumericDataType: "$df.Numeric",
        SignedIntegerType: "$df.SignedInteger",
        TemporalDataType: "$df.Temporal",
        UnsignedIntegerType: "$df.UnsignedInteger",
      };
      if (op.owner === "DataTypes" && abstractSelectors[op.symbol]) {
        sig = `abstract class ${op.symbol} // Selector: $df.col(${abstractSelectors[op.symbol]})`;
      }
      if (op.namespace === "$df.col" && sig.endsWith(")")) {
        sig += ": ColumnExpr";
      }
      lines.push(`${subHeading} Signature`);
      lines.push("```typescript");
      lines.push(sig);
      lines.push("```");
      lines.push("");
    }
    if (op.params && op.params.length > 0) {
      lines.push(`${subHeading} Parameters`);
      for (const p of op.params) {
        const opt = p.optional ? ", optional" : "";
        const dflt = p.default !== undefined ? `, default: ${p.default}` : "";
        const pType = p.type || op.typeTree?.[p.name.replace(/^\[|\]$/g, "").replace(/^\.\.\./, "").trim()]?.type || "any";
        lines.push(`- \`${p.name}\` (${pType}${opt}${dflt}): ${p.desc || ""}`);
      }
      lines.push("");
    }
    if (op.notes && op.notes.length > 0) {
      lines.push(`${subHeading} Notes`);
      for (const note of op.notes) {
        lines.push(`- ${note}`);
      }
      lines.push("");
    }
    if (op.examples && op.examples.length > 0) {
      const cleanedExamples = op.examples.map(stripExampleComments).filter(Boolean);
      if (cleanedExamples.length > 0) {
        lines.push(`${subHeading} Examples`);
        for (let i = 0; i < cleanedExamples.length; i++) {
          const ex = cleanedExamples[i];
          const check = _verifyExample(ex);
          if (!check.ok) {
            exampleErrors.push({ title, index: i, error: check.error, code: ex });
          }
          lines.push("```typescript");
          lines.push(ex);
          lines.push("```");
          lines.push("");
        }
      }
    }
    lines.push("---");
    lines.push("");
  };

  // Partition public functions from docs.json by namespace
  const topLevel = [];
  const dataframe = [];
  const groupedData = [];
  const colExprGroups = {
    StandardExpr: [],
    StringExpr: [],
    TemporalExpr: [],
    ArrayExpr: [],
    StructExpr: [],
  };
  const dataTypes = [];
  const exceptions = [];

  if (docs.functions) {
    for (const [key, op] of Object.entries(docs.functions)) {
      if (!op || op.visibility !== "public") continue;
      if (op.namespace === "$df") {
        topLevel.push(op);
      } else if (key.startsWith("GroupedData.")) {
        groupedData.push(op);
      } else if (op.namespace === "df") {
        dataframe.push(op);
      } else if (op.namespace === "$df.col") {
        const groupKey = key.split(".")[0];
        if (!colExprGroups[groupKey]) colExprGroups[groupKey] = [];
        colExprGroups[groupKey].push(op);
      } else if (op.namespace === "Exception") {
        exceptions.push(op);
      } else if (key.startsWith("DataTypes.") || !op.namespace) {
        dataTypes.push(op);
      }
    }
  }

  // 1. Top-Level Functions
  if (topLevel.length > 0) {
    lines.push("## Top-Level Functions ($df)");
    lines.push("");
    for (const op of topLevel) formatOperation(op, "###");
  }

  // 2. DataFrame API
  if (dataframe.length > 0) {
    lines.push("## DataFrame API (df)");
    lines.push("");
    for (const op of dataframe) formatOperation(op, "###");
  }

  // 2b. GroupedData API
  if (groupedData.length > 0) {
    lines.push("## GroupedData API (df.groupBy(...))");
    lines.push("");
    lines.push("> Returned by `df.groupBy(...)` and `df.groupByDynamic(...)`. Also exposes delegated aggregation shorthands (`sum`, `mean`, `min`, `max`, `count`, `first`, `last`, `std`, `variance`, `median`, `nUnique`, etc.).");
    lines.push("");
    for (const op of groupedData) formatOperation(op, "###");
  }

  // 3. Column Expression API
  const colGroupLabels = {
    StandardExpr: "Core Expressions ($df.col)",
    StringExpr: "String Namespace ($df.col().str)",
    TemporalExpr: "DateTime Namespace ($df.col().dt)",
    ArrayExpr: "Array Namespace ($df.col().arr)",
    StructExpr: "Struct Namespace ($df.col().struct)",
  };
  const hasColExprs = Object.values(colExprGroups).some((arr) => arr.length > 0);
  if (hasColExprs) {
    lines.push("## Column Expression API");
    lines.push("");
    for (const [groupKey, ops] of Object.entries(colExprGroups)) {
      if (ops.length === 0) continue;
      lines.push(`### ${colGroupLabels[groupKey] || groupKey}`);
      lines.push("");
      for (const op of ops) formatOperation(op, "####");
    }
  }

  // 4. Data Types
  if (dataTypes.length > 0) {
    lines.push("## Data Types");
    lines.push("");
    lines.push("> Shorthand constants/factories on `$df`: `$df.Int8`, `$df.Int16`, `$df.Int32`, `$df.Int64`, `$df.UInt8`, `$df.UInt16`, `$df.UInt32`, `$df.UInt64`, `$df.Float32`, `$df.Float64`, `$df.Boolean`, `$df.Utf8`, `$df.Binary`, `$df.Date`, `$df.Datetime`, `$df.Time`, `$df.Duration`, `$df.Decimal`, `$df.Array`, `$df.Struct`, `$df.Object`, `$df.Null`.");
    lines.push("> Category selectors on `$df` (for `$df.col(...)` / `df.select(...)`): `$df.Numeric`, `$df.Integer`, `$df.SignedInteger`, `$df.UnsignedInteger`, `$df.Float`, `$df.Temporal`, `$df.Nested`.");
    lines.push("");
    for (const op of dataTypes) formatOperation(op, "###");
  }

  // 5. Exceptions
  if (exceptions.length > 0) {
    lines.push("## Exceptions");
    lines.push("");
    for (const op of exceptions) formatOperation(op, "###");
  }

  // 6. Flat Types Dictionary (public & transitively reachable from public APIs only)
  if (docs.types && Object.keys(docs.types).length > 0) {
    const reachableTypes = new Set();
    const queue = [];
    const addTypeRefs = (text) => {
      if (!text) return;
      const ids = String(text).match(/\b[A-Za-z_][A-Za-z0-9_]*\b/g) || [];
      for (const id of ids) {
        if (docs.types[id] && !reachableTypes.has(id)) {
          reachableTypes.add(id);
          queue.push(id);
        }
      }
    };

    for (const op of [...topLevel, ...dataframe, ...Object.values(colExprGroups).flat(), ...dataTypes, ...exceptions]) {
      addTypeRefs(op.signature);
      addTypeRefs(op.signatureDetailed);
      addTypeRefs(op.returns);
      if (Array.isArray(op.params)) {
        for (const p of op.params) addTypeRefs(p.type);
      }
    }

    const _isAllInternalInterface = (sig) => {
      const m = sig?.match(/^(export\s+interface\s+[^{]+)\{([\s\S]*)\}$/);
      if (!m) return null;
      const memberLines = m[2]
        .split(/\r?\n/)
        .map(l => l.trim())
        .filter(l => l && !l.startsWith("/**") && !l.startsWith("*") && !l.startsWith("*/") && !l.startsWith("//"));
      return memberLines.length > 0 && memberLines.every(l => /^_/.test(l)) ? m[1] : null;
    };

    while (queue.length > 0) {
      const curr = queue.shift();
      const entry = docs.types[curr];
      if (!entry || _isAllInternalInterface(entry.signature)) continue;
      const deps = entry.dependencies?.types || [];
      for (const dep of deps) {
        if (docs.types[dep] && !reachableTypes.has(dep)) {
          reachableTypes.add(dep);
          queue.push(dep);
        }
      }
    }

    const publicTypes = Object.entries(docs.types).filter(
      ([typeName, t]) => (!t.visibility || t.visibility === "public") && reachableTypes.has(typeName)
    );
    if (publicTypes.length > 0) {
      lines.push("## Type Definitions");
      lines.push("");
      for (const [typeName, typeDef] of publicTypes) {
        lines.push(`### ${typeName}`);
        lines.push("```typescript");
        let sig = typeDef.signature;
        const internalPrefix = _isAllInternalInterface(sig);
        if (internalPrefix) {
          sig = `${internalPrefix}{ /* internal */ }`;
        }
        lines.push(sig);
        lines.push("```");
        lines.push("");
      }
    }
  }

  if (exampleErrors.length > 0) {
    console.error(`❌ llms-full.txt example validation failed (${exampleErrors.length} invalid example(s)):`);
    for (const e of exampleErrors) {
      console.error(`  - ${e.title}[${e.index}]: ${e.error}`);
    }
    throw new Error(`llms-full.txt generation aborted due to ${exampleErrors.length} invalid example(s).`);
  }

  return lines.join("\n");
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  if (!fs.existsSync(docsJsonPath)) {
    console.error(`Error: docs.json not found at ${docsJsonPath}. Run extract-docs first.`);
    process.exit(1);
  }

  console.log("Reading repository artifacts (package.json, docs.json, README.md)...");
  const pkg = JSON.parse(fs.readFileSync(packageJsonPath, "utf-8"));
  const docs = JSON.parse(fs.readFileSync(docsJsonPath, "utf-8"));
  const rawReadme = fs.readFileSync(readmePath, "utf-8");
  const bundleSizeLabel = await _getBundleSizeLabel(pkg.name);
  const readmeContent = syncReadmeTables(rawReadme, docs, bundleSizeLabel);
  if (readmeContent !== rawReadme.replace(/\r\n/g, "\n")) {
    fs.writeFileSync(readmePath, readmeContent, "utf-8");
    console.log("✓ Synced API tables in README.md from docs.json");
  }

  // 1. Build llms.txt directly from README.md (shields stripped)
  const llmsTxt = buildLlmsTxtFromReadme(readmeContent);
  const llmsFullTxt = buildLlmsFullTxt({ pkg, docs, readme: readmeContent });
  // 2. Write to df-script root
  const llmsTxtDest = path.resolve(rootDir, "llms.txt");
  const llmsFullTxtDest = path.resolve(rootDir, "llms-full.txt");
  fs.writeFileSync(llmsTxtDest, llmsTxt, "utf-8");
  fs.writeFileSync(llmsFullTxtDest, llmsFullTxt, "utf-8");
  console.log(`✓ Generated ${path.relative(rootDir, llmsTxtDest)} (from README.md)`);
  console.log(`✓ Generated ${path.relative(rootDir, llmsFullTxtDest)}`);

  const strippedDocs = structuredClone(docs);
  if (strippedDocs.functions) {
    for (const fn of Object.values(strippedDocs.functions)) {
      if (fn?.tests) {
        for (const suite of Object.values(fn.tests)) {
          if (suite && typeof suite === "object") delete suite.cases;
        }
      }
    }
  }
  const strippedDocsJson = JSON.stringify(strippedDocs, null, 2) + "\n";

  const websitePublicDir = path.resolve(rootDir, "../df-script-website/public");
  if (fs.existsSync(websitePublicDir)) {
    fs.writeFileSync(path.join(websitePublicDir, "docs.json"), strippedDocsJson, "utf-8");
    fs.writeFileSync(path.join(websitePublicDir, "llms.txt"), llmsTxt, "utf-8");
    fs.writeFileSync(path.join(websitePublicDir, "llms-full.txt"), llmsFullTxt, "utf-8");
    console.log("✓ Copied docs.json (stripped test cases), llms.txt, and llms-full.txt to df-script-website/public/");
  }

  const mcpDir = path.resolve(rootDir, "../df-script-mcp");
  const mcpSrcDir = path.join(mcpDir, "src");
  const docsTypesPath = path.resolve(rootDir, "scripts/docs.types.ts");
  if (fs.existsSync(mcpSrcDir) && fs.existsSync(docsTypesPath)) {
    fs.copyFileSync(docsTypesPath, path.join(mcpSrcDir, "docs.types.ts"));
    fs.writeFileSync(path.join(mcpDir, "docs.json"), strippedDocsJson, "utf-8");
    console.log("✓ Synced scripts/docs.types.ts and docs.json to df-script-mcp/");
  }

  console.log("Done.");
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  main();
}
