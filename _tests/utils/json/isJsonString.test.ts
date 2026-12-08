import { isJsonString } from "../../../src/utils/json";
import { InvalidArgumentError, IOStreamError } from "../../../src/exceptions";
import { assert } from "../../testHelper";

console.log("Running utils/json/isJsonString.test.ts...");

/** 1. Basic behavior */
{
    assert(isJsonString('{"a": 1}'), "isJsonString returns true for valid JSON object");
    assert(isJsonString('[1, 2, 3]'), "isJsonString returns true for valid JSON array");
    assert(!isJsonString('invalid json'), "isJsonString returns false for invalid JSON syntax");
    assert(!isJsonString(123 as any), "isJsonString returns false for non-string number");
    assert(!isJsonString(null as any), "isJsonString returns false for null input");
    assert(!isJsonString(undefined as any), "isJsonString returns false for undefined input");
    assert(!isJsonString('{a: 1}'), "isJsonString returns false for unquoted object keys");
}

/** 2. isJsonString with allowPrimitives */
{
    assert(!isJsonString('123'), "isJsonString returns false for un-wrapped number when allowPrimitives=false");
    assert(isJsonString('123', { allowPrimitives: true }), "isJsonString returns true for un-wrapped number when allowPrimitives=true");
    assert(isJsonString('"hello"', { allowPrimitives: true }), "isJsonString returns true for primitive string when allowPrimitives=true");
    assert(isJsonString('true', { allowPrimitives: true }), "isJsonString returns true for primitive boolean when allowPrimitives=true");
}

/** 3. isJsonString with NDJSON */
{
    assert(isJsonString('{"a": 1}\n{"a": 2}', { format: "ndjson" }), "isJsonString returns true for valid NDJSON");
    assert(!isJsonString('invalid ndjson line', { format: "ndjson" }), "isJsonString returns false for invalid NDJSON line");
}

/** 4. isJsonString with guard on standard JSON */
{
    assert(isJsonString('{"count": 10}', { guard: (v: any) => v.count > 5 }), "isJsonString returns true when guard condition is met");
    assert(!isJsonString('{"count": 2}', { guard: (v: any) => v.count > 5 }), "isJsonString returns false when guard condition fails");
    assert(!isJsonString('not json', { guard: () => true }), "isJsonString returns false for invalid json even if guard is true");
}

/** 5. isJsonString with guard on NDJSON */
{
    assert(isJsonString('{"a": 1}\n{"a": 2}', { format: "ndjson", guard: (arr: any) => Array.isArray(arr) && arr.length === 2 }), "isJsonString passes guard on NDJSON array");
    assert(!isJsonString('{"a": 1}\n{"a": 2}', { format: "ndjson", guard: (arr: any) => Array.isArray(arr) && arr.length === 5 }), "isJsonString fails when guard predicate is false on NDJSON array");
}
