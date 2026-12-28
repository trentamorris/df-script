import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/jsonDecode.test.ts...");

/** 1. Basic JSON object decoding */
test("1. Basic JSON object decoding", () => {
    const df = $df.dataFrame([{ json: '{"a": 1, "b": "foo"}' }]);
    const res = df.select([$df.col("json").str.jsonDecode().alias("obj")]).toDicts() as any[];
    assertDeepEqual(res[0].obj, { a: 1, b: "foo" }, "Basic JSON object should decode properly");
});

/** 2. Null and undefined inputs return null */
test("2. Null and undefined inputs return null", () => {
    const df = $df.dataFrame([
        { json: null },
        { json: undefined }
    ]);
    const res = df.select([$df.col("json").str.jsonDecode().alias("obj")]).toDicts() as any[];
    assertEqual(res[0].obj, null, "null input should return null");
    assertEqual(res[1].obj, null, "undefined input should return null");
});

/** 3. JSON array containing primitives: numbers, booleans, strings, and null */
test("3. JSON array containing primitives: numbers, booleans, strings, and null", () => {
    const df = $df.dataFrame([
        { json: '[123, -4.5e2, true, false, null, "hello"]' }
    ]);
    const res = df.select([$df.col("json").str.jsonDecode().alias("val")]).toDicts() as any[];
    const arr = res[0].val;
    assert(Array.isArray(arr), "Decoded value should be an array");
    assertEqual(arr[0], "123", "Array number element 0");
    assertEqual(arr[1], "-450", "Array scientific number element 1");
    assertEqual(arr[2], "true", "Array boolean true element 2");
    assertEqual(arr[3], "false", "Array boolean false element 3");
    assertEqual(arr[4], null, "Array null element 4");
    assertEqual(arr[5], "hello", "Array string element 5");
});

/** 4. Nested objects with Unicode, emoji, and escaped characters */
test("4. Nested objects with Unicode, emoji, and escaped characters", () => {
    const df = $df.dataFrame([
        { json: '{"k":"🚀日本語","esc":"line1\\n\\"q\\""}' }
    ]);
    const res = df.select([$df.col("json").str.jsonDecode().alias("val")]).toDicts() as any[];
    assertEqual(res[0].val?.k, "🚀日本語", "Unicode and emoji should round-trip");
    assertEqual(res[0].val?.esc, 'line1\n"q"', "Escaped newline and quote should unescape");
});

/** 5. Empty JSON object */
test("5. Empty JSON object", () => {
    const df = $df.dataFrame([{ json: "{}" }]);
    const res = df.select([$df.col("json").str.jsonDecode().alias("val")]).toDicts() as any[];
    assert(typeof res[0].val === "object" && res[0].val !== null, "Empty object should be an object");
    assertEqual(Object.keys(res[0].val).length, 0, "Empty object should have 0 keys");
});

/** 6. Empty JSON array */
test("6. Empty JSON array", () => {
    const df = $df.dataFrame([{ json: "[]" }]);
    const res = df.select([$df.col("json").str.jsonDecode().alias("val")]).toDicts() as any[];
    assert(Array.isArray(res[0].val), "Empty array should be an array");
    assertEqual(res[0].val.length, 0, "Empty array should have length 0");
});

/** 7. Malformed JSON with custom fallback object */
test("7. Malformed JSON with custom fallback object", () => {
    const df = $df.dataFrame([
        { json: "" },
        { json: "   " },
        { json: "{bad json" },
        { json: '{"a": 1,}' }
    ]);
    const res = df.select([
        $df.col("json").str.jsonDecode({ fallback: { err: true } }).alias("fb")
    ]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertDeepEqual(res[i].fb, { err: true }, `Malformed/empty row ${i} should return fallback`);
    }
});

/** 8. Default malformed JSON without fallback returns original string */
test("8. Default malformed JSON without fallback returns original string", () => {
    const df = $df.dataFrame([
        { json: "{bad json" },
        { json: "" },
        { json: '{"a": 1,}' }
    ]);
    const res = df.select([$df.col("json").str.jsonDecode().alias("val")]).toDicts() as any[];
    assertEqual(res[0].val, "{bad json", "Malformed string should be returned unchanged by default");
    assertEqual(res[1].val, "", "Empty string should be returned unchanged by default");
    assertEqual(res[2].val, '{"a": 1,}', "Trailing comma JSON should be returned unchanged by default");
});

