/**
 * extract-docs.mjs
 *
 * Uses the TypeScript Compiler API (ts.createProgram + ts.TypeChecker) to extract
 * JSDoc comments, resolved type trees, and validated examples into docs.json.
 *
 * Usage:
 *   node scripts/extract-docs.mjs
 *   node scripts/extract-docs.mjs --out ./docs.json
 */

import ts from "typescript";
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath, pathToFileURL } from "url";

process.env.TZ = "UTC";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const srcDir = path.resolve(rootDir, "src");
const docExamplesPath = path.resolve(rootDir, "doc-examples.ts");

const OPAQUE_TYPES = new Set([
  "Date", "RegExp", "Map", "Set", "WeakMap", "WeakSet", "Promise", "Error",
  "Function", "Array", "ReadonlyArray", "Uint8Array", "Int32Array", "Float64Array",
  "DataFrame", "GroupedData", "ColumnExpression", "Series"
]);

const ID_RE = /\b[A-Za-z_$][\w$]*\b/g;
const CALL_RE = /\b([A-Za-z_$][\w$]*)\s*\(/g;
const PARAM_RE = /^@param\s+(?:\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}\s+)?(\[[^\]]+\]|[a-zA-Z0-9_$.?]+)(?:\s+(.*))?/;
const RETURNS_RE = /^@returns\s+(?:\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}\s*)?(.*)/;
const DOCS_URL_PREFIX = "https://df-script.js.org/docs/";
const MCP_URI_PREFIX = "df-script://docs/";
const docLinks = (slug, isPublic = true) => isPublic ? { url: `${DOCS_URL_PREFIX}${slug}`, mcpUri: `${MCP_URI_PREFIX}${slug}` } : {};
const baseMeta = (slug, filePath, lines, exported, isPublic) => ({
  ...docLinks(slug, isPublic),
  filePath, ...lines, exported,
  visibility: isPublic ? "public" : "internal"
});
const readTag = (raw, tag, pattern = "([a-zA-Z0-9_$.]+)") => raw.match(new RegExp(`@${tag}\\s+${pattern}`))?.[1].trim() || null;

// ─── Small Utilities ─────────────────────────────────────────────────────────

const normWS = (s) => s.replace(/\s+/g, " ").trim();
const cleanParamName = (n) => (n ? n.replace(/^\[|\]$/g, "").replace(/^\.\.\./, "").trim() : "");
const safeJson = (v) => { try { return JSON.stringify(v); } catch { return String(v); } };
const isDataFrame = (v) => Boolean(v && typeof v === "object" && typeof v.toDicts === "function" && Array.isArray(v.columns));

const compact = (obj) =>
  Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined && v !== "" && (!Array.isArray(v) || v.length)));

const sortDeep = (v) =>
  Array.isArray(v) ? v.map(sortDeep)
    : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sortDeep(v[k])]))
      : v;

const walkFiles = (dir, predicate) =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir, { recursive: true }).filter(predicate).map(f => path.join(dir, f))
    : [];

const getLines = (node, sf) => ({
  lineStart: sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1,
  lineEnd: sf.getLineAndCharacterOfPosition(node.getEnd()).line + 1
});

// ─── Loaders (dist/ & doc-examples.ts) ───────────────────────────────────────

let _distModule = null;
for (const rel of ["dist/index.mjs", "dist/index.js"]) {
  const candidate = path.resolve(rootDir, rel);
  if (fs.existsSync(candidate)) {
    try {
      _distModule = await import(pathToFileURL(candidate).href);
      break;
    } catch { /* try next */ }
  }
}

function loadDocExamples() {
  if (!fs.existsSync(docExamplesPath)) return {};
  try {
    const content = fs.readFileSync(docExamplesPath, "utf-8");
    const { outputText } = ts.transpileModule(content, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
    });
    const exportsObj = {};
    vm.runInNewContext(outputText, { exports: exportsObj, module: { exports: exportsObj } });
    return exportsObj.DOC_EXAMPLES || {};
  } catch (e) {
    console.warn(`[extract-docs] Failed to load doc-examples.ts: ${e?.message || e}`);
    return {};
  }
}

const docExamples = loadDocExamples();

const getDocExample = (key, linePrefix = "") =>
  docExamples[key]
    ? docExamples[key].replace(/^[ \t]*\*[ \t]?/gm, "").split("\n").map(l => linePrefix + l.trimEnd()).join("\n")
    : "";

// ─── TypeScript Program Setup ────────────────────────────────────────────────

