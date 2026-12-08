import { $df, Utf8 } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/contains.test.ts...");

/** 1. Basic substring and regex matching */
{
    const df = $df.dataFrame([
        { phrase: "DFScript is awesome!" },
        { phrase: "Hello world!" },
        { phrase: null }
    ]);

    const res = df.select([
        $df.col("phrase").str.contains("awesome").alias("c_str"),
        $df.col("phrase").str.contains(/is/i).alias("c_regex"),
        $df.col("phrase").str.contains("missing").alias("c_missing")
    ]).toDicts() as any[];

    if (res[0].c_str !== true || res[0].c_regex !== true) throw new Error("contains row 0 failed");
    if (res[1].c_str !== false || res[1].c_missing !== false) throw new Error("contains row 1 failed");
    if (res[2].c_str !== null) throw new Error("contains null failed");
}

/** 2. Stateful global regex resets lastIndex across rows */
{
    const df = $df.dataFrame([
        { phrase: "DFScript is awesome!" },
        { phrase: "Hello world!" }
    ]);

    const statefulRegex = /is/g;

    const res = df.select([
        $df.col("phrase").str.contains(statefulRegex).alias("c_stateful")
    ]).toDicts() as any[];

    if (res[0].c_stateful !== true) throw new Error("contains stateful row 0 failed");
    if (res[1].c_stateful !== false) throw new Error("contains stateful row 1 failed");
}

/** 3. Empty pattern matches non-empty and empty strings */
{
    const df = $df.dataFrame([
        { text: "DFScript is awesome!" },
        { text: "" },
        { text: null }
    ], { text: Utf8 });

    const res = df.select([
        $df.col("text").str.contains("").alias("contains_empty")
    ]).toDicts() as any[];

    if (res[0].contains_empty !== true) throw new Error("contains empty pattern failed");
    if (res[1].contains_empty !== true) throw new Error("Edge 4 contains empty should be true for empty string");
    if (res[2].contains_empty !== null) throw new Error("contains empty pattern on null must be null");
}

/** 4. Null pattern returns null */
{
    const df = $df.dataFrame([
        { phrase: "DFScript is awesome!" },
        { phrase: "Hello world!" },
        { phrase: null }
    ]);

    const res = df.select([
        $df.col("phrase").str.contains(null as any).alias("c_null_pat")
    ]).toDicts() as any[];

    if (res[0].c_null_pat !== null) throw new Error("contains null pattern should return null");
    if (res[1].c_null_pat !== null) throw new Error("contains null pattern should return null for row 1");
    if (res[2].c_null_pat !== null) throw new Error("contains null pattern should return null for null cell");
}

/** 5. Literal search of regex meta-characters */
{
    const df = $df.dataFrame([
        { text: "Price is [2026] (USD) $100 * ^special^." },
        { text: "First line\nSecond line\r\nThird line" },
        { text: null }
    ], { text: Utf8 });

    const res = df.select([
        $df.col("text").str.contains("[2026]").alias("has_brackets"),
        $df.col("text").str.contains("$100").alias("has_dollar"),
        $df.col("text").str.contains("^special^").alias("has_caret")
    ]).toDicts() as any[];

    if (res[0].has_brackets !== true) throw new Error("Edge 1 brackets failed");
    if (res[0].has_dollar !== true) throw new Error("Edge 1 dollar failed");
    if (res[0].has_caret !== true) throw new Error("Edge 1 caret failed");
    if (res[1].has_brackets !== false) throw new Error("Edge 1 brackets should be false for row 1");
    if (res[2].has_brackets !== null) throw new Error("Edge 1 row 3 must be null");
}

/** 6. Compiled regex with escape sequences */
{
    const df = $df.dataFrame([
        { text: "Price is [2026] (USD) $100 * ^special^." },
        { text: "" }
    ], { text: Utf8 });

    const res = df.select([
        $df.col("text").str.contains(/\[\d{4}\]/).alias("regex_digits"),
        $df.col("text").str.contains(/\$100/).alias("regex_escaped_dollar")
    ]).toDicts() as any[];

    if (res[0].regex_digits !== true) throw new Error("Edge 2 regex digits failed");
    if (res[0].regex_escaped_dollar !== true) throw new Error("Edge 2 escaped dollar failed");
    if (res[1].regex_digits !== false) throw new Error("Edge 2 regex digits should be false for empty string");
}

/** 7. Multiline regex flag matching */
{
    const df = $df.dataFrame([
        { text: "First line\nSecond line\r\nThird line" },
        { text: null }
    ], { text: Utf8 });

    const res = df.select([
        $df.col("text").str.contains(/^Second/m).alias("multiline_match")
    ]).toDicts() as any[];

    if (res[0].multiline_match !== true) throw new Error("Edge 3 multiline failed");
    if (res[1].multiline_match !== null) throw new Error("Edge 3 row 3 must be null");
}
