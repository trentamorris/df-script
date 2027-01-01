import assert from "assert";
import fs from "fs";
import path from "path";
import ts from "typescript";
import {
  parseJSDocComment, extractRawDocs
} from "../extract-docs.mjs";

console.log("Running scripts/_tests/extract-docs.test.mjs...");

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
  } catch (err) {
    console.error(`❌ FAILED: ${name}`);
    console.error(err);
    process.exit(1);
  }
}

// ─── 3. parseJSDocComment Extreme Edge Cases ──────────────────────────────────

test("parseJSDocComment: multi-line @param descriptions and default values", () => {
  const comment = `
   * Joins two DataFrames on key columns.
   *
   * Supports multiple join strategies.
   * @param {DataFrame} other Right DataFrame to join with.
   * @param {JoinOptions} [options={}] Join configuration object.
   * @param {JoinType} [options.how="inner"] Join strategy:
   *   - "inner": matching keys
   *   - "left": all left rows
   * @param {[string, string]} [options.suffixes] Suffix tuple appended to
   *   overlapping non-key column names.
   * @note [Performance]: Hash join is used for equi-joins
   *   and runs in O(N + M) time.
   * @returns {DataFrame<R>} Joined DataFrame.
   * @example
   * df1.join(df2, { on: "id" });
   `;

  const parsed = parseJSDocComment(comment);
  assert.strictEqual(
    parsed.desc,
    "Joins two DataFrames on key columns.\n\nSupports multiple join strategies."
  );
  assert.strictEqual(parsed.params.length, 4);
  assert.strictEqual(parsed.params[1].name, "[options]");
  assert.strictEqual(parsed.params[1].default, "{}");
  assert.strictEqual(parsed.params[2].name, "[options.how]");
  assert.strictEqual(parsed.params[2].default, '"inner"');
  assert.strictEqual(
    parsed.params[2].desc,
    'Join strategy: - "inner": matching keys - "left": all left rows'
  );
  assert.strictEqual(
    parsed.params[3].desc,
    "Suffix tuple appended to overlapping non-key column names."
  );
  assert.deepStrictEqual(parsed.notes, [
    "[Performance]: Hash join is used for equi-joins and runs in O(N + M) time."
  ]);
  assert.strictEqual(parsed.returns, "DataFrame<R>");
  assert.deepStrictEqual(parsed.examples, ['df1.join(df2, { on: "id" });']);
});

// ─── 6. Full Hierarchy & Flat Types Verification on extractRawDocs() ──────────

test("extractRawDocs: top-level domain keys, columnExpressions hierarchy, and flat types map", () => {
  const allDocs = extractRawDocs();

  assert.deepStrictEqual(Object.keys(allDocs), [
    "classes",
    "constants",
    "functions",
    "types"
  ]);

  assert.ok(allDocs.functions["ArrayExpr.agg"], "Missing functions['ArrayExpr.agg']");
  assert.ok(allDocs.functions["DataFrame.select"], "Missing functions['DataFrame.select']");

  const seqRange = allDocs.functions["$df.seqRange"];
  assert.ok(seqRange, "Missing functions['$df.seqRange']");
  assert.strictEqual(seqRange.filePath, "functions/seqRange.ts");
  assert.strictEqual(
    seqRange.signature,
    "$df.seqRange<T = unknown>(\n  value: T,\n  options: SeqRangeOptions = { strict: true }\n): ColumnExpr<T>"
  );

  const seqRangeOpts = allDocs.types.SeqRangeOptions;
  assert.ok(seqRangeOpts, "Missing types.SeqRangeOptions");
  assert.strictEqual(seqRangeOpts.filePath, "functions/types.ts");
  assert.ok(seqRangeOpts.signature.startsWith("export interface SeqRangeOptions {"));
});

