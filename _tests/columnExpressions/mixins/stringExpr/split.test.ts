import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/split.test.ts...");

/** 1. split basic behavior */
{
    const df = $df.dataFrame([
        { phrase: "DFScript is awesome!" },
        { phrase: null },
        { phrase: undefined }
    ]);

    const res = df.select([$df.col("phrase").str.split(" ").alias("s")]).toDicts() as any[];
    if (JSON.stringify(res[0].s) !== JSON.stringify(["DFScript", "is", "awesome!"])) throw new Error("split failed");
    if (res[1].s !== null || res[2].s !== null) throw new Error("split null/undefined failed");
}

/** 2. Empty string, delimiter not found, & consecutive/leading/trailing delimiters */
{
    const df = $df.dataFrame([
        { s: "" },
        { s: "abc" },
        { s: ",a,,b," },
        { s: ",,," }
    ]);

    const res = df.select([$df.col("s").str.split(",").alias("parts")]).toDicts() as any[];
    if (JSON.stringify(res[0].parts) !== JSON.stringify([""])) throw new Error("Empty string split failed");
    if (JSON.stringify(res[1].parts) !== JSON.stringify(["abc"])) throw new Error("Delimiter not found failed");
    if (JSON.stringify(res[2].parts) !== JSON.stringify(["", "a", "", "b", ""])) throw new Error("Consecutive delimiters failed");
    if (JSON.stringify(res[3].parts) !== JSON.stringify(["", "", "", ""])) throw new Error("All delimiters failed");
}

/** 3. Empty delimiter "" with ASCII and astral-plane Unicode/emoji */
{
    const df = $df.dataFrame([
        { s: "abc" },
        { s: "🚀a𝄞" },
        { s: "" }
    ]);

    const res = df.select([$df.col("s").str.split("").alias("chars")]).toDicts() as any[];
    if (JSON.stringify(res[0].chars) !== JSON.stringify(["a", "b", "c"])) throw new Error("Empty delimiter ASCII failed");
    if (JSON.stringify(res[1].chars) !== JSON.stringify(["🚀", "a", "𝄞"])) throw new Error("Empty delimiter astral failed: " + JSON.stringify(res[1].chars));
    if (JSON.stringify(res[2].chars) !== JSON.stringify([""])) throw new Error("Empty delimiter on empty string failed");
}

/** 4. Literal vs regex delimiter (literal: true default vs literal: false) */
{
    const df = $df.dataFrame([
        { s: "a.b.c" },
        { s: "a, b; c" }
    ]);

    const res = df.select([
        $df.col("s").str.split(".").alias("lit"),
        $df.col("s").str.split("[,;]\\s*", { literal: false }).alias("reg")
    ]).toDicts() as any[];

    if (JSON.stringify(res[0].lit) !== JSON.stringify(["a", "b", "c"])) throw new Error("Literal dot failed");
    if (JSON.stringify(res[1].reg) !== JSON.stringify(["a", "b", "c"])) throw new Error("Regex split failed");
}

/** 5. inclusive: true keeps delimiter attached to each preceding part */
{
    const df = $df.dataFrame([{ s: "a-b-c" }]);
    const res = df.select([
        $df.col("s").str.split("-", { inclusive: true }).alias("inc")
    ]).toDicts() as any[];

    if (JSON.stringify(res[0].inc) !== JSON.stringify(["a-", "b-", "c"])) {
        throw new Error("inclusive split failed: " + JSON.stringify(res[0].inc));
    }
}

/** 6. limit, negative limit, limit: 0, & exact: true null-padding */
{
    const df = $df.dataFrame([
        { s: "a/b/c/d" },
        { s: "x" }
    ]);

    const res = df.select([
        $df.col("s").str.split("/", { limit: 2 }).alias("lim2"),
        $df.col("s").str.split("/", { limit: 0 }).alias("lim0"),
        $df.col("s").str.split("/", { limit: -1 }).alias("lim_neg"),
        $df.col("s").str.split("/", { limit: 2, exact: true }).alias("exact2")
    ]).toDicts() as any[];

    if (JSON.stringify(res[0].lim2) !== JSON.stringify(["a", "b", "c/d"])) throw new Error("limit 2 failed");
    if (JSON.stringify(res[0].lim0) !== JSON.stringify(["a/b/c/d"])) throw new Error("limit 0 failed");
    if (JSON.stringify(res[0].lim_neg) !== JSON.stringify(["a", "b", "c", "d"])) throw new Error("negative limit failed");
    if (JSON.stringify(res[1].exact2) !== JSON.stringify(["x", null, null])) throw new Error("exact padding failed");
}

/** 7. strict: true throws when fewer than limit + 1 parts exist */
{
    const df = $df.dataFrame([{ s: "only_one" }]);
    let threw = false;
    try {
        df.select([$df.col("s").str.split("/", { limit: 2, strict: true })]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("strict: true should throw when parts < limit + 1");
}

/** 8. Empty DataFrame, arr.eval() chaining, & .over("g") */
{
    const emptyDf = $df.dataFrame({ s: [] as string[] });
    const emptyRes = emptyDf.select([$df.col("s").str.split(",").alias("parts")]);
    if (emptyRes.height !== 0) throw new Error("Empty DataFrame failed");

    const winDf = $df.dataFrame([
        { g: "A", s: "1:2" },
        { g: "B", s: null }
    ]);
    const winRes = winDf.select([$df.col("s").str.split(":").over("g").alias("parts")]).toDicts() as any[];
    if (!Array.isArray(winRes[0].parts) || winRes[1].parts !== null) {
        throw new Error("Window .over('g') failed: " + JSON.stringify(winRes));
    }
}