function createProjectProgram() {
  const configPath = ts.findConfigFile(rootDir, ts.sys.fileExists, "tsconfig.json");
  let fileNames = [];
  let options = { target: ts.ScriptTarget.Latest, moduleResolution: ts.ModuleResolutionKind.NodeNext };

  if (configPath) {
    const { config } = ts.readConfigFile(configPath, ts.sys.readFile);
    const parsed = ts.parseJsonConfigFileContent(config, ts.sys, path.dirname(configPath));
    fileNames = parsed.fileNames.filter(f => path.resolve(f).startsWith(srcDir) && !f.endsWith(".d.ts"));
    options = { ...parsed.options, noEmit: true };
  } else {
    fileNames = walkFiles(srcDir, f => f.endsWith(".ts") && !f.endsWith(".d.ts"));
  }

  const program = ts.createProgram(fileNames, options);
  return { program, checker: program.getTypeChecker(), fileNames };
}

// ─── DataFrame Table Formatter ───────────────────────────────────────────────

const formatDf = (df) => formatDataFrameTable({ _columns: df.toDict(), height: df.height });

export function formatDataFrameTable(
  df,
  { maxRows = 10, maxCols = 10, maxWidth = 32, showShape = true, justifyContent = "left" } = {}
) {
  const cols = df._columns;
  const allCols = Object.keys(cols);
  const lines = showShape ? [`shape: (${df.height}, ${allCols.length})`] : [];
  if (!allCols.length) return lines.join("\n");

  const sliceMid = (n, limit, mapFn, ell) => {
    if (!Number.isFinite(limit) || n <= limit) return Array.from({ length: n }, (_, i) => mapFn(i));
    const head = Math.ceil(limit / 2);
    const tail = Math.floor(limit / 2);
    return [...Array.from({ length: head }, (_, i) => mapFn(i)), ell, ...Array.from({ length: tail }, (_, i) => mapFn(n - tail + i))];
  };

  const fmtCell = (val) => {
    const s =
      val === null ? "null"
        : val === undefined ? "undefined"
          : val instanceof Date || Object.prototype.toString.call(val) === "[object Date]" ? val.toISOString()
            : typeof val === "object" ? safeJson(val) : String(val);
    return Number.isFinite(maxWidth) && maxWidth >= 3 && s.length > maxWidth ? s.slice(0, maxWidth - 3) + "..." : s;
  };

  const pad = (t, w) => {
    const d = w - t.length;
    if (d <= 0) return t;
    if (justifyContent === "right") return " ".repeat(d) + t;
    if (justifyContent === "center") return " ".repeat(Math.floor(d / 2)) + t + " ".repeat(Math.ceil(d / 2));
    return t + " ".repeat(d);
  };

  const dispCols = sliceMid(allCols.length, maxCols, i => allCols[i], "...");
  const rowIdxs = sliceMid(df.height, maxRows, i => i, -1);
  const widths = dispCols.map(c => c.length);
  const grid = rowIdxs.map(r =>
    dispCols.map((c, ci) => {
      const cell = r === -1 || c === "..." ? "..." : fmtCell(cols[c][r]);
      if (cell.length > widths[ci]) widths[ci] = cell.length;
      return cell;
    })
  );

  const border = "+" + widths.map(w => "-".repeat(w + 2)).join("+") + "+";
  const fmtRow = (row) => "| " + row.map((cell, i) => pad(cell, widths[i])).join(" | ") + " |";
  return [...lines, border, fmtRow(dispCols), border, ...grid.map(fmtRow), border].join("\n");
}

// ─── Example Runner & Doctest Validator ──────────────────────────────────────

function formatRawOutput(val) {
  if (val === undefined) return undefined;
  const norm = (v) =>
    isDataFrame(v) ? v.toDict()
      : Array.isArray(v) ? v.map(norm)
        : v instanceof Date ? v.toISOString()
          : typeof v === "bigint" ? v.toString()
            : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, norm(x)]))
              : v;
  return safeJson(norm(val));
}

function formatOutput(val) {
  if (val === undefined) return undefined;
  if (isDataFrame(val)) return formatDf(val);
  if (val && typeof val === "object") {
    const isArr = Array.isArray(val);
    const entries = Object.entries(val);
    if (entries.some(([, v]) => isDataFrame(v))) {
      return entries.map(([k, v]) => {
        const label = isArr ? `[${k}]` : `${k}:`;
        return isDataFrame(v) ? `${label}\n${formatDf(v)}` : isArr ? safeJson(v) : `${label} ${safeJson(v)}`;
      }).join("\n\n");
    }
  }
  return typeof val === "string" ? val : safeJson(val);
}

