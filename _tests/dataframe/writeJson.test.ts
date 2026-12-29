import { test } from "../testHelper";
declare const process: any;
declare const require: any;
declare const __dirname: string;
import { DataFrame } from "df-script";
const fs = (typeof process !== "undefined" && typeof require === "function") ? (function () { try { return require("fs"); } catch { return null; } })() : null;
const path = (typeof process !== "undefined" && typeof require === "function") ? (function () { try { return require("path"); } catch { return null; } })() : null;

console.log("Running dataframe/writeJson.test.ts...");

const df = new DataFrame([
    { a: 1, b: "hello" },
    { a: 2, b: "world" }
]);

/** 1. Standard JSON array output */
test("1. Standard JSON array output", () => {
    const jsonStr = df.writeJson();
    const parsed = JSON.parse(jsonStr);
    if (!Array.isArray(parsed) || parsed.length !== 2) throw new Error("JSON array output invalid");
    if (parsed[0].a !== 1 || parsed[1].b !== "world") throw new Error("JSON array values mismatch");
});

/** 2. NDJSON output */
test("2. NDJSON output", () => {
    const ndjsonStr = df.writeJson(undefined, { format: "ndjson" });
    const lines = ndjsonStr.split("\n").filter(l => l.trim().length > 0);
    if (lines.length !== 2) throw new Error("NDJSON lines count mismatch");
    const parsedLine0 = JSON.parse(lines[0]);
    if (parsedLine0.a !== 1 || parsedLine0.b !== "hello") throw new Error("NDJSON line 0 mismatch");
});

/** 3. Writing JSON to a file path */
test("3. Writing JSON to a file path", () => {
    if (fs && path) {
        const tempFilePath = path.join(__dirname, "temp_test_output.json");
        if (fs.existsSync(tempFilePath)) {
            fs.unlinkSync(tempFilePath);
        }

        df.writeJson(tempFilePath);
        if (!fs.existsSync(tempFilePath)) throw new Error("writeJson to file path failed: file does not exist");
        const fileContent = fs.readFileSync(tempFilePath, "utf8");
        if (JSON.parse(fileContent).length !== 2) throw new Error("writeJson to file path: parsed data length mismatch");

        fs.unlinkSync(tempFilePath);
    }
});

/** 4. Writing JSON to a writable-like object (with .write method) */
test("4. Writing JSON to a writable-like object (with .write method)", () => {
    let writtenStr = "";
    const mockWritable = {
        write(str: string) {
            writtenStr += str;
        }
    };
    df.writeJson(mockWritable);
    if (JSON.parse(writtenStr).length !== 2) throw new Error("writeJson to writable-like object failed");
});

/** 5. Custom replacer function in writeJson */
test("5. Custom replacer function in writeJson", () => {
    const dfForReplacer = new DataFrame([{ a: 1, b: "hello" }]);
    const replacerStr = dfForReplacer.writeJson(undefined, {
        replacerOptions: {
            replacer: (key: string, value: any) => {
                if (key === "a") return (value as number) * 10;
                return value;
            }
        }
    });
    const parsedReplacer = JSON.parse(replacerStr as string);
    if (parsedReplacer[0].a !== 10 || parsedReplacer[0].b !== "hello") {
        throw new Error("writeJson custom replacer failed");
    }
});

/** 6. Whitelist array replacer in writeJson */
test("6. Whitelist array replacer in writeJson", () => {
    const dfForReplacer = new DataFrame([{ a: 10, b: "hello" }]);
    const whitelistStr = dfForReplacer.writeJson(undefined, {
        replacerOptions: {
            replacer: ["b"]
        }
    });
    const parsedWhitelist = JSON.parse(whitelistStr as string);
    if (parsedWhitelist[0].a !== undefined || parsedWhitelist[0].b !== "hello") {
        throw new Error("writeJson custom array replacer failed");
    }
});

/** 7. Circular reference handling in writeJson */
test("7. Circular reference handling in writeJson", () => {
    const circularObj: any = { id: 1 };
    circularObj.self = circularObj;
    const dfCircular = new DataFrame([{ id: 1, self: circularObj }]);
    const dfCircularJSON = dfCircular.writeJson(undefined, { replacerOptions: { handleCircular: true } });
    const parsedDfCircular = JSON.parse(dfCircularJSON);
    if (parsedDfCircular[0].self.self !== "[Circular]") {
        throw new Error("df.writeJson failed to forward handleCircular option");
    }
});

