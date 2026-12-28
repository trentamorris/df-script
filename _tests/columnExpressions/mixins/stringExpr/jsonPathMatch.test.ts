import { $df, InvalidArgumentError } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/jsonPathMatch.test.ts...");

/** 1. Basic nested property, number, and array index extraction */
test("1. Basic nested property, number, and array index extraction", () => {
    const df = $df.dataFrame({
        json_str: [
            '{"user": {"name": "Alice", "age": 30, "tags": ["admin", "dev"]}, "active": true}',
            '{"user": {"name": "Bob", "age": 25, "tags": ["user", "guest", "tester"]}, "active": false}',
            null
        ]
    });

    const res = df.select([
        $df.col("json_str").str.jsonPathMatch("$.user.name").alias("name"),
        $df.col("json_str").str.jsonPathMatch("$.user.age").alias("age"),
        $df.col("json_str").str.jsonPathMatch("$.user.tags[0]").alias("first_tag")
    ]).toDicts() as any[];

    assertEqual(res[0].name, "Alice", "row 0 name");
    assertEqual(res[0].age, "30", "row 0 age stringified");
    assertEqual(res[0].first_tag, "admin", "row 0 first tag");
    assertEqual(res[1].name, "Bob", "row 1 name");
    assertEqual(res[2].name, null, "row 2 null input returns null");
});

/** 2. Root-only "$" returns stringified root object */
test("2. Root-only \"$\" returns stringified root object", () => {
    const df = $df.dataFrame({ j: ['{"a":1,"b":2}'] });
    const res = df.select($df.col("j").str.jsonPathMatch("$").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, '{"a":1,"b":2}', "root-only $ returns serialized JSON object");
});

/** 3. Missing "$" prefix still resolves property path */
test("3. Missing \"$\" prefix still resolves property path", () => {
    const df = $df.dataFrame({ j: ['{"user":{"name":"Alice"}}'] });
    const res = df.select($df.col("j").str.jsonPathMatch("user.name").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "Alice", "missing $ prefix resolves user.name");
});

/** 4. Bracket single-quoted key with dot */
test("4. Bracket single-quoted key with dot", () => {
    const df = $df.dataFrame({ j: ['{"a.b":"dotted"}'] });
    const res = df.select($df.col("j").str.jsonPathMatch("$['a.b']").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "dotted", "single-quoted bracket key with dot");
});

/** 5. Bracket double-quoted key with escaped quote */
test("5. Bracket double-quoted key with escaped quote", () => {
    const df = $df.dataFrame({ j: ['{"it\\"s":"quoted"}'] });
    const res = df.select($df.col("j").str.jsonPathMatch('$["it\\"s"]').alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "quoted", "double-quoted bracket key with escaped quote");
});

/** 6. Negative array index extracts from end */
test("6. Negative array index extracts from end", () => {
    const df = $df.dataFrame({ j: ['{"arr":["a","b","c"]}'] });
    const res = df.select($df.col("j").str.jsonPathMatch("$.arr[-1]").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "c", "negative index -1 returns last element");
});

/** 7. Out-of-bounds positive array index returns null */
test("7. Out-of-bounds positive array index returns null", () => {
    const df = $df.dataFrame({ j: ['{"arr":["a","b"]}'] });
    const res = df.select($df.col("j").str.jsonPathMatch("$.arr[10]").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, null, "OOB positive index returns null");
});

/** 8. Out-of-bounds negative array index returns null */
test("8. Out-of-bounds negative array index returns null", () => {
    const df = $df.dataFrame({ j: ['{"arr":["a","b"]}'] });
    const res = df.select($df.col("j").str.jsonPathMatch("$.arr[-10]").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, null, "OOB negative index returns null");
});

/** 9. Array slice [:2] returns first matched element */
test("9. Array slice [:2] returns first matched element", () => {
    const df = $df.dataFrame({ j: ['{"arr":[10,20,30,40]}'] });
    const res = df.select($df.col("j").str.jsonPathMatch("$.arr[:2]").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "10", "slice [:2] returns first element");
});