function runExample(code) {
  if (!code) return [];
  if (!_distModule) return [{ code }];

  const cleaned = String(code)
    .replace(/^\s*import\s+.*?;?\s*$/gm, "")
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/<!--\s*output\s*-->/g, "")
    .trim();
  if (!cleaned) return [{ code }];

  const sf = ts.createSourceFile("example.ts", cleaned, ts.ScriptTarget.Latest, true);
  if (sf.parseDiagnostics?.length) {
    throw new Error(`TypeScript syntax error: ${ts.flattenDiagnosticMessageText(sf.parseDiagnostics[0].messageText, "\n")}`);
  }

  const { all, col, element, lit, when } = _distModule;
  const ctx = vm.createContext({
    $df: _distModule.$df || _distModule.default || _distModule,
    all, col, element, lit, when,
    console: { log: () => { } }
  });
  const run = (s) => vm.runInContext(s, ctx, { timeout: 10000 });

  const steps = [];
  for (const stmt of sf.statements) {
    const stmtCode = cleaned.slice(stmt.getStart(sf), stmt.end).trim();
    if (!stmtCode) continue;

    let val;
    if (ts.isVariableStatement(stmt)) {
      const decl = stmt.declarationList.declarations[0];
      run(stmtCode);
      if (decl && ts.isIdentifier(decl.name)) {
        val = run(decl.name.text);
      } else if (decl && ts.isArrayBindingPattern(decl.name)) {
        const bound = Object.fromEntries(
          decl.name.elements
            .filter(el => ts.isBindingElement(el) && ts.isIdentifier(el.name))
            .map(el => [el.name.text, run(el.name.text)])
        );
        if (Object.keys(bound).length) val = bound;
      }
    } else {
      val = run(stmtCode);
    }

    steps.push(compact({ code: stmtCode, output: formatOutput(val), rawOutput: formatRawOutput(val) }));
  }
  return steps.length ? steps : [{ code }];
}

export async function validateExtractedDocExamples(docs) {
  if (!_distModule) {
    console.log("  (dist/ not yet built; skipping runtime doctest validation)");
    return;
  }

  let total = 0, passed = 0;
  const errors = [];
  const tsBlocks = [];
  const walk = (obj, p) => {
    if (!obj || typeof obj !== "object") return;
    if (Array.isArray(obj.examples)) {
      obj.examples.forEach((ex, i) => {
        total++;
        try {
          obj.examples[i] = runExample(ex);
          tsBlocks.push(`// ${p}[${i}]\nasync function _docEx${tsBlocks.length}() {\n${ex}\n}`);
          passed++;
        } catch (err) {
          errors.push({ path: `${p}[${i}]`, err: err?.message || String(err) });
        }
      });
    }
    for (const [k, v] of Object.entries(obj)) {
      if (k !== "examples") walk(v, p ? `${p}.${k}` : k);
    }
  };

  walk(docs, "");
  if (errors.length) {
    console.error(`❌ Doctest validation failed: ${errors.length} of ${total} examples threw errors:`);
    errors.forEach(e => console.error(`  - ${e.path}: ${e.err}`));
    throw new Error(`Doc extraction aborted due to ${errors.length} invalid example(s).`);
  }
  console.log(`  ✓ Verified ${passed} of ${total} doc examples executed cleanly without error.`);

  // Typecheck all extracted examples with tsc, then immediately drop temp files
  if (tsBlocks.length > 0) {
    const { execSync } = await import("child_process");
    const tempTsPath = path.join(rootDir, "_verify_doc_examples.ts");
    const tempCfgPath = path.join(rootDir, "tsconfig.verify-docs.json");
    try {
      fs.writeFileSync(
        tempTsPath,
        `import { $df } from "./src";\n\n${tsBlocks.join("\n\n")}\n`,
        "utf-8"
      );
      fs.writeFileSync(
        tempCfgPath,
        JSON.stringify({
          compilerOptions: {
            target: "ES2022",
            module: "ESNext",
            moduleResolution: "bundler",
            customConditions: ["@df-script/source"],
            strict: true,
            noEmit: true,
            skipLibCheck: true,
            rootDir: ".",
          },
          include: ["_verify_doc_examples.ts"],
        }),
        "utf-8"
      );
      execSync("npx tsc -p tsconfig.verify-docs.json", { cwd: rootDir, stdio: "pipe" });
      console.log(`  ✓ Typechecked ${tsBlocks.length} doc examples with tsc.`);
    } catch (err) {
      const out = (err.stdout?.toString() || "") + (err.stderr?.toString() || "");
      console.error(`❌ TypeScript validation failed for doc examples:\n${out}`);
      throw new Error("Doc extraction aborted due to TypeScript errors in @example blocks.");
    } finally {
      if (fs.existsSync(tempTsPath)) fs.unlinkSync(tempTsPath);
      if (fs.existsSync(tempCfgPath)) fs.unlinkSync(tempCfgPath);
    }
  }
}

// ─── JSDoc Parsing ───────────────────────────────────────────────────────────

function getLeadingJSDoc(node, sf) {
  const raw = sf.getFullText();
  const ranges = ts.getLeadingCommentRanges(raw, node.getFullStart()) || [];
  for (let i = ranges.length - 1; i >= 0; i--) {
    const text = raw.slice(ranges[i].pos, ranges[i].end);
    if (text.startsWith("/**")) return text.slice(3, -2);
  }
  return null;
}