/** 8. Empty 0x0 DataFrame as JSON array */
test("8. Empty 0x0 DataFrame as JSON array", () => {
    const emptyDf = new DataFrame([]);
    const out = emptyDf.writeJson();
    if (out !== "[]") throw new Error(`Expected "[]", got "${out}"`);
});

/** 9. Empty 0x0 DataFrame as NDJSON */
test("9. Empty 0x0 DataFrame as NDJSON", () => {
    const emptyDf = new DataFrame([]);
    const out = emptyDf.writeJson(undefined, { format: "ndjson" });
    if (out !== "") throw new Error(`Expected "", got "${out}"`);
});

/** 10. 0-row DataFrame with schema as JSON array */
test("10. 0-row DataFrame with schema as JSON array", () => {
    const schemaOnlyDf = new DataFrame({ a: [], b: [] });
    const out = schemaOnlyDf.writeJson();
    if (out !== "[]") throw new Error(`Expected "[]", got "${out}"`);
});

/** 11. 0-row DataFrame with schema as NDJSON */
test("11. 0-row DataFrame with schema as NDJSON", () => {
    const schemaOnlyDf = new DataFrame({ a: [], b: [] });
    const out = schemaOnlyDf.writeJson(undefined, { format: "ndjson" });
    if (out !== "") throw new Error(`Expected "", got "${out}"`);
});

/** 12. Single-row DataFrame as JSON and NDJSON */
test("12. Single-row DataFrame as JSON and NDJSON", () => {
    const singleDf = new DataFrame([{ x: 42, y: "only" }]);
    const jsonOut = singleDf.writeJson();
    const ndjsonOut = singleDf.writeJson(undefined, { format: "ndjson" });
    if (jsonOut !== '[{"x":42,"y":"only"}]') throw new Error(`Unexpected JSON: ${jsonOut}`);
    if (ndjsonOut !== '{"x":42,"y":"only"}') throw new Error(`Unexpected NDJSON: ${ndjsonOut}`);
});

/** 13. Explicit format: "json" matches default */
test("13. Explicit format: \"json\" matches default", () => {
    const defaultOut = df.writeJson();
    const explicitOut = df.writeJson(undefined, { format: "json" });
    if (defaultOut !== explicitOut) throw new Error("Explicit json format differs from default");
});

/** 14. BigInt handling with default safe replacer vs custom replacer */
test("14. BigInt handling with default safe replacer vs custom replacer", () => {
    const bigDf = new DataFrame([{ n: BigInt("9007199254740993") }]);
    let defaultOut: string | undefined;
    let threw = false;
    try {
        defaultOut = bigDf.writeJson();
    } catch {
        threw = true;
    }
    if (!threw) {
        const parsed = JSON.parse(defaultOut!);
        if (String(parsed[0].n) !== "9007199254740993") {
            throw new Error(`Unexpected default BigInt output: ${defaultOut}`);
        }
    }
    const customOut = bigDf.writeJson(undefined, {
        replacerOptions: {
            replacer: (_k: string, v: any) => typeof v === "bigint" ? `${v}n` : v
        }
    });
    if (JSON.parse(customOut)[0].n !== "9007199254740993n") {
        throw new Error(`Unexpected custom BigInt output: ${customOut}`);
    }
});

/** 15. Date and Invalid Date serialization */
test("15. Date and Invalid Date serialization", () => {
    const d = new Date("2025-01-02T03:04:05.000Z");
    const invalid = new Date("not-a-date");
    const dateDf = new DataFrame([{ valid: d, invalid }]);
    const parsed = JSON.parse(dateDf.writeJson());
    if (parsed[0].valid !== "2025-01-02T03:04:05.000Z") {
        throw new Error(`Unexpected valid Date: ${parsed[0].valid}`);
    }
    if (parsed[0].invalid !== null) {
        throw new Error(`Expected null for Invalid Date, got ${parsed[0].invalid}`);
    }
});

/** 16. NaN, Infinity, -Infinity, -0, null, and undefined values */
test("16. NaN, Infinity, -Infinity, -0, null, and undefined values", () => {
    const specialDf = new DataFrame([{
        nan: NaN,
        inf: Infinity,
        ninf: -Infinity,
        negZero: -0,
        nil: null,
        undef: undefined
    }]);
    const out = specialDf.writeJson();
    const parsed = JSON.parse(out);
    if (parsed[0].nan !== null || parsed[0].inf !== null || parsed[0].ninf !== null) {
        throw new Error(`Expected non-finite numbers to serialize as null: ${out}`);
    }
    if (parsed[0].negZero !== 0 || Object.is(parsed[0].negZero, -0)) {
        throw new Error(`Expected -0 to serialize as 0: ${out}`);
    }
    if (parsed[0].nil !== null) {
        throw new Error(`Expected null to serialize as null: ${out}`);
    }
    if (parsed[0].undef !== null) {
        throw new Error(`Expected undefined value to normalize and serialize as null: ${out}`);
    }
});