/** 10. Array slice [1:] returns first matched element starting at index 1 */
test("10. Array slice [1:] returns first matched element starting at index 1", () => {
    const df = $df.dataFrame({ j: ['{"arr":[10,20,30,40]}'] });
    const res = df.select($df.col("j").str.jsonPathMatch("$.arr[1:]").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "20", "slice [1:] returns element at index 1");
});

/** 11. Array slice [::2] returns first matched element with step 2 */
test("11. Array slice [::2] returns first matched element with step 2", () => {
    const df = $df.dataFrame({ j: ['{"arr":[10,20,30,40]}'] });
    const res = df.select($df.col("j").str.jsonPathMatch("$.arr[::2]").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "10", "slice [::2] returns first element");
});

/** 12. Array slice [::-1] reverses array and returns last element */
test("12. Array slice [::-1] reverses array and returns last element", () => {
    const df = $df.dataFrame({ j: ['{"arr":[10,20,30,40]}'] });
    const res = df.select($df.col("j").str.jsonPathMatch("$.arr[::-1]").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "40", "slice [::-1] returns reversed first element");
});

/** 13. Array slice with step === 0 returns null */
test("13. Array slice with step === 0 returns null", () => {
    const df = $df.dataFrame({ j: ['{"arr":[10,20,30]}'] });
    const res = df.select($df.col("j").str.jsonPathMatch("$.arr[::0]").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, null, "slice with step 0 returns null");
});

/** 14. Bracket wildcard [*] returns first element */
{
    const df = $df.dataFrame({ j: ['{"arr":["first","second"]}'] });
    const res = df.select($df.col("j").str.jsonPathMatch("$.arr[*]").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "first", "wildcard [*] returns first element");
}

/** 15. Dot wildcard .* returns first value */
{
    const df = $df.dataFrame({ j: ['{"a":1,"b":2}'] });
    const res = df.select($df.col("j").str.jsonPathMatch("$.*").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "1", "dot wildcard .* returns first object value");
}

/** 16. Recursive descent $..name finds nested key */
test("16. Recursive descent $..name finds nested key", () => {
    const df = $df.dataFrame({ j: ['{"a":{"b":{"name":"deep"}}}'] });
    const res = df.select($df.col("j").str.jsonPathMatch("$..name").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "deep", "recursive descent $..name finds nested property");
});

/** 17. Recursive descent $..* returns first descendant value */
{
    const df = $df.dataFrame({ j: ['{"a":{"b":42}}'] });
    const res = df.select($df.col("j").str.jsonPathMatch("$..*").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, '{"b":42}', "recursive descent $..* returns first descendant");
}

/** 18. Malformed path $[abc] returns null */
test("18. Malformed path $[abc] returns null", () => {
    const df = $df.dataFrame({ j: ['{"abc":1}'] });
    const res = df.select($df.col("j").str.jsonPathMatch("$[abc]").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, null, "malformed path $[abc] returns null");
});

/** 19. Malformed path $..[ returns null */
test("19. Malformed path $..[ returns null", () => {
    const df = $df.dataFrame({ j: ['{"a":1}'] });
    const res = df.select($df.col("j").str.jsonPathMatch("$..[").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, null, "malformed path $..[ returns null");
});

/** 20. Malformed path with unclosed quote returns null */
test("20. Malformed path with unclosed quote returns null", () => {
    const df = $df.dataFrame({ j: ['{"a":1}'] });
    const res = df.select($df.col("j").str.jsonPathMatch("$['a]").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, null, "unclosed quote path returns null");
});

/** 21. Empty path "" returns null */
test("21. Empty path \"\" returns null", () => {
    const df = $df.dataFrame({ j: ['{"a":1}'] });
    const res = df.select($df.col("j").str.jsonPathMatch("").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, null, "empty path returns null");
});

/** 22. Whitespace-only path "   " returns null */
test("22. Whitespace-only path \"   \" returns null", () => {
    const df = $df.dataFrame({ j: ['{"a":1}'] });
    const res = df.select($df.col("j").str.jsonPathMatch("   ").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, null, "whitespace-only path returns null");
});

