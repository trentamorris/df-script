import { test } from "../testHelper";
declare const process: any;
import { DataFrame } from "df-script";


const df = new DataFrame([
    { name: "Alice", score: 95 },
    { name: "Bob", score: 80 }
]);

test("Basic CSV string output", () => {
    const csvStr = df.writeCsv();
    if (!csvStr.includes("name,score") || !csvStr.includes("Alice,95") || !csvStr.includes("Bob,80")) {
        throw new Error("Basic writeCsv output mismatch");
    }
});

test("Custom separator / delimiter", () => {
    const tsvStr = df.writeCsv(undefined, { separator: "\t" });
    if (!tsvStr.includes("name\tscore") || !tsvStr.includes("Alice\t95")) {
        throw new Error("TSV separator output mismatch");
    }
});

test("Header toggle (includeHeader: false)", () => {
    const noHeaderStr = df.writeCsv(undefined, { includeHeader: false });
    if (noHeaderStr.includes("name,score")) {
        throw new Error("includeHeader false should omit column names");
    }
});

test("quoteStyle: \"always\"", () => {
    const alwaysQuotedDf = df.writeCsv(undefined, { quoteStyle: "always" });
    if (!alwaysQuotedDf.startsWith('"name","score"') || !alwaysQuotedDf.includes('"Alice","95"')) {
        throw new Error("df.writeCsv quoteStyle 'always' failed: " + alwaysQuotedDf);
    }
});

test("quoteStyle: \"never\" with commas in values", () => {
    const commaDf = new DataFrame([{ text: "hello, world", num: 1 }]);
    const neverQuotedDf = commaDf.writeCsv(undefined, { quoteStyle: "never" });
    if (neverQuotedDf.includes('"hello, world"')) {
        throw new Error("df.writeCsv quoteStyle 'never' should not quote: " + neverQuotedDf);
    }
});

test("Null and undefined value representation (nullValue: \"NA\")", () => {
    const nullDf = new DataFrame([
        { a: 1, b: null },
        { a: undefined, b: "ok" }
    ]);
    const nullCsv = nullDf.writeCsv(undefined, { nullValue: "NA" });
    if (!nullCsv.includes("1,NA") || !nullCsv.includes("NA,ok")) {
        throw new Error("df.writeCsv nullValue failed: " + nullCsv);
    }
});

test("Custom Date, BigInt, and number formatting via WriteCSVOptions", () => {
    const complexDf = new DataFrame([
        { date: new Date("2026-06-15T12:00:00Z"), big: 1000000n, floatVal: 123.456 }
    ]);
    const formattedCsv = complexDf.writeCsv(undefined, {
        datetimeFormat: "%Y/%m/%d",
        numericFormatOptions: { locale: "de-DE", useGrouping: true }
    });
    if (!formattedCsv.includes("2026/06/15") || !formattedCsv.includes("1.000.000") || !formattedCsv.includes('"123,456"')) {
        throw new Error("df.writeCsv custom formatting options failed: " + formattedCsv);
    }
});

test("Nested JSON structs and arrays", () => {
    const nestedDf = new DataFrame([
        { user: { id: 1, roles: ["admin", "editor"] }, active: true }
    ]);
    const nestedCsv = nestedDf.writeCsv();
    if (!nestedCsv.includes('"{""id"":1,""roles"":[""admin"",""editor""]}",true')) {
        throw new Error("df.writeCsv nested struct/array serialization failed: " + nestedCsv);
    }
});

test("BOM output (includeBom: true)", () => {
    const bomCsv = df.writeCsv(undefined, { includeBom: true });
    if (!bomCsv.startsWith("\ufeff")) {
        throw new Error("df.writeCsv includeBom failed");
    }
});

test("Streaming to writable stream object", () => {
    const chunks: string[] = [];
    const mockStream = {
        write: (s: string) => { chunks.push(s); }
    };
    const res = df.writeCsv(mockStream, { lineTerminator: "\n" });
    if (res !== "" || chunks.length !== 3 || chunks[0] !== "name,score") {
        throw new Error("df.writeCsv stream writing failed");
    }
});

test("Empty DataFrame (0 rows, headers preserved from columns dict)", () => {
    const emptyDf = new DataFrame({ x: [], y: [] });
    const emptyCsv = emptyDf.writeCsv();
    if (emptyCsv !== "x,y") {
        throw new Error("df.writeCsv 0-row header output failed: " + emptyCsv);
    }
});