/** 9. Explicit fallback: null returns null on malformed JSON */
test("9. Explicit fallback: null returns null on malformed JSON", () => {
    const df = $df.dataFrame([{ json: "{bad" }]);
    const res = df.select([
        $df.col("json").str.jsonDecode({ fallback: null }).alias("val")
    ]).toDicts() as any[];
    assertEqual(res[0].val, null, "Explicit fallback: null should return null");
});

/** 10. Explicit fallback: undefined returns null/undefined on malformed JSON */
test("10. Explicit fallback: undefined returns null/undefined on malformed JSON", () => {
    const df = $df.dataFrame([{ json: "{bad" }]);
    const res = df.select([
        $df.col("json").str.jsonDecode({ fallback: undefined }).alias("val")
    ]).toDicts() as any[];
    assert(res[0].val == null, "Explicit fallback: undefined should not return original string");
});

/** 11. allowPrimitives: false (default) rejects primitive JSON values */
test("11. allowPrimitives: false (default) rejects primitive JSON values", () => {
    const df = $df.dataFrame([
        { json: "42" },
        { json: "true" },
        { json: '"hello"' },
        { json: "null" }
    ]);
    const res = df.select([
        $df.col("json").str.jsonDecode({ fallback: "REJECTED" }).alias("val")
    ]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].val, "REJECTED", `Primitive row ${i} should be rejected when allowPrimitives is false`);
    }
});

/** 12. allowPrimitives: true with mixed primitive JSON types throws under strict inference */
test("12. allowPrimitives: true with mixed primitive JSON types throws under strict inference", () => {
    const df = $df.dataFrame([
        { json: "42" },
        { json: "true" },
        { json: '"hello"' },
        { json: "null" }
    ]);
    let threw = false;
    try {
        df.select([
            $df.col("json").str.jsonDecode({ allowPrimitives: true, fallback: "ERR" }).alias("val")
        ]);
    } catch (e) {
        threw = e instanceof TypeError;
    }
    assertEqual(threw, true, "Mixed primitive JSON values should throw TypeError under strict inference");
});

/** 13. trimBeforeParse: true trims leading and trailing whitespace */
test("13. trimBeforeParse: true trims leading and trailing whitespace", () => {
    const df = $df.dataFrame([{ json: '  \n\t{"a": 1}\t\n  ' }]);
    const res = df.select([
        $df.col("json").str.jsonDecode({ trimBeforeParse: true, fallback: null }).alias("val")
    ]).toDicts() as any[];
    assertDeepEqual(res[0].val, { a: 1 }, "trimBeforeParse: true should parse padded JSON");
});

/** 14. trimBeforeParse: false (default) with padded JSON still checks wrapped composite via trim */
test("14. trimBeforeParse: false (default) with padded JSON still checks wrapped composite via trim", () => {
    const df = $df.dataFrame([{ json: '  {"a": 1}  ' }]);
    const res = df.select([
        $df.col("json").str.jsonDecode({ trimBeforeParse: false, fallback: null }).alias("val")
    ]).toDicts() as any[];
    assertDeepEqual(res[0].val, { a: 1 }, "trimBeforeParse: false should still parse whitespace-padded object");
});

/** 15. Custom reviver transforms decoded values */
test("15. Custom reviver transforms decoded values", () => {
    const df = $df.dataFrame([{ json: '{"a": 2, "b": 5}' }]);
    const res = df.select([
        $df.col("json").str.jsonDecode({
            reviver: (_k: string, v: unknown) => (typeof v === "number" ? v * 10 : v)
        }).alias("val")
    ]).toDicts() as any[];
    assertDeepEqual(res[0].val, { a: 20, b: 50 }, "Custom reviver should double numeric values by 10x");
});

/** 16. guard returning true accepts parsed value */
test("16. guard returning true accepts parsed value", () => {
    const df = $df.dataFrame([{ json: '{"ok": true}' }]);
    const res = df.select([
        $df.col("json").str.jsonDecode({
            guard: (v: unknown): v is { ok: boolean } => typeof v === "object" && v !== null && "ok" in v,
            fallback: "BLOCKED"
        }).alias("val")
    ]).toDicts() as any[];
    assertDeepEqual(res[0].val, { ok: true }, "Value passing guard should be returned");
});