/** 23. Invalid JSON throws InvalidArgumentError */
test("23. Invalid JSON throws InvalidArgumentError", () => {
    const df = $df.dataFrame({ j: ["{invalid json}"] });
    let caught = false;
    try {
        df.select($df.col("j").str.jsonPathMatch("$.a").alias("out"));
    } catch (err) {
        caught = err instanceof InvalidArgumentError;
    }
    assert(caught, "invalid JSON throws InvalidArgumentError");
});

/** 24. Empty and whitespace-only JSON strings return null */
test("24. Empty and whitespace-only JSON strings return null", () => {
    const df = $df.dataFrame({ j: ["", "   ", "\n\t"] });
    const res = df.select($df.col("j").str.jsonPathMatch("$.a").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, null, "empty JSON returns null");
    assertEqual(res[1].out, null, "whitespace JSON returns null");
    assertEqual(res[2].out, null, "newline/tab JSON returns null");
});

/** 25. Primitive JSON roots with "$" */
test("25. Primitive JSON roots with \"$\"", () => {
    const df = $df.dataFrame({ j: ["42", "true", '"hello"', "null"] });
    const res = df.select($df.col("j").str.jsonPathMatch("$").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "42", "numeric primitive root");
    assertEqual(res[1].out, "true", "boolean primitive root");
    assertEqual(res[2].out, "hello", "string primitive root");
    assertEqual(res[3].out, null, "null primitive root");
});

/** 26. Object and array matches return JSON.stringify output */
test("26. Object and array matches return JSON.stringify output", () => {
    const df = $df.dataFrame({ j: ['{"obj":{"x":1},"arr":[1,2,3]}'] });
    const res = df.select([
        $df.col("j").str.jsonPathMatch("$.obj").alias("obj"),
        $df.col("j").str.jsonPathMatch("$.arr").alias("arr")
    ]).toDicts() as any[];
    assertEqual(res[0].obj, '{"x":1}', "object match serialized with JSON.stringify");
    assertEqual(res[0].arr, "[1,2,3]", "array match serialized with JSON.stringify");
});

/** 27. Falsy leaves (false, 0, "") are preserved as strings while JSON null returns null */
test("27. Falsy leaves (false, 0, \"\") are preserved as strings while JSON null returns null", () => {
    const df = $df.dataFrame({ j: ['{"f":false,"z":0,"e":"","n":null}'] });
    const res = df.select([
        $df.col("j").str.jsonPathMatch("$.f").alias("f"),
        $df.col("j").str.jsonPathMatch("$.z").alias("z"),
        $df.col("j").str.jsonPathMatch("$.e").alias("e"),
        $df.col("j").str.jsonPathMatch("$.n").alias("n")
    ]).toDicts() as any[];
    assertEqual(res[0].f, "false", "false leaf preserved as 'false'");
    assertEqual(res[0].z, "0", "0 leaf preserved as '0'");
    assertEqual(res[0].e, "", "empty string leaf preserved as ''");
    assertEqual(res[0].n, null, "JSON null returns null");
});

/** 28. Missing property and type mismatch return null */
test("28. Missing property and type mismatch return null", () => {
    const df = $df.dataFrame({ j: ['{"a":123}'] });
    const res = df.select([
        $df.col("j").str.jsonPathMatch("$.missing").alias("missing"),
        $df.col("j").str.jsonPathMatch("$.a.nested").alias("nested"),
        $df.col("j").str.jsonPathMatch("$.a[0]").alias("idx")
    ]).toDicts() as any[];
    assertEqual(res[0].missing, null, "missing property returns null");
    assertEqual(res[0].nested, null, "property on primitive returns null");
    assertEqual(res[0].idx, null, "array index on primitive returns null");
});

