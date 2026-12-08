import { $df, Utf8, Int32 } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/concat.test.ts...");

/** 1. Basic concat with column expression */
{
    const df = $df.dataFrame([
        { a: "hello", b: " world" },
        { a: "foo", b: "bar" },
        { a: null, b: "baz" }
    ]);

    const res = df.select([
        $df.col("a").str.concat($df.col("b")).alias("c1")
    ]).toDicts() as any[];

    if (res[0].c1 !== "hello world") throw new Error("concat failed");
    if (res[1].c1 !== "foobar") throw new Error("concat 1 failed");
    if (res[2].c1 !== null) throw new Error("concat null failed");
}

/** 2. Basic concat with string literal */
{
    const df = $df.dataFrame([
        { a: "hello" },
        { a: null }
    ]);

    const res = df.select([
        $df.col("a").str.concat("!").alias("c2")
    ]).toDicts() as any[];

    if (res[0].c2 !== "hello!") throw new Error("concat literal failed");
    if (res[1].c2 !== null) throw new Error("concat literal null failed");
}

/** 3. Dynamic numeric column concatenation */
{
    const df = $df.dataFrame([
        { s: "order-", num_col: 101 },
        { s: "", num_col: 0 },
        { s: "Hello 🌍 ", num_col: 999 }
    ], { s: Utf8, num_col: Int32 });

    const res = df.select([
        $df.col("s").str.concat($df.col("num_col")).alias("dyn_concat")
    ]).toDicts() as any[];

    if (res[0].dyn_concat !== "order-101") throw new Error("Edge 1 row 0 failed");
    if (res[1].dyn_concat !== "0") throw new Error("Edge 1 row 1 failed");
    if (res[2].dyn_concat !== "Hello 🌍 999") throw new Error("Edge 1 row 2 failed");
}

/** 4. Empty string concatenation (literal and dynamic column) */
{
    const df = $df.dataFrame([
        { s: "order-", empty_s: "" },
        { s: "", empty_s: "" },
        { s: "Hello 🌍 ", empty_s: "🚀" }
    ], { s: Utf8, empty_s: Utf8 });

    const res = df.select([
        $df.col("s").str.concat("").alias("concat_empty"),
        $df.col("s").str.concat($df.col("empty_s")).alias("concat_dyn_empty")
    ]).toDicts() as any[];

    if (res[0].concat_empty !== "order-") throw new Error("Edge 2 row 0 failed");
    if (res[0].concat_dyn_empty !== "order-") throw new Error("Edge 3 row 0 failed");
    if (res[1].concat_empty !== "") throw new Error("Edge 2 row 1 failed");
    if (res[2].concat_dyn_empty !== "Hello 🌍 🚀") throw new Error("Edge 3 row 2 failed");
}

/** 5. Unicode and emoji concatenation */
{
    const df = $df.dataFrame([
        { s: "Hello 🌍 " }
    ], { s: Utf8 });

    const res = df.select([
        $df.col("s").str.concat("🎉").alias("concat_emoji")
    ]).toDicts() as any[];

    if (res[0].concat_emoji !== "Hello 🌍 🎉") throw new Error("Edge 4 row 2 failed");
}

/** 6. Kleene null logic for null base and null operand */
{
    const df = $df.dataFrame([
        { s: null, num_col: 55, empty_s: "prefix" },
        { s: "base", num_col: null, empty_s: null }
    ], { s: Utf8, num_col: Int32, empty_s: Utf8 });

    const res = df.select([
        $df.col("s").str.concat($df.col("num_col")).alias("dyn_concat"),
        $df.col("s").str.concat("").alias("concat_empty"),
        $df.col("s").str.concat($df.col("empty_s")).alias("concat_dyn_empty")
    ]).toDicts() as any[];

    if (res[0].dyn_concat !== null) throw new Error("Edge 1 row 3 must be null");
    if (res[0].concat_empty !== null) throw new Error("Edge 2 row 3 must be null");
    if (res[1].dyn_concat !== null) throw new Error("Edge 1 row 4 must be null");
    if (res[1].concat_dyn_empty !== null) throw new Error("Edge 3 row 4 must be null");
}