/** 17. guard returning false triggers fallback */
test("17. guard returning false triggers fallback", () => {
    const df = $df.dataFrame([{ json: '{"ok": false}' }]);
    const res = df.select([
        $df.col("json").str.jsonDecode({
            guard: (v: unknown): v is { required: string } => typeof v === "object" && v !== null && "required" in v,
            fallback: "BLOCKED"
        }).alias("val")
    ]).toDicts() as any[];
    assertEqual(res[0].val, "BLOCKED", "Value failing guard should return fallback");
});

/** 18. onError callback invoked on syntax error */
test("18. onError callback invoked on syntax error", () => {
    const errors: unknown[] = [];
    const df = $df.dataFrame([{ json: "{invalid" }]);
    const res = df.select([
        $df.col("json").str.jsonDecode({
            fallback: null,
            onError: (err: unknown) => { errors.push(err); }
        }).alias("val")
    ]).toDicts() as any[];
    assertEqual(res[0].val, null, "Syntax error should return fallback");
    assertEqual(errors.length, 1, "onError should be called once for syntax error");
    assert(errors[0] instanceof Error, "onError should receive an Error instance");
});

/** 19. onError callback invoked on disallowed primitive */
test("19. onError callback invoked on disallowed primitive", () => {
    const errors: unknown[] = [];
    const df = $df.dataFrame([{ json: "123" }]);
    const res = df.select([
        $df.col("json").str.jsonDecode({
            allowPrimitives: false,
            fallback: null,
            onError: (err: unknown) => { errors.push(err); }
        }).alias("val")
    ]).toDicts() as any[];
    assertEqual(res[0].val, null, "Disallowed primitive should return fallback");
    assertEqual(errors.length, 1, "onError should be called once for disallowed primitive");
});

/** 20. onError callback invoked on failed guard */
test("20. onError callback invoked on failed guard", () => {
    const errors: unknown[] = [];
    const df = $df.dataFrame([{ json: '{"a": 1}' }]);
    const res = df.select([
        $df.col("json").str.jsonDecode({
            guard: () => false,
            fallback: null,
            onError: (err: unknown) => { errors.push(err); }
        }).alias("val")
    ]).toDicts() as any[];
    assertEqual(res[0].val, null, "Failed guard should return fallback");
    assertEqual(errors.length, 1, "onError should be called once for failed guard");
});

/** 21. Throw inside onError is swallowed and fallback is returned */
test("21. Throw inside onError is swallowed and fallback is returned", () => {
    const df = $df.dataFrame([{ json: "{bad" }]);
    const res = df.select([
        $df.col("json").str.jsonDecode({
            fallback: "SAFE",
            onError: () => { throw new Error("user handler boom"); }
        }).alias("val")
    ]).toDicts() as any[];
    assertEqual(res[0].val, "SAFE", "Error thrown inside onError should be swallowed");
});

/** 22. NDJSON multi-line with blank lines */
test("22. NDJSON multi-line with blank lines", () => {
    const df = $df.dataFrame([{ json: '{"a":1}\n\n{"a":2}\n   \n{"a":3}' }]);
    const res = df.select([
        $df.col("json").str.jsonDecode({ format: "ndjson", fallback: null }).alias("val")
    ]).toDicts() as any[];
    assert(Array.isArray(res[0].val), "NDJSON should return an array");
    assertEqual(res[0].val.length, 3, "NDJSON should skip blank lines and parse all 3 objects");
});

/** 23. NDJSON with skipInvalidLines: true skips bad lines */
test("23. NDJSON with skipInvalidLines: true skips bad lines", () => {
    const df = $df.dataFrame([{ json: '{"a":1}\n{bad\n{"a":3}' }]);
    const res = df.select([
        $df.col("json").str.jsonDecode({
            format: "ndjson",
            ndjson: { skipInvalidLines: true },
            fallback: null
        }).alias("val")
    ]).toDicts() as any[];
    assert(Array.isArray(res[0].val), "NDJSON skipInvalidLines: true should return an array");
    assertEqual(res[0].val.length, 2, "NDJSON skipInvalidLines: true should skip malformed line and keep 2 items");
});