test("quoteStyle: \"non_numeric\" on DataFrame with mixed types", () => {
    const mixedDf = new DataFrame([
        { id: 42, active: true, tag: "verified", ratio: 0.75 }
    ]);
    const nonNumCsv = mixedDf.writeCsv(undefined, { quoteStyle: "non_numeric" });
    if (!nonNumCsv.includes('42,"true","verified",0.75')) {
        throw new Error("df.writeCsv quoteStyle 'non_numeric' failed: " + nonNumCsv);
    }
});

test("Invalid file argument throws error", () => {
    let invalidFileThrew = false;
    try {
        df.writeCsv(123 as unknown as string);
    } catch {
        invalidFileThrew = true;
    }
    if (!invalidFileThrew) {
        throw new Error("df.writeCsv should throw on invalid file argument");
    }
});

test("Embedded quotes, newlines, and custom quoteChar escaping", () => {
    const escapeDf = new DataFrame([
        { note: 'He said "hi"\nnext line', tag: "a,b" }
    ]);
    const escapedCsv = escapeDf.writeCsv();
    if (!escapedCsv.includes('"He said ""hi""\nnext line"') || !escapedCsv.includes('"a,b"')) {
        throw new Error("df.writeCsv embedded quotes/newlines escaping failed: " + escapedCsv);
    }
    const singleQuoteCsv = escapeDf.writeCsv(undefined, { quoteChar: "'" });
    if (!singleQuoteCsv.includes("'a,b'")) {
        throw new Error("df.writeCsv custom quoteChar failed: " + singleQuoteCsv);
    }
});

test("Custom lineTerminator (\"\\r\\n\")", () => {
    const crlfCsv = df.writeCsv(undefined, { lineTerminator: "\r\n" });
    if (!crlfCsv.includes("name,score\r\nAlice,95\r\nBob,80")) {
        throw new Error("df.writeCsv CRLF lineTerminator failed: " + JSON.stringify(crlfCsv));
    }
});

test("Special numeric values (NaN, Infinity, -Infinity, 0) and empty strings", () => {
    const edgeNumDf = new DataFrame([
        { a: NaN, b: Infinity, c: -Infinity, d: 0, e: "" }
    ]);
    const edgeNumCsv = edgeNumDf.writeCsv();
    if (!edgeNumCsv.includes("a,b,c,d,e")) {
        throw new Error("df.writeCsv special numeric header failed: " + edgeNumCsv);
    }
});

test("Empty DataFrame with includeHeader: false", () => {
    const emptyDf = new DataFrame({ a: [], b: [] });
    const emptyNoHeader = emptyDf.writeCsv(undefined, { includeHeader: false });
    if (emptyNoHeader !== "") {
        throw new Error("df.writeCsv 0-row with includeHeader: false should return empty string, got: " + JSON.stringify(emptyNoHeader));
    }
});

test("Writing to an actual file path on disk and reading it back (Node CJS-only)", () => {
    let nodeReq: any = null;
    try { nodeReq = (0, eval)("require"); } catch { }
    if (typeof process !== "undefined" && process.versions?.node && typeof nodeReq === "function") {
        const fs = nodeReq("fs");
        const os = nodeReq("os");
        const path = nodeReq("path");
        const tmpFile = path.join(os.tmpdir(), `df_script_writeCsv_${Date.now()}.csv`);
        try {
            const fileRet = df.writeCsv(tmpFile, { lineTerminator: "\n" });
            if (fileRet !== "") {
                throw new Error("df.writeCsv to file path should return empty string");
            }
            const written = fs.readFileSync(tmpFile, "utf8");
            if (!written.includes("name,score\nAlice,95\nBob,80")) {
                throw new Error("df.writeCsv file contents mismatch: " + written);
            }
        } finally {
            if (fs.existsSync(tmpFile)) {
                fs.unlinkSync(tmpFile);
            }
        }
    }
});

test("Writing to a non-existent directory path throws", () => {
    let nodeReq: any = null;
    try { nodeReq = (0, eval)("require"); } catch { }
    const os = typeof nodeReq === "function" ? nodeReq("os") : null;
    const path = typeof nodeReq === "function" ? nodeReq("path") : null;
    if (os && path) {
        let badPathThrew = false;
        try {
            df.writeCsv(path.join(os.tmpdir(), "non_existent_dir_12345", "out.csv"));
        } catch {
            badPathThrew = true;
        }
        if (!badPathThrew) {
            throw new Error("df.writeCsv should throw when target directory does not exist");
        }
    }
});