/** 29. Unsafe keys ($.__proto__, $.constructor, $.prototype) return null */
test("29. Unsafe keys ($.__proto__, $.constructor, $.prototype) return null", () => {
    const df = $df.dataFrame({ j: ['{"a":1}'] });
    const res = df.select([
        $df.col("j").str.jsonPathMatch("$.__proto__").alias("p"),
        $df.col("j").str.jsonPathMatch("$.constructor").alias("c"),
        $df.col("j").str.jsonPathMatch("$.prototype").alias("pr")
    ]).toDicts() as any[];
    assertEqual(res[0].p, null, "__proto__ blocked");
    assertEqual(res[0].c, null, "constructor blocked");
    assertEqual(res[0].pr, null, "prototype blocked");
});

/** 30. Works on sliced DataFrame df.slice(1, 3) */
test("30. Works on sliced DataFrame df.slice(1, 3)", () => {
    const df = $df.dataFrame({
        j: ['{"v":0}', '{"v":1}', '{"v":2}', '{"v":3}']
    }).slice(1, 3);
    const res = df.select($df.col("j").str.jsonPathMatch("$.v").alias("v")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.v), ["1", "2"], "df.slice(1, 3) preserves row alignment");
});

/** 31. Works on empty DataFrame from filter() */
test("31. Works on empty DataFrame from filter()", () => {
    const df = $df.dataFrame({
        j: ['{"v":1}', '{"v":2}']
    }).filter($df.col("j").str.lenChars().gt(1000));
    const res = df.select($df.col("j").str.jsonPathMatch("$.v").alias("v")).toDicts() as any[];
    assertEqual(res.length, 0, "empty filtered DataFrame returns 0 rows");
});

/** 32. Works on empty DataFrame from df.slice(2, 2) */
test("32. Works on empty DataFrame from df.slice(2, 2)", () => {
    const df = $df.dataFrame({
        j: ['{"v":1}', '{"v":2}', '{"v":3}']
    }).slice(2, 2);
    const res = df.select($df.col("j").str.jsonPathMatch("$.v").alias("v")).toDicts() as any[];
    assertEqual(res.length, 0, "empty sliced DataFrame returns 0 rows");
});

/** 33. Works inside .arr.eval() */
test("33. Works inside .arr.eval()", () => {
    const df = $df.dataFrame({
        items: [
            ['{"k":"a"}', '{"k":"b"}'],
            ['{"k":"c"}']
        ]
    });
    const res = df.select(
        $df.col("items").arr.eval($df.element().str.jsonPathMatch("$.k")).alias("keys")
    ).toDicts() as any[];
    assertDeepEqual(res[0].keys, ["a", "b"], "arr.eval row 0");
    assertDeepEqual(res[1].keys, ["c"], "arr.eval row 1");
});

/** 34. Idempotency: repeated calls yield identical results */
test("34. Idempotency: repeated calls yield identical results", () => {
    const df = $df.dataFrame({ j: ['{"user":{"name":"Alice"}}', '{"user":{"name":"Bob"}}'] });
    const expr = $df.col("j").str.jsonPathMatch("$.user.name").alias("name");
    const r1 = df.select(expr).toDicts() as any[];
    const r2 = df.select(expr).toDicts() as any[];
    assertDeepEqual(r1, r2, "repeated execution produces identical output");
});

/** 35. Large input (5000 rows) */
test("35. Large input (5000 rows)", () => {
    const rows = Array.from({ length: 5000 }, (_, i) => `{"id":${i},"val":"v${i}"}`);
    const df = $df.dataFrame({ j: rows });
    const res = df.select($df.col("j").str.jsonPathMatch("$.val").alias("v")).toDicts() as any[];
    assertEqual(res.length, 5000, "large input length");
    assertEqual(res[0].v, "v0", "large input first row");
    assertEqual(res[4999].v, "v4999", "large input last row");
});

/** 36. Root-level JSON array ($[0].id, $[-1].id, $[*].id) */
{
    const df = $df.dataFrame({ j: ['[{"id":10},{"id":20},{"id":30}]'] });
    const res = df.select([
        $df.col("j").str.jsonPathMatch("$[0].id").alias("first"),
        $df.col("j").str.jsonPathMatch("$[-1].id").alias("last"),
        $df.col("j").str.jsonPathMatch("$[*].id").alias("all")
    ]).toDicts() as any[];
    assertEqual(res[0].first, "10", "root array $[0].id");
    assertEqual(res[0].last, "30", "root array $[-1].id");
    assertEqual(res[0].all, "10", "root array $[*].id returns first match");
}

