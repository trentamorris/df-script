import { TEST_RESULTS, resetTestResults, runSuiteList } from "./testHelper";

declare const process: any;
declare const require: any;

const _require = typeof require !== "undefined"
    ? require
    : (eval("typeof createRequire !== 'undefined'") ? eval("createRequire(import.meta.url)") : (function() {
        try {
            const req = eval("(function() { try { return require('node:module').createRequire(import.meta.url); } catch { return require('module').createRequire(import.meta.url); } })()");
            return req;
        } catch {
            return null;
        }
    })());

resetTestResults();

const _realExit = process.exit;
const _exitFailures: string[] = [];
let _currentSuiteName = "";
(process as any).exit = (code?: number) => {
    if (code && code !== 0) {
        _exitFailures.push(`${_currentSuiteName} (exited with code ${code})`);
    }
};

const _suites: Array<[string, string]> = [
    // 1. ColumnExpressions
    ["arrayExpr", "./columnExpressions/mixins/arrayExpr/run_all.ts"],
    ["standardExpr", "./columnExpressions/mixins/standardExpr/run_all.ts"],
    ["stringExpr", "./columnExpressions/mixins/stringExpr/run_all.ts"],
    ["structExpr", "./columnExpressions/mixins/structExpr/run_all.ts"],
    ["temporalExpr", "./columnExpressions/mixins/temporalExpr/run_all.ts"],
    ["typeSelector.test", "./columnExpressions/typeSelector.test.ts"],
    ["typeInference.test", "./columnExpressions/typeInference.test.ts"],
    // 2. DataFrames
    ["dataframe", "./dataframe/run_all.ts"],
    // 3. Functions
    ["all.test", "./functions/all.test.ts"],
    ["coalesce.test", "./functions/coalesce.test.ts"],
    ["col.test", "./functions/col.test.ts"],
    ["concat.test", "./functions/concat.test.ts"],
    ["data.test", "./functions/data.test.ts"],
    ["duration.test", "./functions/duration.test.ts"],
    ["element.test", "./functions/element.test.ts"],
    ["exclude.test", "./functions/exclude.test.ts"],
    ["horizontal.test", "./functions/horizontal.test.ts"],
    ["implode.test", "./functions/implode.test.ts"],
    ["lit.test", "./functions/lit.test.ts"],
    ["readCsv.test", "./functions/readCsv.test.ts"],
    ["readJson.test", "./functions/readJson.test.ts"],
    ["seqRange.test", "./functions/seqRange.test.ts"],
    ["struct.test", "./functions/struct.test.ts"],
    ["when.test", "./functions/when.test.ts"],
    // 4. DataTypes
    ["dataTypes.test", "./datatypes/dataTypes.test.ts"],
    ["exceptions", "./exceptions/run_all.ts"],
    // 5. Utils
    ["utils/array", "./utils/array/run_all.ts"],
    ["utils/binary", "./utils/binary/run_all.ts"],
    ["utils/csv", "./utils/csv/run_all.ts"],
    ["utils/date", "./utils/date/run_all.ts"],
    ["utils/duration", "./utils/duration/run_all.ts"],
    ["utils/json", "./utils/json/run_all.ts"],
    ["utils/number", "./utils/number/run_all.ts"],
    ["utils/object", "./utils/object/run_all.ts"],
    ["utils/string", "./utils/string/run_all.ts"],
];

const _failedSuites = [
    ...runSuiteList("RUNNING ALL DFSCRIPT PROJECT TESTS...", _suites, (path) => {
        _currentSuiteName = path;
        _require(path);
    }),
    ..._exitFailures,
];

console.log("=========================================");
const _errorKeys = Object.keys(TEST_RESULTS.errors);
if (TEST_RESULTS.passed > 0 || TEST_RESULTS.failed > 0) {
    console.log(`Tracked cases: ${TEST_RESULTS.passed} passed, ${TEST_RESULTS.failed} failed`);
}
if (_failedSuites.length > 0 || _errorKeys.length > 0) {
    console.error(`TEST SUITE FAILED: ${_failedSuites.length + _errorKeys.length} failure(s):`);
    for (const f of _failedSuites) {
        console.error(`  - ${f}`);
    }
    for (const k of _errorKeys) {
        console.error(`  - ${k}: ${TEST_RESULTS.errors[k]}`);
    }
    _realExit(1);
} else {
    console.log("ALL TESTS IN THE PROJECT PASSED SUCCESSFULLY!");
    _realExit(0);
}
