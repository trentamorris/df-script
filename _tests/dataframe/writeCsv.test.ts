declare const process: any;
import { DataFrame } from "df-script";

console.log("Running writeCsv tests...");

const df = new DataFrame([
    { name: "Alice", score: 95 },
    { name: "Bob", score: 80 }
]);

/** 1. Basic CSV string output */
{
    const csvStr = df.writeCsv();
    if (!csvStr.includes("name,score") || !csvStr.includes("Alice,95") || !csvStr.includes("Bob,80")) {
        throw new Error("Basic writeCsv output mismatch");
    }
}

/** 2. Custom separator / delimiter */
{
    const tsvStr = df.writeCsv(undefined, { separator: "\t" });
    if (!tsvStr.includes("name\tscore") || !tsvStr.includes("Alice\t95")) {
        throw new Error("TSV separator output mismatch");
    }
}

/** 3. Header toggle (includeHeader: false) */
{
    const noHeaderStr = df.writeCsv(undefined, { includeHeader: false });
    if (noHeaderStr.includes("name,score")) {
        throw new Error("includeHeader false should omit column names");
    }
}

/** 4. quoteStyle: "always" */
{
    const alwaysQuotedDf = df.writeCsv(undefined, { quoteStyle: "always" });
    if (!alwaysQuotedDf.startsWith('"name","score"') || !alwaysQuotedDf.includes('"Alice","95"')) {
        throw new Error("df.writeCsv quoteStyle 'always' failed: " + alwaysQuotedDf);
    }
}

/** 5. quoteStyle: "never" with commas in values */
{
    const commaDf = new DataFrame([{ text: "hello, world", num: 1 }]);
    const neverQuotedDf = commaDf.writeCsv(undefined, { quoteStyle: "never" });
    if (neverQuotedDf.includes('"hello, world"')) {
        throw new Error("df.writeCsv quoteStyle 'never' should not quote: " + neverQuotedDf);
    }
}

/** 6. Null and undefined value representation (nullValue: "NA") */
{
    const nullDf = new DataFrame([
        { a: 1, b: null },
        { a: undefined, b: "ok" }
    ]);
    const nullCsv = nullDf.writeCsv(undefined, { nullValue: "NA" });
    if (!nullCsv.includes("1,NA") || !nullCsv.includes("NA,ok")) {
        throw new Error("df.writeCsv nullValue failed: " + nullCsv);
    }
}

/** 7. Custom Date, BigInt, and number formatting via WriteCSVOptions */
{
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
}

/** 8. Nested JSON structs and arrays */
{
    const nestedDf = new DataFrame([
        { user: { id: 1, roles: ["admin", "editor"] }, active: true }
    ]);
    const nestedCsv = nestedDf.writeCsv();
    if (!nestedCsv.includes('"{""id"":1,""roles"":[""admin"",""editor""]}",true')) {
        throw new Error("df.writeCsv nested struct/array serialization failed: " + nestedCsv);
    }
}

/** 9. BOM output (includeBom: true) */
{
    const bomCsv = df.writeCsv(undefined, { includeBom: true });
    if (!bomCsv.startsWith("\ufeff")) {
        throw new Error("df.writeCsv includeBom failed");
    }
}

/** 10. Streaming to writable stream object */
{
    const chunks: string[] = [];
    const mockStream = {
        write: (s: string) => { chunks.push(s); }
    };
    const res = df.writeCsv(mockStream, { lineTerminator: "\n" });
    if (res !== "" || chunks.length !== 3 || chunks[0] !== "name,score") {
        throw new Error("df.writeCsv stream writing failed");
    }
}

/** 11. Empty DataFrame (0 rows, headers preserved from columns dict) */
{
    const emptyDf = new DataFrame({ x: [], y: [] });
    const emptyCsv = emptyDf.writeCsv();
    if (emptyCsv !== "x,y") {
        throw new Error("df.writeCsv 0-row header output failed: " + emptyCsv);
    }
}

/** 12. quoteStyle: "non_numeric" on DataFrame with mixed types */
{
    const mixedDf = new DataFrame([
        { id: 42, active: true, tag: "verified", ratio: 0.75 }
    ]);
    const nonNumCsv = mixedDf.writeCsv(undefined, { quoteStyle: "non_numeric" });
    if (!nonNumCsv.includes('42,"true","verified",0.75')) {
        throw new Error("df.writeCsv quoteStyle 'non_numeric' failed: " + nonNumCsv);
    }
}

/** 13. Invalid file argument throws error */
{
    let invalidFileThrew = false;
    try {
        df.writeCsv(123 as unknown as string);
    } catch {
        invalidFileThrew = true;
    }
    if (!invalidFileThrew) {
        throw new Error("df.writeCsv should throw on invalid file argument");
    }
}

/** 14. Embedded quotes, newlines, and custom quoteChar escaping */
{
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
}

/** 15. Custom lineTerminator ("\r\n") */
{
    const crlfCsv = df.writeCsv(undefined, { lineTerminator: "\r\n" });
    if (!crlfCsv.includes("name,score\r\nAlice,95\r\nBob,80")) {
        throw new Error("df.writeCsv CRLF lineTerminator failed: " + JSON.stringify(crlfCsv));
    }
}

/** 16. Special numeric values (NaN, Infinity, -Infinity, 0) and empty strings */
{
    const edgeNumDf = new DataFrame([
        { a: NaN, b: Infinity, c: -Infinity, d: 0, e: "" }
    ]);
    const edgeNumCsv = edgeNumDf.writeCsv();
    if (!edgeNumCsv.includes("a,b,c,d,e")) {
        throw new Error("df.writeCsv special numeric header failed: " + edgeNumCsv);
    }
}

/** 17. Empty DataFrame with includeHeader: false */
{
    const emptyDf = new DataFrame({ a: [], b: [] });
    const emptyNoHeader = emptyDf.writeCsv(undefined, { includeHeader: false });
    if (emptyNoHeader !== "") {
        throw new Error("df.writeCsv 0-row with includeHeader: false should return empty string, got: " + JSON.stringify(emptyNoHeader));
    }
}

/** 18. Writing to an actual file path on disk and reading it back (Node CJS-only) */
{
    let nodeReq: any = null;
    try { nodeReq = (0, eval)("require"); } catch {}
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

/** 19. Writing to a non-existent directory path throws */
{
        let nodeReq: any = null;
        try { nodeReq = (0, eval)("require"); } catch {}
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
    }
}

console.log("✓ writeCsv tests passed!");