/** 37. Empty string key ($[''], $[""]) */
test("37. Empty string key ($[''], $[\"\"])", () => {
    const df = $df.dataFrame({ j: ['{"":"empty_val","a":1}'] });
    const res = df.select([
        $df.col("j").str.jsonPathMatch("$['']").alias("single"),
        $df.col("j").str.jsonPathMatch('$[""]').alias("double")
    ]).toDicts() as any[];
    assertEqual(res[0].single, "empty_val", "empty string key with single quotes");
    assertEqual(res[0].double, "empty_val", "empty string key with double quotes");
});

/** 38. Bracket keys with spaces, ], backslashes, emoji */
test("38. Bracket keys with spaces, ], backslashes, emoji", () => {
    const df = $df.dataFrame({
        j: [JSON.stringify({ "a b": "space", "x]y": "bracket", "p\\q": "slash", "😀": "smile" })]
    });
    const res = df.select([
        $df.col("j").str.jsonPathMatch("$['a b']").alias("space"),
        $df.col("j").str.jsonPathMatch("$['x]y']").alias("bracket"),
        $df.col("j").str.jsonPathMatch("$['p\\\\q']").alias("slash"),
        $df.col("j").str.jsonPathMatch("$['😀']").alias("emoji")
    ]).toDicts() as any[];
    assertEqual(res[0].space, "space", "bracket key with space");
    assertEqual(res[0].bracket, "bracket", "bracket key with ]");
    assertEqual(res[0].slash, "slash", "bracket key with backslash");
    assertEqual(res[0].emoji, "smile", "bracket key with emoji");
});

/** 39. Negative slice bounds, reverse slice, OOB slice, empty slice */
test("39. Negative slice bounds, reverse slice, OOB slice, empty slice", () => {
    const df = $df.dataFrame({ j: ['{"a":[0,1,2,3,4]}'] });
    const res = df.select([
        $df.col("j").str.jsonPathMatch("$.a[-3:-1]").alias("neg"),
        $df.col("j").str.jsonPathMatch("$.a[3:1:-1]").alias("rev"),
        $df.col("j").str.jsonPathMatch("$.a[10:20]").alias("oob"),
        $df.col("j").str.jsonPathMatch("$.a[3:1]").alias("empty")
    ]).toDicts() as any[];
    assertEqual(res[0].neg, "2", "negative slice bounds [-3:-1] returns first match");
    assertEqual(res[0].rev, "3", "reverse slice [3:1:-1] returns first match");
    assertEqual(res[0].oob, null, "OOB slice [10:20] returns null");
    assertEqual(res[0].empty, null, "empty slice [3:1] returns null");
});

/** 40. Chained wildcards and recursive descent into arrays */
test("40. Chained wildcards and recursive descent into arrays", () => {
    const df = $df.dataFrame({
        j: ['{"groups":[{"items":[{"v":1},{"v":2}]},{"items":[{"v":3}]}]}']
    });
    const res = df.select([
        $df.col("j").str.jsonPathMatch("$.groups[*].items[0].v").alias("chained"),
        $df.col("j").str.jsonPathMatch("$..items[0].v").alias("descent")
    ]).toDicts() as any[];
    assertEqual(res[0].chained, "1", "chained wildcards $.groups[*].items[0].v returns first match");
    assertEqual(res[0].descent, "1", "recursive descent into arrays $..items[0].v returns first match");
});

/** 41. Wildcard [*] on empty array and .* on empty object return null */
{
    const df = $df.dataFrame({ j: ['{"arr":[],"obj":{}}'] });
    const res = df.select([
        $df.col("j").str.jsonPathMatch("$.arr[*]").alias("arr_wild"),
        $df.col("j").str.jsonPathMatch("$.obj.*").alias("obj_wild")
    ]).toDicts() as any[];
    assertEqual(res[0].arr_wild, null, "wildcard [*] on empty array returns null");
    assertEqual(res[0].obj_wild, null, "wildcard .* on empty object returns null");
}

