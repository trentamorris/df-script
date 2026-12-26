import assert from "assert";
import fs from "fs";
import path from "path";
import ts from "typescript";
import { parseJSDocComment, extractRawDocs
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
      signature: "$df.concat<U extends RowRecord = RowRecord>(\n  rawItems: DataFrame | DataFrame[],\n  {\n    how = 'vertical',\n    horizontal\n  }: ConcatOptions = {}\n): DataFrame<U>",
      returns: "DataFrame<U>"
    },
    dataFrame: {
      filePath: "functions/dataFrame.ts",
      signature: "$df.dataFrame<T extends RowRecord = RowRecord>(\n  data: DataFrameDataArg<T>,\n  schema?: DataFrameSchema,\n  options?: StrictOptions\n): DataFrame<T>",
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
      signature: '$df.readJson<T extends RowRecord = RowRecord>(\n  content: string,\n  {\n    format = "json",\n    trimBeforeParse = true,\n    schema,\n    ...parseOpts\n  }: ReadJSONOptions = {}\n): DataFrame<T>',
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

console.log(`✅ All ${passed} test suites in scripts/_tests/extract-docs.test.mjs passed!`);
