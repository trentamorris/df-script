import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/toInteger.test.ts...");

/** 1. toInteger basic behavior */
{
    const df = $df.dataFrame([
        { int_str: "123" },
        { int_str: null }
    ]);

    const res = df.select([$df.col("int_str").str.toInteger().alias("i")]).toDicts() as any[];
    if (res[0].i !== 123) throw new Error("toInteger failed");
    if (res[1].i !== null) throw new Error("toInteger null failed");
}

/** 2. Int32 boundary values infer Int32 */
{
    const df = $df.dataFrame({ s: ["2147483647", "-2147483648", "0"] });
    const res = df.select($df.col("s").str.toInteger().alias("i"));
    const rows = res.toDicts() as any[];
    if (rows[0].i !== 2147483647 || rows[1].i !== -2147483648 || rows[2].i !== 0) {
        throw new Error("Int32 boundary values failed");
    }
    if (res.schema["i"].name !== "Int32") {
        throw new Error(`Expected Int32, got ${res.schema["i"].name}`);
    }
}

/** 3. Values outside Int32 range clamp to Int32 bounds and infer Int32 */
{
    const df = $df.dataFrame({ s: ["2147483648", "-2147483649", "9007199254740991"] });
    const res = df.select($df.col("s").str.toInteger().alias("i"));
    const rows = res.toDicts() as any[];
    if (rows[0].i !== 2147483647 || rows[1].i !== -2147483648 || rows[2].i !== 2147483647) {
        throw new Error(`Expected Int32 clamping, got: ${JSON.stringify(rows)}`);
    }
    if (res.schema["i"].name !== "Int32") {
        throw new Error(`Expected Int32, got ${res.schema["i"].name}`);
    }
}

/** 4. Whitespace, leading zeros, decimals, and invalid strings */
{
    const df = $df.dataFrame({ s: ["  42  ", "007", "-12.9", "abc", "", "NaN", "Infinity"] });
    const rows = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    if (rows[0].i !== 42) throw new Error(`Whitespace failed: ${rows[0].i}`);
    if (rows[1].i !== 7) throw new Error(`Leading zeros failed: ${rows[1].i}`);
    if (rows[2].i !== -12) throw new Error(`Decimal truncation failed: ${rows[2].i}`);
    if (rows[3].i !== null || rows[4].i !== null || rows[5].i !== null || rows[6].i !== null) {
        throw new Error(`Invalid strings should return null: ${JSON.stringify(rows.slice(3))}`);
    }
}

/** 5. Mixed valid and invalid values in the same column */
{
    const df = $df.dataFrame({ s: ["10", "bad", null, "20", "3.14", "nope"] });
    const rows = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    if (rows[0].i !== 10 || rows[1].i !== null || rows[2].i !== null || rows[3].i !== 20 || rows[4].i !== 3 || rows[5].i !== null) {
        throw new Error(`Mixed valid/invalid failed: ${JSON.stringify(rows)}`);
    }
}

/** 6. Plus sign, negative zero, scientific notation, and hex/binary */
{
    const df = $df.dataFrame({ s: ["+42", "-0", "1e5", "1e-2", "0xff", "0b101"] });
    const rows = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    if (rows[0].i !== 42 || rows[1].i !== 0 || rows[2].i !== 100000 || rows[3].i !== 0 || rows[4].i !== null || rows[5].i !== null) {
        throw new Error(`Special numeric formats failed: ${JSON.stringify(rows)}`);
    }
}

/** 7. Empty and all-null DataFrames preserve Int32 schema */
{
    const emptyDf = $df.dataFrame({ s: [] as string[] }).select($df.col("s").str.toInteger().alias("i"));
    if (emptyDf.schema["i"].name !== "Int32") {
        throw new Error(`Expected Int32 on empty DataFrame, got ${emptyDf.schema["i"].name}`);
    }
    const allNullDf = $df.dataFrame({ s: [null, null] }).select($df.col("s").str.toInteger().alias("i"));
    if (allNullDf.schema["i"].name !== "Int32") {
        throw new Error(`Expected Int32 on all-null DataFrame, got ${allNullDf.schema["i"].name}`);
    }
}
