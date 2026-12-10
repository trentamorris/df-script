import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/jsonDecode.test.ts...");

/** 1. jsonDecode basic objects, null, & undefined */
{
    const df = $df.dataFrame([
        { json: '{"a": 1, "b": "foo"}' },
        { json: null },
        { json: undefined }
    ]);

    const res = df.select([$df.col("json").str.jsonDecode().alias("obj")]).toDicts() as any[];
    if (res[0].obj?.a !== 1 || res[0].obj?.b !== "foo") throw new Error("jsonDecode object failed");
    if (res[1].obj !== null || res[2].obj !== null) throw new Error("jsonDecode null/undefined failed");
}

/** 2. JSON array containing primitives: numbers, booleans, strings, & null */
{
    const df = $df.dataFrame([
        { json: '[123, -4.5e2, true, false, null, "hello"]' }
    ]);

    const res = df.select([$df.col("json").str.jsonDecode().alias("val")]).toDicts() as any[];
    const arr = res[0].val;
    if (!Array.isArray(arr) || arr[0] !== "123" || arr[1] !== "-450" || arr[2] !== "true" || arr[3] !== "false" || arr[4] !== null || arr[5] !== "hello") {
        throw new Error("JSON primitive array failed: " + JSON.stringify(arr));
    }
}

/** 3. Nested objects, arrays, & Unicode/emoji/escaped characters */
{
    const df = $df.dataFrame([
        { json: '{"k":"🚀日本語","esc":"line1\\n\\"q\\""}' },
        { json: "{}" }
    ]);

    const res = df.select([$df.col("json").str.jsonDecode().alias("val")]).toDicts() as any[];
    if (res[0].val?.k !== "🚀日本語") throw new Error("Nested Unicode failed: " + JSON.stringify(res[0].val));
    if (res[0].val?.esc !== 'line1\n"q"') throw new Error("Escaped chars failed");
    if (typeof res[1].val !== "object" || Object.keys(res[1].val).length !== 0) throw new Error("Empty object failed");
}

/** 4. Empty string, whitespace, & malformed JSON (default null vs fallback) */
{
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
        if (res[i].fb?.err !== true) throw new Error(`Malformed/empty row ${i} should return fallback`);
    }
}

/** 5. Empty DataFrame, arr.eval(), & .over("g") */
{
    const emptyDf = $df.dataFrame({ json: [] as string[] });
    const emptyRes = emptyDf.select([$df.col("json").str.jsonDecode().alias("val")]);
    if (emptyRes.height !== 0) throw new Error("Empty DataFrame failed");

    const arrDf = $df.dataFrame([
        { items: ['{"x":1}', null, '{"x":2}'] },
        { items: [] }
    ]);
    const arrRes = arrDf.select([
        $df.col("items").arr.eval($df.element().str.jsonDecode()).alias("decoded")
    ]).toDicts() as any[];
    if (arrRes[0].decoded[0]?.x !== 1 || arrRes[0].decoded[1] !== null || arrRes[0].decoded[2]?.x !== 2) {
        throw new Error("arr.eval jsonDecode failed");
    }
    if (arrRes[1].decoded.length !== 0) throw new Error("arr.eval empty failed");

    const winDf = $df.dataFrame([
        { g: "A", json: '{"v":10}' },
        { g: "B", json: null }
    ]);
    const winRes = winDf.select([$df.col("json").str.jsonDecode().over("g").alias("val")]).toDicts() as any[];
    if (winRes.length !== 2 || winRes[1].val !== null) throw new Error("Window .over('g') failed");
}
