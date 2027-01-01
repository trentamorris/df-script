import { test } from "../testHelper";
declare const process: any;
declare const require: any;
declare const __dirname: string;
import { DataFrame } from "df-script";
const fs = (typeof process !== "undefined" && typeof require === "function") ? (function () { try { return require("fs"); } catch { return null; } })() : null;
const path = (typeof process !== "undefined" && typeof require === "function") ? (function () { try { return require("path"); } catch { return null; } })() : null;


const df = new DataFrame([
    { a: 1, b: "hello" },
    { a: 2, b: "world" }
]);

test("Standard JSON array output", () => {
    const jsonStr = df.writeJson();
    const parsed = JSON.parse(jsonStr);
    if (!Array.isArray(parsed) || parsed.length !== 2) throw new Error("JSON array output invalid");
    if (parsed[0].a !== 1 || parsed[1].b !== "world") throw new Error("JSON array values mismatch");
});

test("NDJSON output", () => {
    const ndjsonStr = df.writeJson(undefined, { format: "ndjson" });
    const lines = ndjsonStr.split("\n").filter(l => l.trim().length > 0);
    if (lines.length !== 2) throw new Error("NDJSON lines count mismatch");
    const parsedLine0 = JSON.parse(lines[0]);
    if (parsedLine0.a !== 1 || parsedLine0.b !== "hello") throw new Error("NDJSON line 0 mismatch");
});

test("Writing JSON to a file path", () => {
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

test("Writing JSON to a writable-like object (with .write method)", () => {
    let writtenStr = "";
    const mockWritable = {
        write(str: string) {
            writtenStr += str;
        }
    };
    df.writeJson(mockWritable);
    if (JSON.parse(writtenStr).length !== 2) throw new Error("writeJson to writable-like object failed");
});

test("Custom replacer function in writeJson", () => {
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

test("Whitelist array replacer in writeJson", () => {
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

test("Circular reference handling in writeJson", () => {
    const circularObj: any = { id: 1 };
    circularObj.self = circularObj;
    const dfCircular = new DataFrame([{ id: 1, self: circularObj }]);
    const dfCircularJSON = dfCircular.writeJson(undefined, { replacerOptions: { handleCircular: true } });
    const parsedDfCircular = JSON.parse(dfCircularJSON);
    if (parsedDfCircular[0].self.self !== "[Circular]") {
        throw new Error("df.writeJson failed to forward handleCircular option");
    }
});

test("Empty 0x0 DataFrame as JSON array", () => {
    const emptyDf = new DataFrame([]);
    const out = emptyDf.writeJson();
    if (out !== "[]") throw new Error(`Expected "[]", got "${out}"`);
});

test("Empty 0x0 DataFrame as NDJSON", () => {
    const emptyDf = new DataFrame([]);
    const out = emptyDf.writeJson(undefined, { format: "ndjson" });
    if (out !== "") throw new Error(`Expected "", got "${out}"`);
});

test("0-row DataFrame with schema as JSON array", () => {
    const schemaOnlyDf = new DataFrame({ a: [], b: [] });
    const out = schemaOnlyDf.writeJson();
    if (out !== "[]") throw new Error(`Expected "[]", got "${out}"`);
});

test("0-row DataFrame with schema as NDJSON", () => {
    const schemaOnlyDf = new DataFrame({ a: [], b: [] });
    const out = schemaOnlyDf.writeJson(undefined, { format: "ndjson" });
    if (out !== "") throw new Error(`Expected "", got "${out}"`);
});

test("Single-row DataFrame as JSON and NDJSON", () => {
    const singleDf = new DataFrame([{ x: 42, y: "only" }]);
    const jsonOut = singleDf.writeJson();
    const ndjsonOut = singleDf.writeJson(undefined, { format: "ndjson" });
    if (jsonOut !== '[{"x":42,"y":"only"}]') throw new Error(`Unexpected JSON: ${jsonOut}`);
    if (ndjsonOut !== '{"x":42,"y":"only"}') throw new Error(`Unexpected NDJSON: ${ndjsonOut}`);
});

test("Explicit format: \"json\" matches default", () => {
    const defaultOut = df.writeJson();
    const explicitOut = df.writeJson(undefined, { format: "json" });
    if (defaultOut !== explicitOut) throw new Error("Explicit json format differs from default");
});

test("BigInt handling with default safe replacer vs custom replacer", () => {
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

test("Date and Invalid Date serialization", () => {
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

test("NaN, Infinity, -Infinity, -0, null, and undefined values", () => {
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

test("Special characters, unicode, emoji, control chars, and empty key", () => {
    const val = "quote\" back\\ nl\n tab\t ctrl\u0000\u001f unicode:\u00e9 emoji:\uD83D\uDE80";
    const charDf = new DataFrame([{ "": val, text: val }]);
    const out = charDf.writeJson();
    const parsed = JSON.parse(out);
    if (parsed[0][""] !== val || parsed[0].text !== val) {
        throw new Error("Special character round-trip failed");
    }
});

test("Prototype-property keys (__proto__, constructor, toString)", () => {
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

test("Nested objects, arrays, and Uint8Array / TypedArrays", () => {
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

test("Circular reference throws when handleCircular is false or default", () => {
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

test("Circular reference inside NDJSON", () => {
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

test("Circular array handling", () => {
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

test("Shared non-circular DAG object references preserved with handleCircular", () => {
    const shared = { label: "shared" };
    const dagDf = new DataFrame([{ first: shared, second: shared }]);
    const out = dagDf.writeJson(undefined, { replacerOptions: { handleCircular: true } });
    const parsed = JSON.parse(out);
    if (parsed[0].first.label !== "shared" || parsed[0].second.label !== "shared") {
        throw new Error(`Expected shared DAG object to be serialized twice, got: ${out}`);
    }
});

test("Custom replacer throwing propagates the error", () => {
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

test("Custom replacer returning undefined omits properties", () => {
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

test("Empty array replacer [] serializes empty objects", () => {
    const out = df.writeJson(undefined, { replacerOptions: { replacer: [] } });
    const parsed = JSON.parse(out);
    if (parsed.length !== 2 || Object.keys(parsed[0]).length !== 0 || Object.keys(parsed[1]).length !== 0) {
        throw new Error(`Expected empty objects with [] replacer, got: ${out}`);
    }
});

test("File path output cleans up temp file in finally", () => {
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

test("Writable-like object receives NDJSON and propagates write errors", () => {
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

test("Invalid format option throws error", () => {
    let threw = false;
    try {
        df.writeJson(undefined, { format: "xml" as any });
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("Expected invalid format option to throw");
});

test("writeJson does not mutate original DataFrame", () => {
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