test("0x0 DataFrame (new DataFrame([]))", () => {
    const zeroDf = new DataFrame([]);
    const csvWithHeader = zeroDf.writeCsv();
    if (csvWithHeader !== "") {
        throw new Error("df.writeCsv 0x0 with header should be empty string, got: " + JSON.stringify(csvWithHeader));
    }
    const csvNoHeader = zeroDf.writeCsv(undefined, { includeHeader: false });
    if (csvNoHeader !== "") {
        throw new Error("df.writeCsv 0x0 without header should be empty string, got: " + JSON.stringify(csvNoHeader));
    }
});

test("Single-row DataFrame", () => {
    const singleDf = new DataFrame([{ id: 1, label: "only" }]);
    const csv = singleDf.writeCsv();
    if (csv !== "id,label\n1,only") {
        throw new Error("df.writeCsv single-row mismatch: " + JSON.stringify(csv));
    }
});

test("quoteStyle \"necessary\" with empty strings, leading/trailing spaces, \\r, \\n, separator, quoteChar", () => {
    const qDf = new DataFrame([
        { empty: "", lead: " hi", trail: "hi ", cr: "a\rb", lf: "a\nb", sep: "a,b", qt: 'a"b' }
    ]);
    const csv = qDf.writeCsv(undefined, { quoteStyle: "necessary" });
    const expected = 'empty,lead,trail,cr,lf,sep,qt\n, hi,hi ,"a\rb","a\nb","a,b","a""b"';
    if (csv !== expected) {
        throw new Error("df.writeCsv quoteStyle 'necessary' mismatch:\nGot:      " + JSON.stringify(csv) + "\nExpected: " + JSON.stringify(expected));
    }
});

test("quoteStyle \"always\" with empty strings, spaces, \\r, \\n, separator, quoteChar", () => {
    const qDf = new DataFrame([
        { empty: "", lead: " hi", trail: "hi ", cr: "a\rb", lf: "a\nb", sep: "a,b", qt: 'a"b' }
    ]);
    const csv = qDf.writeCsv(undefined, { quoteStyle: "always" });
    const expected = '"empty","lead","trail","cr","lf","sep","qt"\n""," hi","hi ","a\rb","a\nb","a,b","a""b"';
    if (csv !== expected) {
        throw new Error("df.writeCsv quoteStyle 'always' mismatch:\nGot:      " + JSON.stringify(csv) + "\nExpected: " + JSON.stringify(expected));
    }
});

test("quoteStyle \"never\" with empty strings, spaces, \\r, \\n, separator, quoteChar", () => {
    const qDf = new DataFrame([
        { empty: "", lead: " hi", trail: "hi ", cr: "a\rb", lf: "a\nb", sep: "a,b", qt: 'a"b' }
    ]);
    const csv = qDf.writeCsv(undefined, { quoteStyle: "never" });
    const expected = 'empty,lead,trail,cr,lf,sep,qt\n, hi,hi ,a\rb,a\nb,a,b,a"b';
    if (csv !== expected) {
        throw new Error("df.writeCsv quoteStyle 'never' mismatch:\nGot:      " + JSON.stringify(csv) + "\nExpected: " + JSON.stringify(expected));
    }
});

test("quoteStyle \"non_numeric\" with nulls, numbers, empty strings, spaces, \\r, \\n, separator, quoteChar", () => {
    const qDf = new DataFrame([
        { num: 42, nil: null, undef: undefined, empty: "", lead: " hi", cr: "a\rb", lf: "a\nb", sep: "a,b", qt: 'a"b' }
    ]);
    const csv = qDf.writeCsv(undefined, { quoteStyle: "non_numeric", nullValue: "NULL" });
    const expected = '"num","nil","undef","empty","lead","cr","lf","sep","qt"\n42,NULL,NULL,""," hi","a\rb","a\nb","a,b","a""b"';
    if (csv !== expected) {
        throw new Error("df.writeCsv quoteStyle 'non_numeric' mismatch:\nGot:      " + JSON.stringify(csv) + "\nExpected: " + JSON.stringify(expected));
    }
});

test("Custom quoteChar inside value is escaped by doubling", () => {
    const qtDf = new DataFrame([{ msg: "it's a 'test', ok" }]);
    const csv = qtDf.writeCsv(undefined, { quoteChar: "'" });
    const expected = "msg\n'it''s a ''test'', ok'";
    if (csv !== expected) {
        throw new Error("df.writeCsv custom quoteChar doubling failed:\nGot:      " + JSON.stringify(csv) + "\nExpected: " + JSON.stringify(expected));
    }
});