/** 24. NDJSON with skipInvalidLines: false fails whole input */
test("24. NDJSON with skipInvalidLines: false fails whole input", () => {
    const df = $df.dataFrame([{ json: '{"a":1}\n{bad\n{"a":3}' }]);
    const res = df.select([
        $df.col("json").str.jsonDecode({
            format: "ndjson",
            ndjson: { skipInvalidLines: false },
            fallback: "FAILED"
        }).alias("val")
    ]).toDicts() as any[];
    assertEqual(res[0].val, "FAILED", "NDJSON skipInvalidLines: false should trigger fallback on bad line");
});

/** 25. NDJSON skipLines skips initial non-blank lines */
test("25. NDJSON skipLines skips initial non-blank lines", () => {
    const df = $df.dataFrame([{ json: '{"a":1}\n{"a":2}\n{"a":3}' }]);
    const res = df.select([
        $df.col("json").str.jsonDecode({
            format: "ndjson",
            ndjson: { skipLines: 1 },
            fallback: null
        }).alias("val")
    ]).toDicts() as any[];
    assert(Array.isArray(res[0].val), "NDJSON skipLines: 1 should return an array");
    assertEqual(res[0].val.length, 2, "NDJSON skipLines: 1 should skip first non-blank line and keep 2 items");
});

/** 26. NDJSON maxLines caps number of parsed lines */
test("26. NDJSON maxLines caps number of parsed lines", () => {
    const df = $df.dataFrame([{ json: '{"a":1}\n{"a":2}\n{"a":3}' }]);
    const res = df.select([
        $df.col("json").str.jsonDecode({
            format: "ndjson",
            ndjson: { maxLines: 2 },
            fallback: null
        }).alias("val")
    ]).toDicts() as any[];
    assert(Array.isArray(res[0].val), "NDJSON maxLines: 2 should return an array");
    assertEqual(res[0].val.length, 2, "NDJSON maxLines: 2 should stop after 2 parsed lines");
});

/** 27. NDJSON with all invalid lines triggers fallback */
test("27. NDJSON with all invalid lines triggers fallback", () => {
    const df = $df.dataFrame([{ json: "{bad1\n{bad2" }]);
    const res = df.select([
        $df.col("json").str.jsonDecode({
            format: "ndjson",
            ndjson: { skipInvalidLines: true },
            fallback: "ALL_BAD"
        }).alias("val")
    ]).toDicts() as any[];
    assertEqual(res[0].val, "ALL_BAD", "NDJSON with only invalid lines should return fallback");
});

/** 28. Empty and whitespace-only NDJSON returns empty array */
test("28. Empty and whitespace-only NDJSON returns empty array", () => {
    const df = $df.dataFrame([{ json: "" }, { json: "   \n\t  " }]);
    const res = df.select([
        $df.col("json").str.jsonDecode({ format: "ndjson", fallback: "ERR" }).alias("val")
    ]).toDicts() as any[];
    assertDeepEqual(res[0].val, [], "Empty NDJSON string should return empty array");
    assertDeepEqual(res[1].val, [], "Whitespace-only NDJSON string should return empty array");
});

/** 29. Malformed single-character and non-composite strings */
test("29. Malformed single-character and non-composite strings", () => {
    const df = $df.dataFrame([
        { json: "{" },
        { json: "[" },
        { json: "}" },
        { json: "a" }
    ]);
    const res = df.select([
        $df.col("json").str.jsonDecode({ fallback: "BAD" }).alias("val")
    ]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].val, "BAD", `Non-composite/single-char row ${i} should return fallback`);
    }
});

/** 30. Empty DataFrame */
test("30. Empty DataFrame", () => {
    const emptyDf = $df.dataFrame({ json: [] as string[] });
    const emptyRes = emptyDf.select([$df.col("json").str.jsonDecode().alias("val")]);
    assertEqual(emptyRes.height, 0, "Empty DataFrame should preserve height 0");
});

/** 31. Empty result from filter() */
test("31. Empty result from filter()", () => {
    const df = $df.dataFrame([{ id: 1, json: '{"a":1}' }]);
    const filtered = df.filter($df.col("id").gt(10));
    const res = filtered.select([$df.col("json").str.jsonDecode().alias("val")]);
    assertEqual(res.height, 0, "Empty filter() result should preserve height 0");
});

