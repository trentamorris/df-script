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
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, "..");
const docsJsonPath = path.resolve(rootDir, "docs.json");
const packageJsonPath = path.resolve(rootDir, "package.json");
const readmePath = path.resolve(rootDir, "README.md");

// ─── 1. Generate llms.txt from README.md ──────────────────────────────────────

export function buildLlmsTxtFromReadme(readmeContent) {
  // Normalize Windows CRLF to LF first
  const normalized = readmeContent.replace(/\r\n/g, "\n");

  // 1. Strip shields / badge images: [![...](...)](...)
  let clean = normalized.replace(/\[\!\[.*?\]\(.*?\)\]\(.*?\)\s*\n?/g, "");

  // 1b. Strip "## Why df-script?" marketing section (AI doesn't need it)
  clean = clean.replace(/## Why df-script\?[\s\S]*?(?=\n---\s*\n|\n## )/g, "");

  // 2. Normalize repeated empty newlines down to max 2
  clean = clean.replace(/\n{3,}/g, "\n\n").trim();

  return clean + "\n";
}

// ─── 2. Generate llms-full.txt ─────────────────────────────────────────────────

export function buildLlmsFullTxt({ pkg, docs }) {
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
  lines.push("- **Full LLM Reference (Markdown)**: [llms-full.txt](https://df-script.js.org/llms-full.txt)");
  lines.push("- **Raw API Schema (JSON)**: [docs.json](https://df-script.js.org/docs.json)");
  lines.push("");

  const stripExampleComments = (example) => {
    const text = Array.isArray(example)
      ? example.map((s) => (typeof s === "object" && s !== null ? s.code : s)).join("\n")
      : example;
    return text
      .split(/\r?\n/)
      .filter((line) => !/^\s*\/\//.test(line))
      .join("\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  };

  const formatOperation = (op, headingLevel = "##", key = "") => {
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
    if (op.signatureDetailed || op.signature) {
      lines.push(`${subHeading} Signature`);
      lines.push("```typescript");
      lines.push(op.signatureDetailed || op.signature);
      lines.push("```");
      lines.push("");
    }
    if (op.params && op.params.length > 0) {
      lines.push(`${subHeading} Parameters`);
      for (const p of op.params) {
        const opt = p.optional ? ", optional" : "";
        const dflt = p.default !== undefined ? `, default: ${p.default}` : "";
        lines.push(`- \`${p.name}\` (${p.type || "any"}${opt}${dflt}): ${p.desc || ""}`);
      }
      lines.push("");
    }
    if (op.returns) {
      lines.push(`${subHeading} Returns: \`${op.returns}\``);
      lines.push("");
    }
    if (op.examples && op.examples.length > 0) {
      const cleanedExamples = op.examples.map(stripExampleComments).filter(Boolean);
      if (cleanedExamples.length > 0) {
        lines.push(`${subHeading} Examples`);
        lines.push("```typescript");
        lines.push(cleanedExamples.join("\n\n"));
        lines.push("```");
        lines.push("");
      }
    }
    lines.push("---");
    lines.push("");
  };

  // Partition public functions from docs.json by namespace
  const topLevel = [];
  const dataframe = [];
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
    lines.push("# Top-Level Functions ($df)");
    lines.push("");
    for (const op of topLevel) formatOperation(op, "##");
  }

  // 2. DataFrame API
  if (dataframe.length > 0) {
    lines.push("# DataFrame API (df)");
    lines.push("");
    for (const op of dataframe) formatOperation(op, "##");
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
    lines.push("# Column Expression API");
    lines.push("");
    for (const [groupKey, ops] of Object.entries(colExprGroups)) {
      if (ops.length === 0) continue;
      lines.push(`## ${colGroupLabels[groupKey] || groupKey}`);
      lines.push("");
      for (const op of ops) formatOperation(op, "###");
    }
  }

  // 4. Data Types
  if (dataTypes.length > 0) {
    lines.push("# Data Types");
    lines.push("");
    for (const op of dataTypes) formatOperation(op, "##");
  }

  // 5. Exceptions
  if (exceptions.length > 0) {
    lines.push("# Exceptions");
    lines.push("");
    for (const op of exceptions) formatOperation(op, "##");
  }

  // 6. Flat Types Dictionary (public only)
  if (docs.types && Object.keys(docs.types).length > 0) {
    const publicTypes = Object.entries(docs.types).filter(([, t]) => !t.visibility || t.visibility === "public");
    if (publicTypes.length > 0) {
      lines.push("# Type Definitions");
      lines.push("");
      for (const [typeName, typeDef] of publicTypes) {
        lines.push(`## ${typeName}`);
        lines.push("```typescript");
        lines.push(typeDef.signature);
        lines.push("```");
        lines.push("");
      }
    }
  }

  return lines.join("\n");
}

// ─── Main ─────────────────────────────────────────────────────────────────────

function main() {
  if (!fs.existsSync(docsJsonPath)) {
    console.error(`Error: docs.json not found at ${docsJsonPath}. Run extract-docs first.`);
    process.exit(1);
  }

  console.log("Reading repository artifacts (package.json, docs.json, README.md)...");
  const pkg = JSON.parse(fs.readFileSync(packageJsonPath, "utf-8"));
  const docs = JSON.parse(fs.readFileSync(docsJsonPath, "utf-8"));
  const readmeContent = fs.readFileSync(readmePath, "utf-8");

  function buildLlmsDevTxt({ pkg, docs }) {
    const lines = [
      `# ${pkg.name} v${pkg.version} — Developer & AI Reference`,
      "",
      "> Full internal reference including source `code`, `utils`, `types`, and call-graph pointers.",
      ""
    ];

    const emitSection = (title, map) => {
      if (!map || typeof map !== "object") return;
      lines.push(`## ${title}`, "");
      for (const [name, entry] of Object.entries(map)) {
        if (!entry || typeof entry !== "object") continue;
        const loc = entry.filePath ? ` (${entry.filePath}${entry.lineStart ? `#L${entry.lineStart}-L${entry.lineEnd}` : ""})` : "";
        lines.push(`### ${name}${loc}`);
        if (entry.signature) lines.push("```ts", entry.signature, "```");
        if (entry.types?.length) lines.push(`- **Types**: ${entry.types.join(", ")}`);
        if (entry.utils?.length) lines.push(`- **Utils**: ${entry.utils.join(", ")}`);
        if (entry.code) lines.push("```ts", entry.code, "```");
        lines.push("");
      }
    };

    emitSection("Functions", docs.functions);
    emitSection("DataFrame", docs.dataframe);
    if (docs.columnExpressions) {
      for (const [sub, map] of Object.entries(docs.columnExpressions)) {
        emitSection(`ColumnExpressions: ${sub}`, map);
      }
    }
    emitSection("DataTypes", docs.datatypes);
    emitSection("Exceptions", docs.exceptions);
    emitSection("Utils", docs.utils);
    emitSection("Types", docs.types);

    return lines.join("\n");
  }

  // 1. Build llms.txt directly from README.md (shields stripped)
  const llmsTxt = buildLlmsTxtFromReadme(readmeContent);
  const llmsFullTxt = buildLlmsFullTxt({ pkg, docs });
  // 2. Write to df-script root
  const llmsTxtDest = path.resolve(rootDir, "llms.txt");
  const llmsFullTxtDest = path.resolve(rootDir, "llms-full.txt");
  fs.writeFileSync(llmsTxtDest, llmsTxt, "utf-8");
  fs.writeFileSync(llmsFullTxtDest, llmsFullTxt, "utf-8");
  console.log(`✓ Generated ${path.relative(rootDir, llmsTxtDest)} (from README.md)`);
  console.log(`✓ Generated ${path.relative(rootDir, llmsFullTxtDest)}`);

  const websitePublicDir = path.resolve(rootDir, "../df-script-website/public");
  if (fs.existsSync(websitePublicDir)) {
    fs.copyFileSync(path.resolve(rootDir, "docs.json"), path.join(websitePublicDir, "docs.json"));
    fs.writeFileSync(path.join(websitePublicDir, "llms.txt"), llmsTxt, "utf-8");
    fs.writeFileSync(path.join(websitePublicDir, "llms-full.txt"), llmsFullTxt, "utf-8");
    console.log("✓ Copied docs.json, llms.txt, and llms-full.txt to df-script-website/public/");
  }

  console.log("Done.");
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  main();
}