test("BigInt edge cases (0n, negative, large)", () => {
    const bigDf = new DataFrame([
        { zero: 0n, neg: -9007199254740993n, large: 9007199254740995n }
    ]);
    const csv = bigDf.writeCsv();
    if (csv !== "zero,neg,large\n0,-9007199254740993,9007199254740995") {
        throw new Error("df.writeCsv BigInt edge cases mismatch: " + JSON.stringify(csv));
    }
});

test("Date edge cases (Invalid Date, pre-1970, datetimeFormat tokens)", () => {
    const dateDf = new DataFrame([
        { invalid: new Date("invalid"), pre: new Date("1960-03-04T05:06:07Z") }
    ]);
    const isoCsv = dateDf.writeCsv(undefined, { nullValue: "BAD_DATE" });
    if (isoCsv !== "invalid,pre\nBAD_DATE,1960-03-04T05:06:07.000Z") {
        throw new Error("df.writeCsv Date ISO/invalid mismatch: " + JSON.stringify(isoCsv));
    }
    const fmtCsv = dateDf.writeCsv(undefined, { datetimeFormat: "%Y-%m-%d %H:%M:%S", nullValue: "" });
    if (fmtCsv !== "invalid,pre\n,1960-03-04 05:06:07") {
        throw new Error("df.writeCsv Date datetimeFormat mismatch: " + JSON.stringify(fmtCsv));
    }
});

test("Special numeric values (NaN, Infinity, -Infinity, -0, null, undefined) assert serialized values", () => {
    const edgeDf = new DataFrame([
        { a: NaN, b: Infinity, c: -Infinity, d: -0, e: null, f: undefined }
    ]);
    const csv = edgeDf.writeCsv();
    const lines = csv.split("\n");
    if (lines[0] !== "a,b,c,d,e,f" || lines[1] !== "NaN,Infinity,-Infinity,-0,,") {
        throw new Error("df.writeCsv special numeric values mismatch: " + JSON.stringify(csv));
    }
});

test("includeBom: true with includeHeader: false and with 0x0 empty DataFrame", () => {
    const noHeaderBom = df.writeCsv(undefined, { includeBom: true, includeHeader: false });
    if (!noHeaderBom.startsWith("\ufeffAlice,95")) {
        throw new Error("df.writeCsv includeBom with includeHeader: false mismatch: " + JSON.stringify(noHeaderBom));
    }
    const emptyHeaderBom = new DataFrame({ a: [], b: [] }).writeCsv(undefined, { includeBom: true });
    if (emptyHeaderBom !== "\ufeffa,b") {
        throw new Error("df.writeCsv includeBom with 0-row header mismatch: " + JSON.stringify(emptyHeaderBom));
    }
    const zeroBom = new DataFrame([]).writeCsv(undefined, { includeBom: true });
    if (zeroBom !== "\ufeff") {
        throw new Error("df.writeCsv includeBom with 0x0 DataFrame mismatch: " + JSON.stringify(zeroBom));
    }
});

test("Custom nullValue: \"\" vs \"NULL\"", () => {
    const nDf = new DataFrame([{ a: null, b: undefined, c: "x" }]);
    if (nDf.writeCsv(undefined, { nullValue: "" }) !== "a,b,c\n,,x") {
        throw new Error("df.writeCsv nullValue '' mismatch");
    }
    if (nDf.writeCsv(undefined, { nullValue: "NULL" }) !== "a,b,c\nNULL,NULL,x") {
        throw new Error("df.writeCsv nullValue 'NULL' mismatch");
    }
});

test("Special, unicode, emoji, and empty-string column headers", () => {
    const uniDf = new DataFrame([{ "": 1, "café": 2, "🚀": 3, "日本語": 4 }]);
    const csv = uniDf.writeCsv();
    if (csv !== ",café,🚀,日本語\n1,2,3,4") {
        throw new Error("df.writeCsv unicode/emoji/empty header mismatch: " + JSON.stringify(csv));
    }
});

test("Headers containing separator, quoteChar, or newline", () => {
    const hdrDf = new DataFrame([{ "a,b": 1, 'c"d': 2, "e\nf": 3 }]);
    const csv = hdrDf.writeCsv();
    const expected = '"a,b","c""d","e\nf"\n1,2,3';
    if (csv !== expected) {
        throw new Error("df.writeCsv special header escaping mismatch: " + JSON.stringify(csv));
    }
});