/** 32. Empty result from df.slice(2, 2) */
test("32. Empty result from df.slice(2, 2)", () => {
    const df = $df.dataFrame([
        { json: '{"a":1}' },
        { json: '{"a":2}' },
        { json: '{"a":3}' }
    ]);
    const res = df.slice(2, 2).select([$df.col("json").str.jsonDecode().alias("val")]);
    assertEqual(res.height, 0, "Empty slice(2, 2) result should preserve height 0");
});

/** 33. Non-empty slice df.slice(1, 3) */
test("33. Non-empty slice df.slice(1, 3)", () => {
    const df = $df.dataFrame([
        { json: '{"a":0}' },
        { json: '{"a":1}' },
        { json: '{"a":2}' },
        { json: '{"a":3}' }
    ]);
    const res = df.slice(1, 3).select([$df.col("json").str.jsonDecode().alias("val")]).toDicts() as any[];
    assertEqual(res.length, 2, "slice(1, 3) should yield 2 rows");
    assertDeepEqual(res[0].val, { a: 1 }, "slice(1, 3) row 0 should be { a: 1 }");
    assertDeepEqual(res[1].val, { a: 2 }, "slice(1, 3) row 1 should be { a: 2 }");
});

/** 34. arr.eval() with element().str.jsonDecode() */
test("34. arr.eval() with element().str.jsonDecode()", () => {
    const arrDf = $df.dataFrame([
        { items: ['{"x":1}', null, '{"x":2}'] },
        { items: [] }
    ]);
    const arrRes = arrDf.select([
        $df.col("items").arr.eval($df.element().str.jsonDecode()).alias("decoded")
    ]).toDicts() as any[];
    assertEqual(arrRes[0].decoded[0]?.x, 1, "arr.eval first item x should be 1");
    assertEqual(arrRes[0].decoded[1], null, "arr.eval null item should remain null");
    assertEqual(arrRes[0].decoded[2]?.x, 2, "arr.eval third item x should be 2");
    assertEqual(arrRes[1].decoded.length, 0, "arr.eval empty array should remain empty");
});

/** 35. Window expression .over("g") */
test("35. Window expression .over(\"g\")", () => {
    const winDf = $df.dataFrame([
        { g: "A", json: '{"v":10}' },
        { g: "B", json: null }
    ]);
    const winRes = winDf.select([$df.col("json").str.jsonDecode().over("g").alias("val")]).toDicts() as any[];
    assertEqual(winRes.length, 2, "Window result should have 2 rows");
    assert(winRes[0].val != null, "Window group A should produce non-null decoded value");
    assertEqual(winRes[1].val, null, "Window group B null should remain null");
});

/** 36. Idempotency across repeated jsonDecode evaluations */
test("36. Idempotency across repeated jsonDecode evaluations", () => {
    const df = $df.dataFrame([{ json: '{"id":42,"tags":["x","y"]}' }]);
    const first = df.select([$df.col("json").str.jsonDecode().alias("val")]).toDicts() as any[];
    const second = df.select([$df.col("json").str.jsonDecode().alias("val")]).toDicts() as any[];
    assertDeepEqual(first, second, "Repeated jsonDecode calls should return identical results");
});

/** 37. Large JSON input handling */
test("37. Large JSON input handling", () => {
    const payload: Record<string, number> = {};
    for (let i = 0; i < 500; i++) payload[`k${i}`] = i;
    const df = $df.dataFrame([{ json: JSON.stringify(payload) }]);
    const res = df.select([$df.col("json").str.jsonDecode().alias("val")]).toDicts() as any[];
    assertEqual(Object.keys(res[0].val).length, 500, "Large object should decode all 500 keys");
    assertEqual(res[0].val.k499, 499, "Last key value in large object should match");
});

/** 38. __proto__ key does not pollute Object.prototype */
test("38. __proto__ key does not pollute Object.prototype", () => {
    const df = $df.dataFrame([{ json: '{"__proto__":{"polluted":true},"safe":1}' }]);
    const res = df.select([$df.col("json").str.jsonDecode().alias("val")]).toDicts() as any[];
    assertEqual(({} as any).polluted, undefined, "Object.prototype must not be polluted by __proto__ key");
    assertEqual(res[0].val.safe, 1, "Sibling safe property should still be decoded");
});