/** 42. Unsafe keys via bracket notation and recursive descent return null */
test("42. Unsafe keys via bracket notation and recursive descent return null", () => {
    const df = $df.dataFrame({ j: ['{"a":{"b":1}}'] });
    const res = df.select([
        $df.col("j").str.jsonPathMatch("$['__proto__']").alias("bp"),
        $df.col("j").str.jsonPathMatch('$["constructor"]').alias("bc"),
        $df.col("j").str.jsonPathMatch("$['toString']").alias("bt"),
        $df.col("j").str.jsonPathMatch("$..__proto__").alias("dp")
    ]).toDicts() as any[];
    assertEqual(res[0].bp, null, "bracket __proto__ blocked");
    assertEqual(res[0].bc, null, "bracket constructor blocked");
    assertEqual(res[0].bt, null, "bracket toString blocked");
    assertEqual(res[0].dp, null, "recursive descent __proto__ blocked");
});

/** 43. null and undefined path arguments return null */
test("43. null and undefined path arguments return null", () => {
    const df = $df.dataFrame({ j: ['{"a":1}'] });
    const res = df.select([
        $df.col("j").str.jsonPathMatch(null as any).alias("n"),
        $df.col("j").str.jsonPathMatch(undefined as any).alias("u")
    ]).toDicts() as any[];
    assertEqual(res[0].n, null, "null path returns null");
    assertEqual(res[0].u, null, "undefined path returns null");
});

/** 44. Unicode escapes, RTL, and null byte */
test("44. Unicode escapes, RTL, and null byte", () => {
    const df = $df.dataFrame({
        j: ['{"accent":"\\u00e9","emoji":"\\uD83D\\uDE00","rtl":"مرحبا","nul":"a\\u0000b"}']
    });
    const res = df.select([
        $df.col("j").str.jsonPathMatch("$.accent").alias("accent"),
        $df.col("j").str.jsonPathMatch("$.emoji").alias("emoji"),
        $df.col("j").str.jsonPathMatch("$.rtl").alias("rtl"),
        $df.col("j").str.jsonPathMatch("$.nul").alias("nul")
    ]).toDicts() as any[];
    assertEqual(res[0].accent, "é", "unicode escape \\u00e9");
    assertEqual(res[0].emoji, "😀", "surrogate pair \\uD83D\\uDE00");
    assertEqual(res[0].rtl, "مرحبا", "RTL text preserved");
    assertEqual(res[0].nul, "a\u0000b", "null byte preserved");
});

/** 45. Negative numbers, floats, and scientific notation */
test("45. Negative numbers, floats, and scientific notation", () => {
    const df = $df.dataFrame({
        j: ['{"neg":-42,"flt":3.14,"sci":1e-5}']
    });
    const res = df.select([
        $df.col("j").str.jsonPathMatch("$.neg").alias("neg"),
        $df.col("j").str.jsonPathMatch("$.flt").alias("flt"),
        $df.col("j").str.jsonPathMatch("$.sci").alias("sci")
    ]).toDicts() as any[];
    assertEqual(res[0].neg, "-42", "negative number");
    assertEqual(res[0].flt, "3.14", "float number");
    assertEqual(res[0].sci, String(1e-5), "scientific notation 1e-5");
});

/** 46. Deeply nested JSON (50 levels) with recursive descent */
test("46. Deeply nested JSON (50 levels) with recursive descent", () => {
    let nested = '{"leaf":"found"}';
    for (let i = 0; i < 50; i++) {
        nested = `{"n":${nested}}`;
    }
    const df = $df.dataFrame({ j: [nested] });
    const res = df.select($df.col("j").str.jsonPathMatch("$..leaf").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "found", "recursive descent finds leaf at depth 50");
});

