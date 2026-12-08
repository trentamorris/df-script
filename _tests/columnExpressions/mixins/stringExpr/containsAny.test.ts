import { $df, Utf8 } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/containsAny.test.ts...");

/** 1. Basic string and regex array matching */
{
    const df = $df.dataFrame([
        { phrase: "DFScript is awesome!" },
        { phrase: "Hello world!" },
        { phrase: null }
    ]);

    const res = df.select([
        $df.col("phrase").str.containsAny(["missing", "awesome"]).alias("c_any"),
        $df.col("phrase").str.containsAny(["foo", "bar"]).alias("c_none"),
        $df.col("phrase").str.containsAny([/notfound/, /awesome/i]).alias("c_regex_any")
    ]).toDicts() as any[];

    if (res[0].c_any !== true || res[0].c_none !== false) throw new Error("containsAny row 0 failed");
    if (res[0].c_regex_any !== true) throw new Error("containsAny regex row 0 failed");
    if (res[1].c_any !== false) throw new Error("containsAny row 1 failed");
    if (res[1].c_regex_any !== false) throw new Error("containsAny regex row 1 failed");
    if (res[2].c_any !== null) throw new Error("containsAny null failed");
}

/** 2. Empty search array returns false */
{
    const df = $df.dataFrame([
        { phrase: "DFScript is awesome!" }
    ]);

    const res = df.select([
        $df.col("phrase").str.containsAny([]).alias("c_empty_arr")
    ]).toDicts() as any[];

    if (res[0].c_empty_arr !== false) throw new Error("containsAny empty search array should return false");
}

/** 3. Null pattern returns null */
{
    const df = $df.dataFrame([
        { phrase: "DFScript is awesome!" },
        { phrase: "Hello world!" },
        { phrase: null }
    ]);

    const res = df.select([
        $df.col("phrase").str.containsAny(null as any).alias("c_null_pat")
    ]).toDicts() as any[];

    if (res[0].c_null_pat !== null) throw new Error("containsAny null pattern should return null");
    if (res[1].c_null_pat !== null) throw new Error("containsAny null pattern should return null for row 1");
    if (res[2].c_null_pat !== null) throw new Error("containsAny null pattern should return null for null cell");
}

/** 4. Mixed string literals and RegExp in the same array */
{
    const df = $df.dataFrame([
        { code: "ERR_404_NOT_FOUND (status: [FAIL])" },
        { code: "function test() {\n  return 42;\n}" },
        { code: "" },
        { code: null }
    ], { code: Utf8 });

    const res = df.select([
        $df.col("code").str.containsAny(["SUCCESS", /ERR_\d+/, "OK"]).alias("mixed_patterns")
    ]).toDicts() as any[];

    if (res[0].mixed_patterns !== true) throw new Error("Edge 1 mixed patterns failed for row 0");
    if (res[1].mixed_patterns !== false) throw new Error("Edge 1 should be false for row 1");
    if (res[2].mixed_patterns !== false) throw new Error("Edge 1 should be false for empty string");
    if (res[3].mixed_patterns !== null) throw new Error("Edge 1 row 3 must be null");
}

/** 5. Literal regex meta-characters in search array */
{
    const df = $df.dataFrame([
        { code: "ERR_404_NOT_FOUND (status: [FAIL])" },
        { code: null }
    ], { code: Utf8 });

    const res = df.select([
        $df.col("code").str.containsAny(["[FAIL]", "[WARN]"]).alias("literal_brackets")
    ]).toDicts() as any[];

    if (res[0].literal_brackets !== true) throw new Error("Edge 2 literal brackets failed for row 0");
    if (res[1].literal_brackets !== null) throw new Error("Edge 2 row 3 must be null");
}

/** 6. Multiple stateful global regexes in search array */
{
    const df = $df.dataFrame([
        { code: "ERR_404_NOT_FOUND (status: [FAIL])" },
        { code: "function test() {\n  return 42;\n}" }
    ], { code: Utf8 });

    const res = df.select([
        $df.col("code").str.containsAny([/not_found/gi, /return/g]).alias("multi_stateful")
    ]).toDicts() as any[];

    if (res[0].multi_stateful !== true) throw new Error("Edge 3 multi-stateful failed for row 0");
    if (res[1].multi_stateful !== true) throw new Error("Edge 3 (/return/g) should match row 1");
}

/** 7. All patterns missing returns false */
{
    const df = $df.dataFrame([
        { code: "ERR_404_NOT_FOUND (status: [FAIL])" }
    ], { code: Utf8 });

    const res = df.select([
        $df.col("code").str.containsAny(["MISSING_1", /MISSING_2/]).alias("all_missing")
    ]).toDicts() as any[];

    if (res[0].all_missing !== false) throw new Error("Edge 4 all missing should be false for row 0");
}

/** 8. Empty string in search array matches non-null strings */
{
    const df = $df.dataFrame([
        { code: "ERR_404_NOT_FOUND (status: [FAIL])" },
        { code: "" },
        { code: null }
    ], { code: Utf8 });

    const res = df.select([
        $df.col("code").str.containsAny(["", "dummy"]).alias("has_empty_in_array")
    ]).toDicts() as any[];

    if (res[0].has_empty_in_array !== true) throw new Error("Edge 5 should be true for row 0");
    if (res[1].has_empty_in_array !== true) throw new Error("Edge 5 should match empty string with empty pattern");
    if (res[2].has_empty_in_array !== null) throw new Error("Edge 5 row 3 must be null");
}