/** 39. Duplicate keys (last wins), empty key "", and falsy object values */
test("39. Duplicate keys (last wins), empty key \"\", and falsy object values", () => {
    const df = $df.dataFrame([{ json: '{"a":1,"a":2,"":0,"f":false,"s":"","n":null}' }]);
    const res = df.select([$df.col("json").str.jsonDecode().alias("val")]).toDicts() as any[];
    assertEqual(res[0].val.a, 2, "Duplicate key should keep last value");
    assertEqual(res[0].val[""], 0, "Empty string key should preserve falsy value 0");
    assertEqual(res[0].val.f, false, "Falsy boolean false should be preserved");
    assertEqual(res[0].val.s, "", "Falsy empty string should be preserved");
    assertEqual(res[0].val.n, null, "Null property value should be preserved");
});

/** 40. Non-standard JSON (single quotes, unquoted keys, comments, NaN, Infinity) rejected */
test("40. Non-standard JSON (single quotes, unquoted keys, comments, NaN, Infinity) rejected", () => {
    const df = $df.dataFrame([
        { json: "{'a':1}" },
        { json: "{a:1}" },
        { json: '{"a":1} /* comment */' },
        { json: '{"a":NaN}' },
        { json: '{"a":Infinity}' }
    ]);
    const res = df.select([
        $df.col("json").str.jsonDecode({ fallback: "INVALID" }).alias("val")
    ]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].val, "INVALID", `Non-standard JSON row ${i} should be rejected`);
    }
});

/** 41. Escaped surrogate pairs, RTL text, and null byte inside JSON strings */
test("41. Escaped surrogate pairs, RTL text, and null byte inside JSON strings", () => {
    const df = $df.dataFrame([{ json: '{"emoji":"\\uD83D\\uDE00","rtl":"\\u0645\\u0631\\u062D\\u0628\\u0627","nul":"a\\u0000b"}' }]);
    const res = df.select([$df.col("json").str.jsonDecode().alias("val")]).toDicts() as any[];
    assertEqual(res[0].val.emoji, "\uD83D\uDE00", "Escaped surrogate pair should decode to emoji");
    assertEqual(res[0].val.rtl, "\u0645\u0631\u062D\u0628\u0627", "RTL Unicode text should decode accurately");
    assertEqual(res[0].val.nul, "a\u0000b", "Null byte escape should be preserved in decoded string");
});

/** 42. Deeply nested JSON (50 levels) */
test("42. Deeply nested JSON (50 levels)", () => {
    let nested: any = { leaf: 42 };
    for (let i = 0; i < 50; i++) nested = { level: nested };
    const df = $df.dataFrame([{ json: JSON.stringify(nested) }]);
    const res = df.select([$df.col("json").str.jsonDecode().alias("val")]).toDicts() as any[];
    let cur = res[0].val;
    for (let i = 0; i < 50; i++) {
        assert(cur != null && typeof cur === "object", `Level ${i} should be an object`);
        cur = cur.level;
    }
    assertEqual(cur.leaf, 42, "Leaf value at depth 50 should be 42");
});

/** 43. Falsy fallback values (0, false, "") honored */
test("43. Falsy fallback values (0, false, \"\") honored", () => {
    const df = $df.dataFrame([{ json: "{bad" }]);
    const r0 = df.select([$df.col("json").str.jsonDecode({ fallback: 0 }).alias("val")]).toDicts() as any[];
    const rFalse = df.select([$df.col("json").str.jsonDecode({ fallback: false }).alias("val")]).toDicts() as any[];
    const rEmpty = df.select([$df.col("json").str.jsonDecode({ fallback: "" }).alias("val")]).toDicts() as any[];
    assertEqual(r0[0].val, 0, "Falsy fallback 0 should be honored");
    assertEqual(rFalse[0].val, false, "Falsy fallback false should be honored");
    assertEqual(rEmpty[0].val, "", "Falsy fallback empty string should be honored");
});