export function parseJSDocComment(comment) {
  const descLines = [], examples = [], params = [], notes = [];
  const meta = {};
  let mode = "desc", exLines = [];

  const flushEx = () => {
    if (mode === "example") {
      examples.push(exLines.join("\n").trimEnd());
      exLines = [];
    }
  };

  for (const rawLine of comment.replace(/\r\n/g, "\n").split("\n")) {
    const line = rawLine.replace(/^\s*\*?\s?/, "");
    const trimmed = line.trim();

    if (trimmed.startsWith("@")) {
      flushEx();
      mode = "other";
      const [, tag, rest = ""] = trimmed.match(/^@(\w+)\s*(.*)/) || [];

      if (tag === "example") {
        mode = "example";
      } else if (tag === "note") {
        mode = "note";
        if (rest.trim()) notes.push(rest.trim());
      } else if (tag === "internal" || tag === "ignore") {
        meta.internal = true;
      } else if (["category", "namespace", "syntax", "default"].includes(tag)) {
        meta[tag] = rest.trim();
      } else if (tag === "returns") {
        const m = trimmed.match(RETURNS_RE);
        if (m) meta.returns = m[1]?.trim() || m[2]?.trim() || undefined;
      } else if (tag === "param") {
        const m = trimmed.match(PARAM_RE);
        if (m) {
          let rawName = m[2].trim(), defaultVal;
          if (rawName.startsWith("[") && rawName.endsWith("]") && rawName.includes("=")) {
            const eq = rawName.indexOf("=");
            defaultVal = rawName.slice(eq + 1, -1).trim();
            rawName = `${rawName.slice(0, eq).trim()}]`;
          }
          const rawDesc = (m[3] || "").trim();
          params.push(compact({
            name: rawName,
            type: m[1]?.trim(),
            default: defaultVal,
            internal: /(?:@internal|@ignore)\b/.test(rawDesc) || undefined,
            desc: normWS(rawDesc.replace(/(?:@internal|@ignore)\b/g, ""))
          }));
          mode = "param";
        }
      }
      continue;
    }

    if (mode === "example") exLines.push(line);
    else if (mode === "note" && notes.length && trimmed) notes[notes.length - 1] += " " + trimmed;
    else if (mode === "param" && params.length && trimmed) {
      const last = params[params.length - 1];
      last.desc = last.desc ? `${last.desc} ${trimmed}` : trimmed;
    } else if (mode === "desc") descLines.push(trimmed);
  }
  flushEx();

  const desc = descLines
    .reduce((acc, l) => (l === "" ? acc + "\n\n" : acc ? (acc.endsWith("\n\n") ? acc + l : `${acc} ${l}`) : l), "")
    .trim();

  const expandEx = (ex) =>
    ex.replace(
      /<!-- @?doc:([a-zA-Z0-9_]+) -->([\s\S]*?)(?=(\n\s*(?:df\.|df1\.|df2\.|trades\.|quotes\.|east\.|west\.|\$df\.|\$col|const |let |var |Array\.|\/\/)|$))/g,
      (_, k) => getDocExample(k)
    ).trim();

  return compact({
    ...meta,
    desc,
    examples: examples.length ? examples.map(expandEx) : undefined,
    params,
    notes
  });
}

// ─── TypeChecker Property & TypeTree Resolution ──────────────────────────────

function shouldExpandType(type, checker) {
  if (!type) return false;
  if (type.isIntersection()) {
    return type.types.every(t => shouldExpandType(t, checker));
  }
  if (!(type.flags & ts.TypeFlags.Object)) {
    return false;
  }
  if (checker.isArrayType(type) || checker.isTupleType(type)) return false;
  const sym = type.aliasSymbol || type.getSymbol();
  if (sym) {
    if (OPAQUE_TYPES.has(sym.getName())) return false;
    if (sym.declarations?.[0]?.getSourceFile().isDeclarationFile) return false;
  }
  return type.getCallSignatures().length === 0;
}

function extractPropertiesFromType(type, checker, seen = new Set()) {
  if (!type || seen.has(type)) return undefined;
  if (checker.isArrayType(type)) return extractPropertiesFromType(checker.getTypeArguments(type)[0], checker, seen);

  if (type.isUnion()) {
    const objBranches = type.types
      .filter(t => !(t.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null)))
      .filter(t => shouldExpandType(t, checker));
    return objBranches.length === 1 ? extractPropertiesFromType(objBranches[0], checker, seen) : undefined;
  }
  if (!shouldExpandType(type, checker)) return undefined;

  const props = checker.getPropertiesOfType(type);
  if (!props.length) return undefined;

  const nextSeen = new Set(seen).add(type);
  const result = {};

  for (const sym of props.sort((a, b) => a.getName().localeCompare(b.getName()))) {
    const name = sym.getName();
    if (name.startsWith("_")) continue;

    const decl = sym.valueDeclaration || sym.declarations?.[0];
    const sf = decl?.getSourceFile();
    const rawDoc = decl && sf ? getLeadingJSDoc(decl, sf) : null;
    const parsedDoc = rawDoc ? parseJSDocComment(rawDoc) : {};
    if (parsedDoc.internal) continue;

    const propType = decl ? checker.getTypeOfSymbolAtLocation(sym, decl) : checker.getDeclaredTypeOfSymbol(sym);
    const desc = parsedDoc.desc || "";
    const defaultMatch = desc.match(/\(default:\s*([^)]+)\)|[Dd]efaults?\s+to\s+([^.]+)/);
    const rawDefault = parsedDoc.default ?? (defaultMatch ? (defaultMatch[1] || defaultMatch[2]).trim() : undefined);
    const defaultVal = rawDefault?.replace(/\s+(?:if|when)\s+omitted$/i, "").trim();

    result[name] = compact({
      type: checker.typeToString(propType, decl, ts.TypeFormatFlags.NoTruncation).replace(/import\([^)]+\)\./g, ""),
      optional: Boolean(sym.flags & ts.SymbolFlags.Optional),
      desc,
      default: defaultVal,
      properties: extractPropertiesFromType(propType, checker, nextSeen)
    });
    if (result[name].desc === undefined) result[name].desc = "";
  }

  return Object.keys(result).length ? result : undefined;
}