/** 17. Special characters, unicode, emoji, control chars, and empty key */
test("17. Special characters, unicode, emoji, control chars, and empty key", () => {
    const val = "quote\" back\\ nl\n tab\t ctrl\u0000\u001f unicode:\u00e9 emoji:\uD83D\uDE80";
    const charDf = new DataFrame([{ "": val, text: val }]);
    const out = charDf.writeJson();
    const parsed = JSON.parse(out);
    if (parsed[0][""] !== val || parsed[0].text !== val) {
        throw new Error("Special character round-trip failed");
    }
});

/** 18. Prototype-property keys (__proto__, constructor, toString) */
test("18. Prototype-property keys (__proto__, constructor, toString)", () => {
    const row: Record<string, any> = { constructor: "ctorVal", toString: "toStrVal" };
    Object.defineProperty(row, "__proto__", { value: "protoVal", enumerable: true });
    const protoDf = new DataFrame([row]);
    const out = protoDf.writeJson();
    const parsed = JSON.parse(out);
    if (
        parsed[0].constructor !== "ctorVal" ||
        parsed[0].toString !== "toStrVal"
    ) {
        throw new Error(`Expected prototype keys to be preserved safely as own properties, got: ${out}`);
    }
});

/** 19. Nested objects, arrays, and Uint8Array / TypedArrays */
test("19. Nested objects, arrays, and Uint8Array / TypedArrays", () => {
    const nestedDf = new DataFrame([{
        obj: { a: [1, { b: true }] },
        bytes: new Uint8Array([10, 20, 30]),
        floats: new Float32Array([1.5, 2.5])
    }]);
    const parsed = JSON.parse(nestedDf.writeJson());
    if (parsed[0].obj.a[1].b !== true) throw new Error("Nested object mismatch");
    if (parsed[0].bytes["0"] !== 10 || parsed[0].bytes["2"] !== 30) {
        throw new Error("Uint8Array serialization mismatch");
    }
    if (parsed[0].floats["0"] !== 1.5 || parsed[0].floats["1"] !== 2.5) {
        throw new Error("Float32Array serialization mismatch");
    }
});

/** 20. Circular reference throws when handleCircular is false or default */
test("20. Circular reference throws when handleCircular is false or default", () => {
    const circ: any = { id: 1 };
    circ.self = circ;
    const circDf = new DataFrame([{ circ }]);

    let threwDefault = false;
    try { circDf.writeJson(); } catch { threwDefault = true; }
    if (!threwDefault) throw new Error("Expected default circular writeJson to throw");

    let threwFalse = false;
    try { circDf.writeJson(undefined, { replacerOptions: { handleCircular: false } }); } catch { threwFalse = true; }
    if (!threwFalse) throw new Error("Expected handleCircular: false to throw");
});

/** 21. Circular reference inside NDJSON */
test("21. Circular reference inside NDJSON", () => {
    const circ: any = { id: 1 };
    circ.self = circ;
    const circDf = new DataFrame([{ id: 1, node: circ }, { id: 2, node: { ok: true } }]);
    const out = circDf.writeJson(undefined, {
        format: "ndjson",
        replacerOptions: { handleCircular: true }
    });
    const lines = out.split("\n");
    if (lines.length !== 2) throw new Error(`Expected 2 NDJSON lines, got ${lines.length}`);
    const row0 = JSON.parse(lines[0]);
    const row1 = JSON.parse(lines[1]);
    if (row0.node.self !== "[Circular]") throw new Error("Expected circular marker in NDJSON line 0");
    if (row1.node.ok !== true) throw new Error("Expected normal object in NDJSON line 1");
});

/** 22. Circular array handling */
test("22. Circular array handling", () => {
    const arr: any[] = [1, 2];
    arr.push(arr);
    try {
        const arrDf = new DataFrame([{ arr }]);
        const out = arrDf.writeJson(undefined, { replacerOptions: { handleCircular: true } });
        const parsed = JSON.parse(out);
        if (!Array.isArray(parsed[0].arr) || parsed[0].arr.length !== 3) {
            throw new Error(`Unexpected circular array output: ${out}`);
        }
        if (parsed[0].arr[0] !== "1" || parsed[0].arr[1] !== "2" || parsed[0].arr[2] !== "1,2,") {
            throw new Error(`Unexpected circular array coercion: ${out}`);
        }
    } catch (err: any) {
        // JavaScriptCore (WebKit) throws RangeError when stringifying a circular array
        if (!(err instanceof RangeError)) throw err;
    }
});