/** 44. Empty options object {} matches no options */
test("44. Empty options object {} matches no options", () => {
    const df = $df.dataFrame([{ json: '{"a":1}' }]);
    const withEmpty = df.select([$df.col("json").str.jsonDecode({}).alias("val")]).toDicts() as any[];
    const withNone = df.select([$df.col("json").str.jsonDecode().alias("val")]).toDicts() as any[];
    assertDeepEqual(withEmpty, withNone, "Empty options object {} should match default behavior");
});

/** 45. Error thrown inside reviver triggers onError and returns fallback */
test("45. Error thrown inside reviver triggers onError and returns fallback", () => {
    let errorSeen = false;
    const df = $df.dataFrame([{ json: '{"a":1}' }]);
    const res = df.select([
        $df.col("json").str.jsonDecode({
            reviver: (_k: string, _v: unknown) => { throw new Error("reviver boom"); },
            fallback: "REV_ERR",
            onError: (_e: unknown) => { errorSeen = true; }
        }).alias("val")
    ]).toDicts() as any[];
    assert(errorSeen, "onError should be called when reviver throws");
    assertEqual(res[0].val, "REV_ERR", "Fallback should be returned when reviver throws");
});

/** 46. Error thrown inside guard triggers onError and returns fallback */
test("46. Error thrown inside guard triggers onError and returns fallback", () => {
    let errorSeen = false;
    const df = $df.dataFrame([{ json: '{"a":1}' }]);
    const res = df.select([
        $df.col("json").str.jsonDecode({
            guard: (_v: unknown): _v is { a: number } => { throw new Error("guard boom"); },
            fallback: "GUARD_ERR",
            onError: (_e: unknown) => { errorSeen = true; }
        }).alias("val")
    ]).toDicts() as any[];
    assert(errorSeen, "onError should be called when guard throws");
    assertEqual(res[0].val, "GUARD_ERR", "Fallback should be returned when guard throws");
});

/** 47. reviver returning undefined deletes key */
test("47. reviver returning undefined deletes key", () => {
    const df = $df.dataFrame([{ json: '{"keep":1,"drop":2}' }]);
    const res = df.select([
        $df.col("json").str.jsonDecode({
            reviver: (k: string, v: unknown) => (k === "drop" ? undefined : v)
        }).alias("val")
    ]).toDicts() as any[];
    assertEqual(res[0].val.keep, 1, "Kept key should remain");
    assertEqual("drop" in res[0].val, false, "Key where reviver returned undefined should be deleted");
});

/** 48. NDJSON with CRLF (\r\n) and trailing newline */
test("48. NDJSON with CRLF (\\r\\n) and trailing newline", () => {
    const df = $df.dataFrame([{ json: '{"a":1}\r\n{"a":2}\r\n' }]);
    const res = df.select([
        $df.col("json").str.jsonDecode({ format: "ndjson", fallback: null }).alias("val")
    ]).toDicts() as any[];
    assert(Array.isArray(res[0].val), "CRLF NDJSON should return an array");
    assertEqual(res[0].val.length, 2, "CRLF NDJSON with trailing newline should parse 2 objects");
});

/** 49. NDJSON skipLines + maxLines, skipLines >= total, maxLines: 0 */
test("49. NDJSON skipLines + maxLines, skipLines >= total, maxLines: 0", () => {
    const df = $df.dataFrame([{ json: '{"a":1}\n{"a":2}\n{"a":3}\n{"a":4}' }]);
    const combined = df.select([
        $df.col("json").str.jsonDecode({
            format: "ndjson",
            ndjson: { skipLines: 1, maxLines: 2 },
            fallback: null
        }).alias("val")
    ]).toDicts() as any[];
    assert(Array.isArray(combined[0].val), "skipLines: 1 + maxLines: 2 should return an array");
    assertEqual(combined[0].val.length, 2, "skipLines: 1 + maxLines: 2 should yield 2 items");

    const skipAll = df.select([
        $df.col("json").str.jsonDecode({
            format: "ndjson",
            ndjson: { skipLines: 10 },
            fallback: null
        }).alias("val")
    ]).toDicts() as any[];
    assertDeepEqual(skipAll[0].val, [], "skipLines >= total should return empty array");

    const zeroMax = df.select([
        $df.col("json").str.jsonDecode({
            format: "ndjson",
            ndjson: { maxLines: 0 },
            fallback: null
        }).alias("val")
    ]).toDicts() as any[];
    assertDeepEqual(zeroMax[0].val, [], "maxLines: 0 should return empty array");
});