function applyDottedParams(props, paramKey, dottedJsdoc) {
  for (const dp of dottedJsdoc) {
    const [root, ...rest] = cleanParamName(dp.name).split(".");
    if (root !== paramKey || !rest.length) continue;
    const leaf = rest.pop();
    const target = rest.reduce((cur, k) => cur?.[k]?.properties, props);
    if (!target?.[leaf]) continue;
    if (dp.internal) delete target[leaf];
    else Object.assign(target[leaf], compact({ desc: dp.desc, default: dp.default }));
  }
}

function buildFunctionTypeTree(paramsNodes, jsdocParams, checker, sf) {
  if (!paramsNodes?.length) return undefined;
  const topJsdoc = jsdocParams.filter(p => !cleanParamName(p.name).includes("."));
  const dottedJsdoc = jsdocParams.filter(p => cleanParamName(p.name).includes("."));
  const typeTree = {};

  paramsNodes.forEach((pNode, idx) => {
    const isDestructured = ts.isObjectBindingPattern(pNode.name);
    const paramKey = isDestructured ? (cleanParamName(topJsdoc[idx]?.name) || "options") : pNode.name.getText(sf);
    const matched = topJsdoc.find(p => cleanParamName(p.name) === paramKey) || topJsdoc[idx];

    const tsType = checker.getTypeAtLocation(pNode);
    const declaredType = pNode.type ? normWS(pNode.type.getText(sf)) : checker.typeToString(tsType).replace(/import\([^)]+\)\./g, "");
    const resolvedType = checker.typeToString(tsType, pNode, ts.TypeFormatFlags.NoTruncation).replace(/import\([^)]+\)\./g, "");
    const defaultVal = pNode.initializer ? pNode.initializer.getText(sf).trim() : matched?.default;

    const node = compact({
      type: isDestructured && declaredType.startsWith("{") ? "object" : declaredType,
      optional: Boolean(pNode.questionToken || pNode.initializer || (matched?.name.startsWith("[") && matched?.name.endsWith("]"))),
      variadic: pNode.dotDotDotToken ? true : undefined,
      default: defaultVal,
      desc: matched?.desc || ""
    });
    if (node.desc === undefined) node.desc = "";

    if (!matched?.internal) {
      if (resolvedType && resolvedType !== declaredType && !resolvedType.startsWith("{")) node.resolvedType = resolvedType;
      const nested = extractPropertiesFromType(tsType, checker);
      if (nested) {
        applyDottedParams(nested, paramKey, dottedJsdoc);
        node.properties = nested;
      }
    }

    typeTree[paramKey] = node;
  });

  return Object.keys(typeTree).length ? typeTree : undefined;
}

function formatPropertiesBlock(props, indent = "  ") {
  const inner = indent + "  ";
  const lines = Object.entries(props).map(([k, n]) => {
    const typePart = n.properties ? formatPropertiesBlock(n.properties, inner) : (n.resolvedType || n.type || "any");
    return `${inner}${k}${n.optional ? "?" : ""}: ${typePart}${n.default !== undefined ? ` = ${n.default}` : ""}`;
  });
  return `{\n${lines.join(",\n")}\n${indent}}`;
}