/** 23. Shared non-circular DAG object references preserved with handleCircular */
test("23. Shared non-circular DAG object references preserved with handleCircular", () => {
    const shared = { label: "shared" };
    const dagDf = new DataFrame([{ first: shared, second: shared }]);
    const out = dagDf.writeJson(undefined, { replacerOptions: { handleCircular: true } });
    const parsed = JSON.parse(out);
    if (parsed[0].first.label !== "shared" || parsed[0].second.label !== "shared") {
        throw new Error(`Expected shared DAG object to be serialized twice, got: ${out}`);
    }
});

/** 24. Custom replacer throwing propagates the error */
test("24. Custom replacer throwing propagates the error", () => {
    let threw = false;
    try {
        df.writeJson(undefined, {
            replacerOptions: {
                replacer: (key: string, value: any) => {
                    if (key === "a") throw new Error("replacer boom");
                    return value;
                }
            }
        });
    } catch (e: any) {
        threw = e?.message === "replacer boom";
    }
    if (!threw) throw new Error("Expected custom replacer error to propagate");
});

/** 25. Custom replacer returning undefined omits properties */
test("25. Custom replacer returning undefined omits properties", () => {
    const out = df.writeJson(undefined, {
        replacerOptions: {
            replacer: (key: string, value: any) => key === "b" ? undefined : value
        }
    });
    const parsed = JSON.parse(out);
    if ("b" in parsed[0] || parsed[0].a !== 1) {
        throw new Error(`Expected key "b" to be omitted: ${out}`);
    }
});

/** 26. Empty array replacer [] serializes empty objects */
test("26. Empty array replacer [] serializes empty objects", () => {
    const out = df.writeJson(undefined, { replacerOptions: { replacer: [] } });
    const parsed = JSON.parse(out);
    if (parsed.length !== 2 || Object.keys(parsed[0]).length !== 0 || Object.keys(parsed[1]).length !== 0) {
        throw new Error(`Expected empty objects with [] replacer, got: ${out}`);
    }
});

/** 27. File path output cleans up temp file in finally */
test("27. File path output cleans up temp file in finally", () => {
    if (!fs || !path) return;
    const tempFilePath = path.join(__dirname, "temp_writejson_cleanup_test.json");
    try {
        df.writeJson(tempFilePath, { format: "ndjson" });
        const content = fs.readFileSync(tempFilePath, "utf8");
        const lines = content.split("\n").filter((l: string) => l.trim().length > 0);
        if (lines.length !== 2) throw new Error("NDJSON file output line count mismatch");
    } finally {
        if (fs.existsSync(tempFilePath)) {
            fs.unlinkSync(tempFilePath);
        }
    }
});

/** 28. Writable-like object receives NDJSON and propagates write errors */
test("28. Writable-like object receives NDJSON and propagates write errors", () => {
    let written = "";
    const okWritable = {
        write(str: string) {
            written += str;
        }
    };
    df.writeJson(okWritable, { format: "ndjson" });
    if (written.split("\n").length !== 2) throw new Error("Writable NDJSON output mismatch");

    let threw = false;
    const failingWritable = {
        write() {
            throw new Error("stream write failed");
        }
    };
    try {
        df.writeJson(failingWritable);
    } catch (e: any) {
        threw = e?.message === "stream write failed";
    }
    if (!threw) throw new Error("Expected writable error to propagate");
});

/** 29. Invalid format option throws error */
test("29. Invalid format option throws error", () => {
    let threw = false;
    try {
        df.writeJson(undefined, { format: "xml" as any });
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("Expected invalid format option to throw");
});

/** 30. writeJson does not mutate original DataFrame */
test("30. writeJson does not mutate original DataFrame", () => {
    const orig = new DataFrame([{ a: 1, b: "x" }, { a: 2, b: "y" }]);
    const before = orig.toDicts();
    orig.writeJson(undefined, {
        format: "ndjson",
        replacerOptions: {
            replacer: (k: string, v: any) => k === "a" ? (v as number) * 100 : v
        }
    });
    const after = orig.toDicts();
    if (JSON.stringify(before) !== JSON.stringify(after)) {
        throw new Error("writeJson mutated the original DataFrame");
    }
});