/** 50. NDJSON with null row preserves null */
test("50. NDJSON with null row preserves null", () => {
    const df = $df.dataFrame([{ json: '{"a":1}\nnull\n{"a":2}' }]);
    const res = df.select([
        $df.col("json").str.jsonDecode({ format: "ndjson", allowPrimitives: true, fallback: "ERR" }).alias("val")
    ]).toDicts() as any[];
    assert(Array.isArray(res[0].val), "NDJSON with null row should return an array");
    assertEqual(res[0].val.length, 3, "NDJSON with null row should keep all 3 entries");
    assertEqual(res[0].val[1], null, "NDJSON null row should remain null");
});

/** 51. All-null column stays all-null */
test("51. All-null column stays all-null", () => {
    const df = $df.dataFrame([{ json: null }, { json: null }, { json: null }]);
    const res = df.select([
        $df.col("json").str.jsonDecode({ fallback: "FALLBACK" }).alias("val")
    ]).toDicts() as any[];
    assertEqual(res.length, 3, "All-null column should preserve row count");
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].val, null, `All-null row ${i} should stay null`);
    }
});

/** 52. Default column name preserved without alias */
test("52. Default column name preserved without alias", () => {
    const df = $df.dataFrame([{ payload: '{"x":1}' }]);
    const res = df.select([$df.col("payload").str.jsonDecode()]).toDicts() as any[];
    assert("payload" in res[0], "Default column name 'payload' should be preserved without alias");
    assertEqual(res[0].payload.x, 1, "Decoded value under default column name should match");
});

/** 53. withColumns preserving original columns */
test("53. withColumns preserving original columns", () => {
    const df = $df.dataFrame([{ id: 7, json: '{"k":"v"}' }]);
    const res = df.withColumns([
        $df.col("json").str.jsonDecode().alias("parsed")
    ]).toDicts() as any[];
    assertEqual(res[0].id, 7, "Original id column should be preserved");
    assertEqual(res[0].json, '{"k":"v"}', "Original json column should be preserved");
    assertEqual(res[0].parsed.k, "v", "New parsed column should hold decoded object");
});

/** 54. groupBy().agg(...first()) */
test("54. groupBy().agg(...first())", () => {
    const df = $df.dataFrame([
        { g: "B", json: '{"v":2}' },
        { g: "A", json: '{"v":1}' },
        { g: "A", json: '{"v":99}' }
    ]);
    const res = df
        .groupBy("g")
        .agg([$df.col("json").str.jsonDecode().first().alias("firstVal")])
        .sort({ by: "g" })
        .toDicts() as any[];
    assertEqual(res.length, 2, "groupBy should produce 2 groups");
    assertEqual(res[0].g, "A", "First sorted group should be A");
    assertEqual(res[0].firstVal.v, 1, "Group A first decoded value should be 1");
    assertEqual(res[1].g, "B", "Second sorted group should be B");
    assertEqual(res[1].firstVal.v, 2, "Group B first decoded value should be 2");
});

/** 55. Repeated identical JSON rows produce distinct object instances */
test("55. Repeated identical JSON rows produce distinct object instances", () => {
    const df = $df.dataFrame([
        { json: '{"a":1}' },
        { json: '{"a":1}' }
    ]);
    const res = df.select([$df.col("json").str.jsonDecode().alias("val")]).toDicts() as any[];
    assert(res[0].val !== res[1].val, "Identical JSON rows should decode to distinct object instances");
    assertDeepEqual(res[0].val, res[1].val, "Distinct instances should still be deeply equal");
});

/** 56. Large row count (5,000 rows) */
test("56. Large row count (5,000 rows)", () => {
    const rows = new Array<{ json: string }>(5000);
    for (let i = 0; i < 5000; i++) {
        rows[i] = { json: `{"i":${i}}` };
    }
    const df = $df.dataFrame(rows);
    const res = df.select([$df.col("json").str.jsonDecode().alias("val")]).toDicts() as any[];
    assertEqual(res.length, 5000, "Large row count should preserve all 5,000 rows");
    assertEqual(res[0].val.i, 0, "First row should decode i === 0");
    assertEqual(res[4999].val.i, 4999, "Last row should decode i === 4999");
});