test("Top-level functions (docs.functions): category, namespace, syntax, and signatures", () => {
  const allDocs = extractRawDocs();
  const expectedFunctions = {
    all: {
      filePath: "functions/all.ts",
      signature: "$df.all<T extends RowRecord = RowRecord>(): ColumnExpr<T>",
      returns: "ColumnExpr<T>"
    },
    coalesce: {
      filePath: "functions/coalesce.ts",
      signature: "$df.coalesce<T extends RowRecord = RowRecord>(...exprs: CoalesceArg[]): ColumnExpr<T>",
      returns: "ColumnExpr<T>"
    },
    col: {
      filePath: "functions/col.ts",
      signature: "$df.col<T = RowRecord>(name: ColumnSelector<T>): ColumnExpr<T>",
      returns: "ColumnExpr<T>"
    },
    concat: {
      filePath: "functions/concat.ts",
      signature: "$df.concat<U extends RowRecord = RowRecord>(\n  rawItems: DataFrame | DataFrame[],\n  options: ConcatOptions = {}\n): DataFrame<U>",
      returns: "DataFrame<U>"
    },
    dataFrame: {
      filePath: "functions/dataFrame.ts",
      signature: "$df.dataFrame<T extends RowRecord = RowRecord>(\n  data: DataFrameDataArg<T>,\n  schema?: DataFrameSchema,\n  options: StrictOptions = {}\n): DataFrame<T>",
      returns: "DataFrame<T>"
    },
    duration: {
      filePath: "functions/duration.ts",
      signature: "$df.duration(options: DurationArg = {}): ColumnExpr<number>",
      returns: "ColumnExpr<number>"
    },
    element: {
      filePath: "functions/element.ts",
      signature: "$df.element<T = unknown>(): ColumnExpr<T>",
      returns: "ColumnExpr<T>"
    },
    exclude: {
      filePath: "functions/exclude.ts",
      signature: "$df.exclude(columns: ColumnKeyArg): ColumnExpr<unknown>",
      returns: "ColumnExpr<unknown>"
    },
    horizontal: {
      filePath: "functions/horizontal.ts",
      signature: "$df.horizontal(...exprs: IntoExprArg[]): HorizontalExpr",
      returns: "HorizontalExpr"
    },
    implode: {
      filePath: "functions/implode.ts",
      signature: "$df.implode<T = unknown>(column: IntoExprArg): ColumnExpr<T[]>",
      returns: "ColumnExpr<T[]>"
    },
    lit: {
      filePath: "functions/lit.ts",
      signature: "$df.lit<T = unknown>(\n  value: T,\n  options: LitOptions = {}\n): ColumnExpr<T>",
      returns: "ColumnExpr<T>"
    },
    readCsv: {
      filePath: "functions/readCsv.ts",
      signature: "$df.readCsv<T extends RowRecord = RowRecord>(\n  content: string,\n  options: ReadCSVOptions = {}\n): DataFrame<T>",
      returns: "DataFrame<T>"
    },
    readJson: {
      filePath: "functions/readJson.ts",
      signature: "$df.readJson<T extends RowRecord = RowRecord>(\n  content: string,\n  options: ReadJSONOptions = {}\n): DataFrame<T>",
      returns: "DataFrame<T>"
    },
    seqRange: {
      filePath: "functions/seqRange.ts",
      signature: "$df.seqRange<T = unknown>(\n  value: T,\n  options: SeqRangeOptions = { strict: true }\n): ColumnExpr<T>",
      returns: "ColumnExpr<T>"
    },
    struct: {
      filePath: "functions/struct.ts",
      signature: "$df.struct(\n  fields: StructArg,\n  ...moreFields: IntoExpr[]\n): ColumnExpr<Record<string, unknown>>",
      returns: "ColumnExpr<Record<string, unknown>>"
    },
    when: {
      filePath: "functions/when.ts",
      signature: "$df.when(predicate: WhenArg): WhenThenChain",
      returns: "WhenThenChain"
    }
  };

  for (const [fnName, expected] of Object.entries(expectedFunctions)) {
    const fnDoc = allDocs.functions[`$df.${fnName}`];
    assert.ok(fnDoc, `Missing function symbol '${fnName}' in docs.functions`);
    assert.strictEqual(fnDoc.filePath, expected.filePath, `Expected filePath '${expected.filePath}' for ${fnName}`);
    assert.strictEqual(fnDoc.namespace, "$df", `Expected namespace '$df' for ${fnName}`);
    assert.strictEqual(fnDoc.propertyAccess, fnName, `Unexpected propertyAccess for ${fnName}: ${fnDoc.propertyAccess}`);
    assert.strictEqual(fnDoc.callExpression, `${fnName}()`, `Unexpected callExpression for ${fnName}: ${fnDoc.callExpression}`);
    assert.strictEqual(fnDoc.signature.replace(/\s+/g, " ").trim(), expected.signature.replace(/\s+/g, " ").trim(), `Signature mismatch for ${fnName}`);
    assert.strictEqual(fnDoc.returns, expected.returns, `Returns mismatch for ${fnName}`);
    assert.ok(fnDoc.examples && fnDoc.examples.length > 0, `Missing examples for ${fnName}`);
  }
});