function buildSignatures(prefix, name, typeParams, paramsNodes, retType, typeTree, sf) {
  const normText = (node) => normWS(node.getText(sf).replace(/^(?:(?:public|private|protected|readonly)\s+)+/, ""));
  const head = `${prefix}${name}${typeParams?.length ? `<${typeParams.map(normText).join(", ")}>` : ""}`;
  const retSuffix = retType ? `: ${retType}` : "";
  const fmtSig = (list) =>
    list.length <= 1 && !list[0]?.includes("\n")
      ? `${head}(${list[0]?.trim() || ""})${retSuffix}`
      : `${head}(\n${list.map(p => (p.startsWith("  ") ? p : `  ${p}`)).join(",\n")}\n)${retSuffix}`;

  const signature = fmtSig(paramsNodes.map(normText));
  if (!typeTree) return { signature, signatureDetailed: signature };

  const detailedParams = Object.entries(typeTree).map(([k, n]) => {
    const base = n.resolvedType || n.type || "any";
    const typePart = !base.includes("|") && !base.endsWith("[]") && n.properties ? formatPropertiesBlock(n.properties, "  ") : base;
    const opt = n.optional && n.default === undefined ? "?" : "";
    return `  ${n.variadic ? "..." : ""}${k}${opt}: ${typePart}${n.default !== undefined ? ` = ${n.default}` : ""}`;
  });

  return { signature, signatureDetailed: fmtSig(detailedParams) };
}

// ─── Main Project Extraction ─────────────────────────────────────────────────

const DIR_META = [
  ["functions/", "Function", (_, s) => `$df.${s}`],
  ["dataframe/", "DataFrame", (ns, s) => `${ns === "GroupedData" ? "GroupedData" : "DataFrame"}.${s}`],
  ["columnExpressions/", "ColumnExpression", (_, s, rel) => `${path.basename(rel, ".ts").replace(/^./, c => c.toUpperCase())}.${s}`],
  ["datatypes/", "DataType", (_, s) => `DataTypes.${s}`],
  ["exceptions/", "Exception", (_, s) => `Exceptions.${s}`]
];

const getDirMeta = (rel) => DIR_META.find(([prefix]) => rel.startsWith(prefix)) || DIR_META[2];

function loadFunctionTests(filePath, shortName) {
  if (!filePath) return undefined;
  const testsRoot = path.resolve(rootDir, "_tests");
  const noExt = filePath.replace(/\.ts$/, "");
  const bases = [path.join(testsRoot, noExt, shortName), path.join(testsRoot, path.dirname(filePath), shortName), path.join(testsRoot, noExt)];
  const result = {};

  for (const [key, suffix] of [["bench", ".bench.ts"], ["test", ".test.ts"], ["test-d", ".test-d.ts"]]) {
    const candidate = bases.map(b => b + suffix).find(fs.existsSync);
    if (!candidate) continue;
    const content = fs.readFileSync(candidate, "utf-8");
    const sf = ts.createSourceFile(candidate, content, ts.ScriptTarget.Latest, true);
    const blocks = sf.statements
      .filter(stmt => {
        if (ts.isBlock(stmt)) {
          const ranges = ts.getLeadingCommentRanges(content, stmt.getFullStart()) || [];
          return ranges.some(r => /^\s*(?:\/\*+|\*+|\/\/)\s*\d+\./.test(content.slice(r.pos, r.end)));
        }
        return ts.isExpressionStatement(stmt)
          && ts.isCallExpression(stmt.expression)
          && ts.isIdentifier(stmt.expression.expression)
          && stmt.expression.expression.text === "test";
      })
      .map(stmt => content.slice(stmt.getFullStart(), stmt.getEnd()).trim());
    if (blocks.length) {
      const relTestPath = path.relative(rootDir, candidate).replace(/\\/g, "/");
      result[key] = {
        githubUrl: `https://github.com/trentamorris/df-script/blob/main/${relTestPath}`,
        count: blocks.length,
        cases: blocks,
      };
    }
  }
  return Object.keys(result).length ? result : undefined;
}

function extractDeclarations(stmt, sf, rel, isExported, checker, { types, constants, classes, functions }) {
  const rawDoc = getLeadingJSDoc(stmt, sf);
  const parsedDoc = rawDoc ? parseJSDocComment(rawDoc) : {};
  const lines = getLines(stmt, sf);

  if (ts.isInterfaceDeclaration(stmt) || ts.isTypeAliasDeclaration(stmt)) {
    const name = stmt.name.text;
    types[name] = compact({
      ...baseMeta(name, rel, lines, isExported, !name.startsWith("_")),
      desc: parsedDoc.desc, internal: parsedDoc.internal,
      signature: stmt.getText(sf).trim(),
      properties: extractPropertiesFromType(checker.getTypeAtLocation(stmt), checker)
    });
    return;
  }

  if (ts.isVariableStatement(stmt)) {
    for (const decl of stmt.declarationList.declarations) {
      if (!ts.isIdentifier(decl.name)) continue;
      const name = decl.name.text;
      constants[isExported ? name : `${rel}:${name}`] = compact({
        ...baseMeta(name, rel, lines, isExported, isExported && !name.startsWith("_")),
        name, type: decl.type?.getText(sf), value: decl.initializer?.getText(sf),
        desc: parsedDoc.desc
      });
    }
    return;
  }

  if (ts.isClassDeclaration(stmt) && stmt.name) {
    const name = stmt.name.text;
    const properties = [], methods = [], getters = [], setters = [];
    let ctor;
    for (const m of stmt.members) {
      if (ts.isConstructorDeclaration(m)) ctor = { signature: `constructor(${m.parameters.map(p => p.getText(sf)).join(", ")})` };
      else if (ts.isPropertyDeclaration(m) && m.name) {
        const pn = m.name.getText(sf);
        properties.push({ name: pn, type: m.type?.getText(sf), visibility: pn.startsWith("_") ? "internal" : "public" });
      }
      else if (ts.isMethodDeclaration(m) && m.name) methods.push(m.name.getText(sf));
      else if (ts.isGetAccessorDeclaration(m) && m.name) getters.push(m.name.getText(sf));
      else if (ts.isSetAccessorDeclaration(m) && m.name) setters.push(m.name.getText(sf));
    }
    classes[name] = compact({
      ...baseMeta(name, rel, lines, isExported, isExported && !name.startsWith("_")),
      name, constructor: ctor,
      properties, methods, getters, setters, desc: parsedDoc.desc
    });
    return;
  }

  if (ts.isFunctionDeclaration(stmt) && stmt.name && !rel.endsWith("types.ts") && !rel.endsWith("index.ts")) {
    const name = stmt.name.text;
    const ret = stmt.type?.getText(sf) || "unknown";
    if (!functions[`$df.${name}`]) {
      functions[name] = {
        code: stmt.getText(sf), exported: isExported, filePath: rel, ...lines,
        returns: ret, signature: `${name}(${stmt.parameters.map(p => p.getText(sf)).join(", ")}): ${ret}`,
        visibility: "internal"
      };
    }
  }
}