test("Prototype-property column names (__proto__, constructor, toString)", () => {
    const protoDf = new DataFrame({
        constructor: ["c1"],
        toString: ["t1"]
    });
    const csv = protoDf.writeCsv();
    if (csv !== "constructor,toString\nc1,t1") {
        throw new Error("df.writeCsv prototype-property column names mismatch: " + JSON.stringify(csv));
    }
});

test("Nested objects/arrays with circular references throw TypeError", () => {
    const circ: any = { name: "root" };
    circ.self = circ;
    const circDf = new DataFrame([{ obj: circ }]);
    let threwCircular = false;
    try {
        circDf.writeCsv();
    } catch (e: any) {
        threwCircular = e instanceof TypeError;
    }
    if (!threwCircular) {
        throw new Error("df.writeCsv should throw TypeError on circular references");
    }
});

test("TypedArrays (Int32Array, Float64Array, Uint8Array)", () => {
    const taDf = new DataFrame({
        i32: new Int32Array([1, -2, 3]),
        f64: new Float64Array([1.5, 2.5, 3.5]),
        u8: new Uint8Array([0, 128, 255])
    });
    const csv = taDf.writeCsv();
    const expected = "i32,f64,u8\n1,1.5,0\n-2,2.5,128\n3,3.5,255";
    if (csv !== expected) {
        throw new Error("df.writeCsv TypedArray mismatch: " + JSON.stringify(csv));
    }
});

test("Writable stream with includeBom: true and error propagation", () => {
    const chunks: string[] = [];
    const okStream = { write: (s: string) => { chunks.push(s); } };
    const ret = df.writeCsv(okStream, { includeBom: true, lineTerminator: "\n" });
    if (ret !== "" || chunks[0] !== "\ufeffname,score" || chunks[1] !== "\nAlice,95" || chunks[2] !== "\nBob,80") {
        throw new Error("df.writeCsv stream with includeBom mismatch: " + JSON.stringify(chunks));
    }

    const errStream = { write: (_s: string) => { throw new Error("disk full"); } };
    let caught = false;
    try {
        df.writeCsv(errStream);
    } catch (e: any) {
        caught = e?.message === "disk full";
    }
    if (!caught) {
        throw new Error("df.writeCsv should propagate stream write errors");
    }
});

test("Non-validation behavior of unknown quoteStyle and empty/multi-char separator", () => {
    const unknownStyleCsv = df.writeCsv(undefined, { quoteStyle: "unknown" as any });
    if (unknownStyleCsv !== "name,score\nAlice,95\nBob,80") {
        throw new Error("df.writeCsv unknown quoteStyle unexpected: " + JSON.stringify(unknownStyleCsv));
    }
    const multiSepCsv = df.writeCsv(undefined, { separator: "::" });
    if (multiSepCsv !== "name::score\nAlice::95\nBob::80") {
        throw new Error("df.writeCsv multi-char separator unexpected: " + JSON.stringify(multiSepCsv));
    }
    const emptySepCsv = df.writeCsv(undefined, { separator: "" });
    if (emptySepCsv !== '"name""score"\n"Alice""95"\n"Bob""80"') {
        throw new Error("df.writeCsv empty separator unexpected: " + JSON.stringify(emptySepCsv));
    }
});

test("Non-mutation of original DataFrame", () => {
    const orig = new DataFrame([
        { name: "Alice", val: 10 },
        { name: "Bob", val: null }
    ]);
    const before = JSON.stringify(orig.toDict());
    orig.writeCsv(undefined, { quoteStyle: "always", nullValue: "NA", separator: ";" });
    const after = JSON.stringify(orig.toDict());
    if (before !== after) {
        throw new Error("df.writeCsv mutated the original DataFrame");
    }
});

test("Returning CSV string works identically in every runtime (Node, Bun, Deno, browser)", () => {
    const csv = df.writeCsv();
    if (csv !== "name,score\nAlice,95\nBob,80") {
        throw new Error("df.writeCsv string return unexpected: " + JSON.stringify(csv));
    }
});

test("Writing with df.writeCsv(stream) works identically in all runtimes (no fs required)", () => {
    const chunks: string[] = [];
    const stream = {
        write(chunk: string) {
            chunks.push(chunk);
        }
    };
    df.writeCsv(stream);
        if (chunks.join("") !== "name,score\nAlice,95\nBob,80") {
            throw new Error("df.writeCsv(stream) cross-runtime output unexpected: " + JSON.stringify(chunks.join("")));
        }
    });