test("Flat functions map: visibility, owner, code, types, utils, and alphabetical keys", () => {
  const allDocs = extractRawDocs();
  const fnEntries = Object.entries(allDocs.functions);
  assert.ok(fnEntries.length > 200, `Expected >200 flat functions, got ${fnEntries.length}`);

  // 1. Every entry has visibility, filePath, signature, code, and sorted keys
  for (const [key, doc] of fnEntries) {
    assert.ok(doc.visibility === "public" || doc.visibility === "internal", `Invalid visibility for ${key}`);
    assert.ok(typeof doc.filePath === "string" && doc.filePath.length > 0, `Missing filePath for ${key}`);
    assert.ok(typeof doc.signature === "string" && doc.signature.length > 0, `Missing signature for ${key}`);
    assert.ok(typeof doc.code === "string" && doc.code.length > 0, `Missing code for ${key}`);
    const keys = Object.keys(doc);
    assert.deepStrictEqual(keys, [...keys].sort(), `Keys not alphabetically sorted for ${key}`);
  }

  // 2. Internal utils and file-local _-prefixed helpers are present with visibility: "internal"
  assert.strictEqual(allDocs.functions["isTypedArray"]?.visibility, "internal");
  assert.strictEqual(allDocs.functions["_blitStackedColumns"]?.visibility, "internal");

  // 3. Body-level types and functions are captured in dependencies
  const coalesceDoc = allDocs.functions["$df.coalesce"];
  assert.ok(coalesceDoc.dependencies?.types?.includes("ScalarArg"), "Expected ScalarArg in $df.coalesce.dependencies.types");
  assert.ok(coalesceDoc.dependencies?.functions?.includes("evaluateArgsMatrix"), "Expected evaluateArgsMatrix in $df.coalesce.dependencies.functions");
});

// ─── 7. Full Codebase Invariant Audit on extractRawDocs() ─────────────────────

test("Full codebase invariant check: all symbols and types have valid signatures", () => {
  const allDocs = extractRawDocs();
  const typeKeys = Object.keys(allDocs.types);
  assert.ok(typeKeys.length >= 150, `Expected at least 150 extracted types, got ${typeKeys.length}`);

  // 1. Validate all types
  for (const [typeName, typeObj] of Object.entries(allDocs.types)) {
    assert.ok(typeObj.filePath, `Missing filePath in types.${typeName}`);
    assert.ok(typeObj.lineStart >= 1, `Invalid lineStart in types.${typeName}`);
    assert.ok(typeObj.lineEnd >= typeObj.lineStart, `Invalid lineEnd in types.${typeName}`);
    assert.ok(typeObj.signature, `Missing signature in types.${typeName}`);
    assert.strictEqual(typeObj.subTypes, undefined, `Unexpected subTypes in types.${typeName}`);
  }

  // 2. Validate all operations across all categories
  const opGroups = [
    ["functions (public)", Object.fromEntries(Object.entries(allDocs.functions).filter(([, v]) => v.visibility === "public"))]
  ];

  let totalOps = 0;
  for (const [groupName, symbols] of opGroups) {
    for (const [sym, data] of Object.entries(symbols)) {
      totalOps++;
      const ctx = `${groupName} -> ${sym}`;
      assert.ok(data.filePath, `Missing filePath in ${ctx}`);
      assert.ok(data.signature, `Missing signature in ${ctx}`);
      assert.ok(data.signatureDetailed, `Missing signatureDetailed in ${ctx}`);
      assert.ok(!data.signatureDetailed.includes("[object Object]"), `Corrupted object in signatureDetailed of ${ctx}: ${data.signatureDetailed}`);
      assert.ok(!data.signatureDetailed.includes(": undefined ="), `Corrupted undefined default in signatureDetailed of ${ctx}: ${data.signatureDetailed}`);
      assert.ok(!data.signatureDetailed.includes(": undefined\n"), `Missing type resolved to undefined in signatureDetailed of ${ctx}: ${data.signatureDetailed}`);

      // Verify balanced parentheses
      const openParens = (data.signatureDetailed.match(/\(/g) || []).length;
      const closeParens = (data.signatureDetailed.match(/\)/g) || []).length;
      assert.strictEqual(openParens, closeParens, `Mismatched parentheses in signatureDetailed of ${ctx}:\n${data.signatureDetailed}`);

      // Verify all documented params are represented in signatureDetailed
      if (data.params && data.params.length > 0) {
        for (const p of data.params) {
          const rawName = p.name.replace(/^\[|\]$/g, "").split(".")[0].trim();
          assert.ok(
            data.signatureDetailed.includes(rawName),
            `Param '${rawName}' (from '${p.name}') is missing from signatureDetailed of ${ctx}:\n${data.signatureDetailed}`
          );
        }
      }
      assert.ok(!data.signature.includes("get get("), `Duplicate 'get get(' in ${ctx}: ${data.signature}`);
      assert.ok(!data.signature.includes("Errorextends"), `Corrupted class signature in ${ctx}: ${data.signature}`);
      assert.ok(!data.signature.includes(".get "), `Invalid '.get ' getter syntax in ${ctx}: ${data.signature}`);
      assert.ok(!data.signature.includes('=\n  "'), `Broken string literal split in ${ctx}: ${data.signature}`);
      assert.strictEqual(data.subTypes, undefined, `Unexpected subTypes in ${ctx}`);
      if (data.desc) {
        assert.ok(!data.desc.includes("/**"), `Leaked JSDoc opener in desc of ${ctx}: ${data.desc}`);
        assert.ok(!data.desc.includes("*/"), `Leaked JSDoc closer in desc of ${ctx}: ${data.desc}`);
      }
      if (data.params) {
        for (const p of data.params) {
          assert.ok(!p.name.includes("="), `Unstripped default value in param name '${p.name}' of ${ctx}`);
        }
      }
    }
  }

  assert.ok(totalOps >= 340, `Expected at least 340 documented operations, got ${totalOps}`);
});