function extractPublicApi(stmt, sf, fileMeta, isExported, checker, functions) {
  const candidates = [];
  if (ts.isFunctionDeclaration(stmt) && stmt.name) {
    candidates.push({ node: stmt, symbolName: stmt.name.text, isClass: false, isGetter: false });
  } else if (ts.isClassDeclaration(stmt) && stmt.name) {
    candidates.push({ node: stmt, symbolName: stmt.name.text, isClass: true, isGetter: false });
    for (const m of stmt.members) {
      if ((ts.isMethodDeclaration(m) || ts.isGetAccessorDeclaration(m)) && m.name && ts.isIdentifier(m.name)) {
        candidates.push({ node: m, symbolName: m.name.text, isClass: false, isGetter: ts.isGetAccessorDeclaration(m) });
      }
    }
  }

  for (const { node, symbolName, isClass, isGetter } of candidates) {
    const comment = getLeadingJSDoc(node, sf);
    if (!comment || symbolName.startsWith("_")) continue;
    const parsed = parseJSDocComment(comment);
    if (parsed.internal) continue;

    const cat = parsed.category || fileMeta.cat;
    if (isClass && cat !== "Exception" && cat !== "DataType") continue;
    if (!parsed.desc && !parsed.params && !parsed.returns && !parsed.examples && !parsed.notes) continue;

    let ns = parsed.namespace || fileMeta.ns;
    let accessor;
    if (cat === "ColumnExpression") {
      if (ns?.startsWith("$df.col.")) accessor = ns.slice("$df.col.".length);
      ns = "$df.col";
    }

    let syntax = (parsed.syntax || fileMeta.syntax || `$df.col(<column_name>).${symbolName}(...)`).replace("{symbol}", symbolName);
    if (isGetter) syntax = syntax.replace(/\(\.\.\.\)$/, "");

    const ctor = isClass ? node.members.find(m => ts.isConstructorDeclaration(m)) : null;
    const paramsNodes = isClass ? (ctor?.parameters || []) : (node.parameters || []);
    const typeTree = buildFunctionTypeTree(paramsNodes, parsed.params || [], checker, sf);
    const retType = parsed.returns || node.type?.getText(sf)?.trim();
    const callerPrefix = isClass ? "new " : syntax.slice(0, Math.max(0, syntax.indexOf(symbolName)));
    const sigs = isGetter
      ? { signature: `${callerPrefix}${symbolName}: ${retType || "any"}`, signatureDetailed: `${callerPrefix}${symbolName}: ${retType || "any"}` }
      : buildSignatures(callerPrefix, symbolName, node.typeParameters, paramsNodes, isClass ? "" : retType, typeTree, sf);

    const flatKey = fileMeta.makeFlatKey(ns, symbolName, fileMeta.rel);
    if (flatKey === `$df.${symbolName}`) delete functions[symbolName]; // public $df fn supersedes internal entry

    const callExpression = isClass ? symbolName : isGetter ? `.${symbolName}` : cat === "Function" ? `${symbolName}()` : accessor ? `.${accessor}.${symbolName}()` : `.${symbolName}()`;
    const cleanSymbol = callExpression.replace(/^\./, "").replace(/\(\)$/, "");
    const qualifiedPath = cat === "ColumnExpression" && !/^\w/.test(callExpression) ? `col.${cleanSymbol}` : cleanSymbol;

    const lines = getLines(node, sf);
    functions[flatKey] = compact({
      ...docLinks(qualifiedPath),
      githubUrl: `https://github.com/trentamorris/df-script/blob/main/src/${fileMeta.rel}#L${lines.lineStart}-L${lines.lineEnd}`,
      desc: parsed.desc, examples: parsed.examples, params: parsed.params,
      returns: retType, notes: parsed.notes, namespace: ns, accessor,
      propertyAccess: symbolName,
      callExpression,
      ...sigs,
      filePath: fileMeta.rel, ...lines,
      code: node.getText(sf),
      exported: ts.isFunctionDeclaration(node) && isExported,
      visibility: "public",
      typeTree
    });
  }
}