/** 47. Undefined rows return null */
test("47. Undefined rows return null", () => {
    const df = $df.dataFrame({ j: [undefined, '{"a":1}', undefined] });
    const res = df.select($df.col("j").str.jsonPathMatch("$.a").alias("a")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.a), [null, "1", null], "undefined rows return null");
});

/** 48. 0-row DataFrame returns 0 rows */
test("48. 0-row DataFrame returns 0 rows", () => {
    const df = $df.dataFrame({ j: [] as string[] });
    const res = df.select($df.col("j").str.jsonPathMatch("$.a").alias("a")).toDicts() as any[];
    assertEqual(res.length, 0, "0-row DataFrame returns 0 rows");
});

/** 49. All-null column returns all null */
test("49. All-null column returns all null", () => {
    const df = $df.dataFrame({ j: [null, null, null] });
    const res = df.select($df.col("j").str.jsonPathMatch("$.a").alias("a")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.a), [null, null, null], "all-null column returns all null");
});

/** 50. Default column name without alias */
test("50. Default column name without alias", () => {
    const df = $df.dataFrame({ j: ['{"a":"ok"}'] });
    const res = df.select($df.col("j").str.jsonPathMatch("$.a"));
    assertEqual(res.columns.length, 1, "default output has 1 column");
    assert(res.columns[0].length > 0, "default column name is non-empty");
    assertEqual(res.toDicts()[0][res.columns[0]], "ok", "default column holds extracted value");
});

/** 51. withColumns + chained .str.toUpperCase() */
test("51. withColumns + chained .str.toUpperCase()", () => {
    const df = $df.dataFrame({ j: ['{"name":"alice"}', '{"name":"bob"}'] });
    const res = df.withColumns(
        $df.col("j").str.jsonPathMatch("$.name").str.toUpperCase().alias("upper_name")
    ).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.upper_name), ["ALICE", "BOB"], "withColumns + chained toUpperCase");
});

/** 52. filter on jsonPathMatch */
test("52. filter on jsonPathMatch", () => {
    const df = $df.dataFrame({
        id: [1, 2, 3],
        j: ['{"role":"admin"}', '{"role":"user"}', '{"role":"admin"}']
    });
    const res = df.filter($df.col("j").str.jsonPathMatch("$.role").eq("admin")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.id), [1, 3], "filter on jsonPathMatch");
});

/** 53. groupBy().agg(...first()) sorted by group */
test("53. groupBy().agg(...first()) sorted by group", () => {
    const df = $df.dataFrame({
        g: ["b", "a", "b", "a"],
        j: ['{"v":"b1"}', '{"v":"a1"}', '{"v":"b2"}', '{"v":"a2"}']
    });
    const res = df.groupBy("g")
        .agg($df.col("j").str.jsonPathMatch("$.v").first().alias("first_v"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertDeepEqual(res.map((r) => r.g), ["a", "b"], "groupBy keys sorted");
    assertDeepEqual(res.map((r) => r.first_v), ["a1", "b1"], "groupBy first extracted value");
});

/** 54. Window .first().over("g") */
test("54. Window .first().over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        j: ['{"v":"a1"}', '{"v":"a2"}', '{"v":"b1"}', '{"v":"b2"}']
    });
    const res = df.select([
        $df.col("g"),
        $df.col("j").str.jsonPathMatch("$.v").first().over("g").alias("win_v")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.win_v), ["a1", "a1", "b1", "b1"], "window first().over(g)");
});

/** 55. .arr.eval() with null inner elements, empty arrays, and null outer row */
test("55. .arr.eval() with null inner elements, empty arrays, and null outer row", () => {
    const df = $df.dataFrame({
        items: [
            ['{"k":"a"}', null, '{"k":"b"}'],
            [],
            null
        ]
    });
    const res = df.select(
        $df.col("items").arr.eval($df.element().str.jsonPathMatch("$.k")).alias("keys")
    ).toDicts() as any[];
    assertDeepEqual(res[0].keys, ["a", null, "b"], "arr.eval with null inner element");
    assertDeepEqual(res[1].keys, [], "arr.eval with empty array");
    assertEqual(res[2].keys, null, "arr.eval with null outer row");
});