// ─── 8. propertyAccess, accessor & callExpression Invariants and Edge Cases ─

test("extractRawDocs: propertyAccess, accessor, and callExpression are populated accurately across all categories", () => {
  const allDocs = extractRawDocs();

  // 1. Column expressions with accessors (arr, str, struct, dt)
  const arrayAgg = allDocs.functions["ArrayExpr.agg"];
  assert.ok(arrayAgg, "Expected arrayExpr.agg to exist");
  assert.strictEqual(arrayAgg.namespace, "$df.col");
  assert.strictEqual(arrayAgg.accessor, "arr");
  assert.strictEqual(arrayAgg.propertyAccess, "agg");
  assert.strictEqual(arrayAgg.callExpression, ".arr.agg()");

  const stringConcat = allDocs.functions["StringExpr.concat"];
  assert.ok(stringConcat, "Expected stringExpr.concat to exist");
  assert.strictEqual(stringConcat.namespace, "$df.col");
  assert.strictEqual(stringConcat.accessor, "str");
  assert.strictEqual(stringConcat.propertyAccess, "concat");
  assert.strictEqual(stringConcat.callExpression, ".str.concat()");

  const structField = allDocs.functions["StructExpr.field"];
  assert.ok(structField, "Expected structExpr.field to exist");
  assert.strictEqual(structField.namespace, "$df.col");
  assert.strictEqual(structField.accessor, "struct");
  assert.strictEqual(structField.propertyAccess, "field");
  assert.strictEqual(structField.callExpression, ".struct.field()");

  const dtYear = allDocs.functions["TemporalExpr.year"];
  assert.ok(dtYear, "Expected temporalExpr.year to exist");
  assert.strictEqual(dtYear.namespace, "$df.col");
  assert.strictEqual(dtYear.accessor, "dt");
  assert.strictEqual(dtYear.propertyAccess, "year");
  assert.strictEqual(dtYear.callExpression, ".dt.year()");

  // 2. Base / Standard column expressions ($df.col namespace, no accessor)
  const standardAbs = allDocs.functions["StandardExpr.abs"];
  assert.ok(standardAbs, "Expected standardExpr.abs to exist");
  assert.strictEqual(standardAbs.namespace, "$df.col");
  assert.strictEqual(standardAbs.accessor, undefined);
  assert.strictEqual(standardAbs.propertyAccess, "abs");
  assert.strictEqual(standardAbs.callExpression, ".abs()");

  // 3. DataFrame operations
  const dfFilter = allDocs.functions["DataFrame.filter"];
  assert.ok(dfFilter, "Expected dataframe.filter to exist");
  assert.strictEqual(dfFilter.namespace, "df");
  assert.strictEqual(dfFilter.accessor, undefined);
  assert.strictEqual(dfFilter.propertyAccess, "filter");
  assert.strictEqual(dfFilter.callExpression, ".filter()");

  const dfShapeGetter = allDocs.functions["DataFrame.shape"];
  assert.ok(dfShapeGetter, "Expected dataframe.shape to exist");
  assert.strictEqual(dfShapeGetter.namespace, "df");
  assert.strictEqual(dfShapeGetter.accessor, undefined);
  assert.strictEqual(dfShapeGetter.propertyAccess, "shape");
  assert.strictEqual(dfShapeGetter.callExpression, ".shape");

  // 4. Standalone functions
  const fnCol = allDocs.functions["$df.col"];
  assert.ok(fnCol, "Expected functions.col to exist");
  assert.strictEqual(fnCol.namespace, "$df");
  assert.strictEqual(fnCol.accessor, undefined);
  assert.strictEqual(fnCol.propertyAccess, "col");
  assert.strictEqual(fnCol.callExpression, "col()");

  // 5. Exceptions (classes)
  const errDf = allDocs.functions["Exceptions.DataFrameError"];
  assert.ok(errDf, "Expected exceptions.DataFrameError to exist");
  assert.strictEqual(errDf.namespace, "Exception");
  assert.strictEqual(errDf.accessor, undefined);
  assert.strictEqual(errDf.propertyAccess, "DataFrameError");
  assert.strictEqual(errDf.callExpression, "DataFrameError");

  // Invariant across all documented operations
  const publicFns = Object.fromEntries(Object.entries(allDocs.functions).filter(([, v]) => v.visibility === "public"));
  for (const [sym, item] of Object.entries(publicFns)) {
    const expectedName = sym.includes(".") ? sym.split(".").pop() : sym;
    assert.strictEqual(item.propertyAccess, expectedName, `propertyAccess must match symbol name '${expectedName}' for '${sym}'`);
    assert.ok(item.callExpression, `callExpression must be defined for '${sym}'`);
    assert.strictEqual(item.name, undefined, `name must be removed for '${sym}'`);
    assert.strictEqual(item.methodName, undefined, `methodName must be removed for '${sym}'`);
    assert.strictEqual(item.qualifiedName, undefined, `qualifiedName must be removed for '${sym}'`);
    if (item.namespace === "$df.col") {
      if (item.accessor) {
        assert.ok(
          item.callExpression.startsWith(`.${item.accessor}.`),
          `Expected callExpression for '${sym}' with accessor '${item.accessor}' to start with '.${item.accessor}.', got '${item.callExpression}'`
        );
      }
    }
  }
});