function attachDependencies({ classes, constants, functions, types }) {
  const classSet = new Set(Object.keys(classes));
  const constSet = new Set(Object.values(constants).map(c => c.name));
  const typeSet = new Set(Object.keys(types));
  const callableSet = new Set(Object.keys(functions).map(k => k.split(".").pop()));

  for (const [fnKey, fnDoc] of Object.entries(functions)) {
    const shortName = fnKey.split(".").pop();
    const ids = [...new Set(`${fnDoc.signature || ""}\n${fnDoc.code || ""}`.match(ID_RE) || [])].sort();
    const calls = [...new Set((fnDoc.code || "").match(CALL_RE)?.map(m => m.slice(0, -1).trim()) || [])].sort();

    const deps = compact({
      classes: ids.filter(id => classSet.has(id)),
      constants: ids.filter(id => constSet.has(id)),
      functions: calls.filter(f => f !== shortName && callableSet.has(f)),
      types: ids.filter(id => typeSet.has(id))
    });
    if (Object.keys(deps).length) fnDoc.dependencies = deps;

    const fnTests = loadFunctionTests(fnDoc.filePath, shortName);
    if (fnTests) fnDoc.tests = fnTests;
  }

  for (const [tName, tDoc] of Object.entries(types)) {
    const depTypes = [...new Set((tDoc.signature?.match(ID_RE) || []).filter(id => id !== tName && types[id]))].sort();
    if (depTypes.length) tDoc.dependencies = { types: depTypes };
  }
}

export function extractRawDocs() {
  const { program, checker, fileNames } = createProjectProgram();
  const docs = { classes: {}, constants: {}, functions: {}, types: {} };

  for (const filePath of fileNames) {
    const sf = program.getSourceFile(filePath);
    if (!sf) continue;

    const raw = sf.getFullText();
    const rel = path.relative(srcDir, filePath).replace(/\\/g, "/");
    const [, defaultCat, makeFlatKey] = getDirMeta(rel);
    const fileMeta = {
      rel,
      makeFlatKey,
      ns: readTag(raw, "namespace"),
      cat: readTag(raw, "category") || defaultCat,
      syntax: readTag(raw, "syntax", "(.+)")
    };
    const skipPublicDocs = raw.includes("@typefile") || raw.includes("@internalfile");

    for (const stmt of sf.statements) {
      const isExported = Boolean(stmt.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword));
      extractDeclarations(stmt, sf, rel, isExported, checker, docs);
      if (!skipPublicDocs) extractPublicApi(stmt, sf, fileMeta, isExported, checker, docs.functions);
    }
  }

  attachDependencies(docs);
  return sortDeep(docs);
}

// ─── .d.ts Hydration ─────────────────────────────────────────────────────────

export function hydrateDtsInDir(dir) {
  let count = 0;
  for (const full of walkFiles(dir, f => f.endsWith(".d.ts"))) {
    let changed = false;
    const updated = fs.readFileSync(full, "utf-8").replace(
      /([ \t]*\*[ \t]*)<!-- @?doc:([a-zA-Z0-9_]+) -->/g,
      (_, _p, key) => {
        if (!docExamples[key]) return "";
        changed = true;
        return getDocExample(key, " * ");
      }
    );
    if (changed) {
      fs.writeFileSync(full, updated, "utf-8");
      count++;
    }
  }
  if (count) console.log(`Hydrated JSDoc example tables in ${count} declaration (.d.ts) files.`);
}

// ─── CLI Entrypoint ──────────────────────────────────────────────────────────

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const outArg = process.argv.indexOf("--out");
  const outPath = outArg !== -1 ? path.resolve(process.argv[outArg + 1]) : path.resolve(rootDir, "docs.json");

  console.log("Extracting docs and types via TypeScript TypeChecker...");
  const docs = extractRawDocs();
  console.log(`  Extracted ${Object.keys(docs.types).length} TypeScript type definitions.`);

  await validateExtractedDocExamples(docs);

  fs.writeFileSync(outPath, JSON.stringify(docs, null, 2).replace(/\\r\\n/g, "\\n") + "\n", "utf-8");
  console.log(`Written to: ${outPath}`);

  const distDir = path.resolve(rootDir, "dist");
  if (fs.existsSync(distDir)) hydrateDtsInDir(distDir);
  console.log("Done.");
}
