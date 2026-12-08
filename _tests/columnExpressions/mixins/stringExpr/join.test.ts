import { $df } from "df-script";
import { DataTypeRegistry } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/join.test.ts...");

/** 1. join string arrays with custom and default separators */
{
    const df = $df.dataFrame({
        tags: [["a", "b", "c"], ["x", "y"], [], null]
    });

    const res = df.select([
        $df.col("tags").str.join("-").alias("dash"),
        $df.col("tags").str.join().alias("def")
    ]).toDicts() as any[];

    if (res[0].dash !== "a-b-c" || res[0].def !== "abc") throw new Error("join row 0 failed");
    if (res[1].dash !== "x-y") throw new Error("join row 1 failed");
    if (res[2].dash !== "") throw new Error("join empty failed");
    if (res[3].dash !== null) throw new Error("join null failed");
}

/** 2. join string arrays with ignoreNulls option */
{
    const df = $df.dataFrame({
        tags: [["foo", null, "bar"]]
    });

    const res = df.select([
        $df.col("tags").str.join("-", { ignoreNulls: true }).alias("ign_null")
    ]).toDicts() as any[];

    if (res[0].ign_null !== "foo-bar") throw new Error("join ignore nulls failed");
}

/** 3. join TypedArray columns */
{
    const dfTyped = $df.dataFrame({
        tags: [new Int32Array([1, 2, 3]), new Uint8Array([]), null]
    }, {
        tags: DataTypeRegistry.Array(DataTypeRegistry.Int32)
    });

    const resTyped = dfTyped.select([
        $df.col("tags").str.join(",").alias("joined")
    ]).toDicts() as any[];

    if (resTyped[0].joined !== "1,2,3") throw new Error("join TypedArray failed");
    if (resTyped[1].joined !== "") throw new Error("join empty TypedArray failed");
    if (resTyped[2].joined !== null) throw new Error("join null TypedArray failed");
}

/** 4. join non-array scalar column returns null */
{
    const nonArrayDf = $df.dataFrame({ scalar: ["scalar_string"] });
    const resDirect = nonArrayDf.select([$df.col("scalar" as any).str.join("-").alias("res")]).toDicts() as any[];
    if (resDirect[0].res !== null) throw new Error("join non-array scalar should evaluate to null");
}