test("docs.json strict schema contract (matches df-script-mcp DocsJson types)", () => {
  const docsPath = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..", "..", "docs.json");
  assert.ok(fs.existsSync(docsPath), `Expected docs.json to exist at ${docsPath}`);
  const docs = JSON.parse(fs.readFileSync(docsPath, "utf8"));

  const checkAllowedKeys = (obj, allowedSet, ctx) => {
    for (const k of Object.keys(obj)) {
      assert.ok(allowedSet.has(k), `${ctx}: unexpected key "${k}"`);
    }
  };
  const isVis = (v) => v === "public" || v === "internal";
  const isStrArr = (v) => Array.isArray(v) && v.every((x) => typeof x === "string");

  const DEP_KEYS = new Set(["classes", "constants", "functions", "types"]);
  const checkDeps = (deps, ctx) => {
    assert.strictEqual(typeof deps, "object", `${ctx}: dependencies must be object`);
    assert.ok(deps !== null && !Array.isArray(deps), `${ctx}: dependencies must be plain object`);
    checkAllowedKeys(deps, DEP_KEYS, `${ctx}.dependencies`);
    for (const k of Object.keys(deps)) {
      assert.ok(isStrArr(deps[k]), `${ctx}.dependencies.${k} must be string[]`);
    }
  };

  const TT_KEYS = new Set(["type", "desc", "optional", "resolvedType", "variadic", "default", "properties"]);
  const checkTypeTreeMap = (map, ctx) => {
    assert.ok(map && typeof map === "object" && !Array.isArray(map), `${ctx} must be object`);
    for (const [prop, node] of Object.entries(map)) {
      const nCtx = `${ctx}.${prop}`;
      checkAllowedKeys(node, TT_KEYS, nCtx);
      assert.strictEqual(typeof node.type, "string", `${nCtx}.type must be string`);
      assert.strictEqual(typeof node.desc, "string", `${nCtx}.desc must be string`);
      assert.strictEqual(typeof node.optional, "boolean", `${nCtx}.optional must be boolean`);
      if (Object.hasOwn(node, "resolvedType")) assert.strictEqual(typeof node.resolvedType, "string", `${nCtx}.resolvedType`);
      if (Object.hasOwn(node, "variadic")) assert.strictEqual(typeof node.variadic, "boolean", `${nCtx}.variadic`);
      if (Object.hasOwn(node, "default")) assert.strictEqual(typeof node.default, "string", `${nCtx}.default`);
      if (Object.hasOwn(node, "properties")) checkTypeTreeMap(node.properties, `${nCtx}.properties`);
    }
  };

  checkAllowedKeys(docs, DEP_KEYS, "docs.json");
  for (const sec of DEP_KEYS) {
    assert.ok(docs[sec] && typeof docs[sec] === "object" && !Array.isArray(docs[sec]), `docs.${sec} must be object`);
  }

  // 1. classes
  const CLASS_KEYS = new Set(["name", "exported", "visibility", "filePath", "lineStart", "lineEnd", "desc", "constructor", "methods", "getters", "properties", "url", "mcpUri"]);
  const CLASS_PROP_KEYS = new Set(["name", "visibility", "type"]);
  for (const [key, e] of Object.entries(docs.classes)) {
    const ctx = `classes[${key}]`;
    checkAllowedKeys(e, CLASS_KEYS, ctx);
    assert.strictEqual(typeof e.name, "string", `${ctx}.name`);
    assert.strictEqual(typeof e.exported, "boolean", `${ctx}.exported`);
    assert.ok(isVis(e.visibility), `${ctx}.visibility`);
    assert.strictEqual(typeof e.filePath, "string", `${ctx}.filePath`);
    assert.strictEqual(typeof e.lineStart, "number", `${ctx}.lineStart`);
    assert.strictEqual(typeof e.lineEnd, "number", `${ctx}.lineEnd`);
    if (Object.hasOwn(e, "description")) assert.strictEqual(typeof e.description, "string", `${ctx}.description`);
    if (Object.hasOwn(e, "constructor")) {
      checkAllowedKeys(e.constructor, new Set(["signature"]), `${ctx}.constructor`);
      assert.strictEqual(typeof e.constructor.signature, "string", `${ctx}.constructor.signature`);
    }
    if (Object.hasOwn(e, "methods")) assert.ok(isStrArr(e.methods), `${ctx}.methods`);
    if (Object.hasOwn(e, "getters")) assert.ok(isStrArr(e.getters), `${ctx}.getters`);
    if (Object.hasOwn(e, "properties")) {
      assert.ok(Array.isArray(e.properties), `${ctx}.properties`);
      for (const p of e.properties) {
        checkAllowedKeys(p, CLASS_PROP_KEYS, `${ctx}.properties[]`);
        assert.strictEqual(typeof p.name, "string", `${ctx}.properties[].name`);
        assert.ok(isVis(p.visibility), `${ctx}.properties[].visibility`);
        if (Object.hasOwn(p, "type")) assert.strictEqual(typeof p.type, "string", `${ctx}.properties[].type`);
      }
    }
  }

  // 2. constants
  const CONST_KEYS = new Set(["name", "value", "exported", "visibility", "filePath", "lineStart", "lineEnd", "type", "desc", "url", "mcpUri"]);
  for (const [key, e] of Object.entries(docs.constants)) {
    const ctx = `constants[${key}]`;
    checkAllowedKeys(e, CONST_KEYS, ctx);
    assert.strictEqual(typeof e.name, "string", `${ctx}.name`);
    assert.strictEqual(typeof e.value, "string", `${ctx}.value`);
    assert.strictEqual(typeof e.exported, "boolean", `${ctx}.exported`);
    assert.ok(isVis(e.visibility), `${ctx}.visibility`);
    assert.strictEqual(typeof e.filePath, "string", `${ctx}.filePath`);
    assert.strictEqual(typeof e.lineStart, "number", `${ctx}.lineStart`);
    assert.strictEqual(typeof e.lineEnd, "number", `${ctx}.lineEnd`);
    if (Object.hasOwn(e, "type")) assert.strictEqual(typeof e.type, "string", `${ctx}.type`);
    if (Object.hasOwn(e, "description")) assert.strictEqual(typeof e.description, "string", `${ctx}.description`);
  }

  // 3. functions
  const FN_KEYS = new Set([
    "code", "exported", "filePath", "lineStart", "lineEnd", "signature", "visibility",
    "accessor", "callExpression", "dependencies", "desc", "examples", "githubUrl",
    "namespace", "notes", "params", "propertyAccess", "returns", "signatureDetailed",
    "tests", "typeTree", "url", "mcpUri"
  ]);
  const PARAM_KEYS = new Set(["name", "desc", "type", "default"]);
  const STEP_KEYS = new Set(["code", "output", "rawOutput"]);
  const TEST_KINDS = new Set(["bench", "test", "test-d"]);
  const TEST_SUITE_KEYS = new Set(["count", "githubUrl", "cases"]);
  for (const [key, e] of Object.entries(docs.functions)) {
    const ctx = `functions[${key}]`;
    checkAllowedKeys(e, FN_KEYS, ctx);
    assert.strictEqual(typeof e.code, "string", `${ctx}.code`);
    assert.strictEqual(typeof e.exported, "boolean", `${ctx}.exported`);
    assert.strictEqual(typeof e.filePath, "string", `${ctx}.filePath`);
    assert.strictEqual(typeof e.lineStart, "number", `${ctx}.lineStart`);
    assert.strictEqual(typeof e.lineEnd, "number", `${ctx}.lineEnd`);
    assert.strictEqual(typeof e.signature, "string", `${ctx}.signature`);
    assert.ok(isVis(e.visibility), `${ctx}.visibility`);
    for (const optStr of ["accessor", "callExpression", "desc", "githubUrl", "propertyAccess", "returns", "signatureDetailed", "url"]) {
      if (Object.hasOwn(e, optStr)) assert.strictEqual(typeof e[optStr], "string", `${ctx}.${optStr}`);
    }
    if (Object.hasOwn(e, "namespace")) assert.ok(e.namespace === null || typeof e.namespace === "string", `${ctx}.namespace`);
    if (Object.hasOwn(e, "notes")) assert.ok(isStrArr(e.notes), `${ctx}.notes`);
    if (Object.hasOwn(e, "dependencies")) checkDeps(e.dependencies, ctx);
    if (Object.hasOwn(e, "params")) {
      assert.ok(Array.isArray(e.params), `${ctx}.params`);
      for (const p of e.params) {
        checkAllowedKeys(p, PARAM_KEYS, `${ctx}.params[]`);
        assert.strictEqual(typeof p.name, "string", `${ctx}.params[].name`);
        assert.strictEqual(typeof p.desc, "string", `${ctx}.params[].desc`);
        if (Object.hasOwn(p, "type")) assert.strictEqual(typeof p.type, "string", `${ctx}.params[].type`);
        if (Object.hasOwn(p, "default")) assert.strictEqual(typeof p.default, "string", `${ctx}.params[].default`);
      }
    }
    if (Object.hasOwn(e, "examples")) {
      assert.ok(Array.isArray(e.examples), `${ctx}.examples`);
      for (const group of e.examples) {
        assert.ok(Array.isArray(group), `${ctx}.examples[]`);
        for (const step of group) {
          checkAllowedKeys(step, STEP_KEYS, `${ctx}.examples[][]`);
          assert.strictEqual(typeof step.code, "string", `${ctx}.examples[][].code`);
          assert.strictEqual(typeof step.output, "string", `${ctx}.examples[][].output`);
          assert.strictEqual(typeof step.rawOutput, "string", `${ctx}.examples[][].rawOutput`);
        }
      }
    }
    if (Object.hasOwn(e, "tests")) {
      checkAllowedKeys(e.tests, TEST_KINDS, `${ctx}.tests`);
      for (const [tk, suite] of Object.entries(e.tests)) {
        checkAllowedKeys(suite, TEST_SUITE_KEYS, `${ctx}.tests.${tk}`);
        assert.strictEqual(typeof suite.count, "number", `${ctx}.tests.${tk}.count`);
        assert.strictEqual(typeof suite.githubUrl, "string", `${ctx}.tests.${tk}.githubUrl`);
        if (Object.hasOwn(suite, "cases")) assert.ok(isStrArr(suite.cases), `${ctx}.tests.${tk}.cases`);
      }
    }
    if (Object.hasOwn(e, "typeTree")) checkTypeTreeMap(e.typeTree, `${ctx}.typeTree`);
  }

  // 4. types
  const TYPE_KEYS = new Set(["exported", "filePath", "lineStart", "lineEnd", "signature", "visibility", "dependencies", "desc", "internal", "properties", "url", "mcpUri"]);
  for (const [key, e] of Object.entries(docs.types)) {
    const ctx = `types[${key}]`;
    checkAllowedKeys(e, TYPE_KEYS, ctx);
    assert.strictEqual(typeof e.exported, "boolean", `${ctx}.exported`);
    assert.strictEqual(typeof e.filePath, "string", `${ctx}.filePath`);
    assert.strictEqual(typeof e.lineStart, "number", `${ctx}.lineStart`);
    assert.strictEqual(typeof e.lineEnd, "number", `${ctx}.lineEnd`);
    assert.strictEqual(typeof e.signature, "string", `${ctx}.signature`);
    assert.ok(isVis(e.visibility), `${ctx}.visibility`);
    if (Object.hasOwn(e, "desc")) assert.strictEqual(typeof e.desc, "string", `${ctx}.desc`);
    if (Object.hasOwn(e, "internal")) assert.strictEqual(typeof e.internal, "boolean", `${ctx}.internal`);
    if (Object.hasOwn(e, "dependencies")) checkDeps(e.dependencies, ctx);
    if (Object.hasOwn(e, "properties")) checkTypeTreeMap(e.properties, `${ctx}.properties`);
  }
});

test("docs.json compile-time TypeScript typecheck against scripts/docs.types.ts", () => {
  const testDir = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
  const docsTypeTestPath = path.resolve(testDir, ".docs.check.tmp.ts");
  fs.writeFileSync(
    docsTypeTestPath,
    'import docs from "../../docs.json";\nimport type { DocsJson } from "../docs.types";\nexport const verifiedDocs: DocsJson = docs;\n'
  );

  try {
    const program = ts.createProgram([docsTypeTestPath], {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      strict: true,
      resolveJsonModule: true,
      esModuleInterop: true,
      skipLibCheck: true,
      noEmit: true
    });

    const diagnostics = ts.getPreEmitDiagnostics(program);
    if (diagnostics.length > 0) {
      const formatted = ts.formatDiagnosticsWithColorAndContext(diagnostics, {
        getCanonicalFileName: (f) => f,
        getCurrentDirectory: () => process.cwd(),
        getNewLine: () => "\n"
      });
      assert.fail(`TypeScript compile-time validation of docs.json failed:\n${formatted}`);
    }
  } finally {
    if (fs.existsSync(docsTypeTestPath)) fs.unlinkSync(docsTypeTestPath);
  }
});

test("Public function signatures follow API conventions (no inline destructuring, no config/opts, no any)", () => {
  const docs = JSON.parse(fs.readFileSync(new URL("../../docs.json", import.meta.url), "utf8"));
  const destructured = [];
  const badParamNames = [];
  const anyTypes = [];
  for (const [key, entry] of Object.entries(docs.functions)) {
    if (entry.visibility !== "public") continue;
    if (entry.filePath?.startsWith("datatypes/") || entry.filePath?.startsWith("exceptions/")) continue;
    const sig = entry.signature || "";
    const retIdx = sig.lastIndexOf("):");
    if (retIdx === -1) continue;
    const callStart = sig.indexOf("(", sig.indexOf(")."));
    const openIdx = callStart !== -1 && callStart < retIdx ? callStart : sig.indexOf("(");
    const paramsStr = sig.slice(openIdx + 1, retIdx);
    const retStr = sig.slice(retIdx + 2);
    if (/\}\s*:/.test(paramsStr)) destructured.push(key);
    if (/\b(?:config|opts)\??\s*:/.test(paramsStr)) badParamNames.push(key);
    if (/\bany\b/.test(paramsStr) || /\bany\b/.test(retStr)) anyTypes.push(key);
  }
  assert.deepStrictEqual(destructured, [], `Inline destructured options in: ${destructured.join(", ")}`);
  assert.deepStrictEqual(badParamNames, [], `Use 'options' instead of 'config'/'opts' in: ${badParamNames.join(", ")}`);
  assert.deepStrictEqual(anyTypes, [], `Avoid 'any' in public signatures: ${anyTypes.join(", ")}`);
});

console.log(`✅ All ${passed} test suites in scripts/_tests/extract-docs.test.mjs passed!`);
