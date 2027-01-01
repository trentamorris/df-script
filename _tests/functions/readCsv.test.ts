import { test } from "../testHelper";
import { $df } from "df-script";
import { Int64, Utf8, Float64, Boolean as BoolType, Int32 } from "df-script";


const csvContent = `id,name,age,active,score
1,"Alice",30,true,95.5
2,"Bob",25,false,88.0
3,"Charlie",,1,NaN`;

test("Basic parsing and schema inference", () => {
    const df1 = $df.readCsv(csvContent);
    const schema1 = df1.schema;

    if (schema1.id !== Int64) throw new Error("ID inference failed");
    if (schema1.name !== Utf8) throw new Error("Name inference failed");
    if (schema1.age !== Int64) throw new Error(`Age inference failed: expected Int64, got ${schema1.age?.name}`);
    if (schema1.active !== BoolType) throw new Error("Active inference failed");
    if (schema1.score !== Float64) throw new Error("Score inference failed");

    const rows1 = df1.toDicts();
    if (rows1[0].name !== "Alice") throw new Error("Row 0 name failed");
    if (rows1[2].age !== null) throw new Error("Row 2 age null failed");
    if (rows1[2].active !== true) throw new Error("Row 2 active '1'->true failed");
    if (rows1[2].score !== null) throw new Error("Row 2 score NaN->null failed");
});

test("Explicit schema coercion", () => {
    const df2 = $df.readCsv(csvContent, {
        schema: {
            id: Int32,
            name: Utf8,
            age: Int32,
            active: Int32,
            score: Utf8
        }
    });
    const schema2 = df2.schema;
    if (schema2.id !== Int32) throw new Error("Explicit schema id failed");

    const rows2 = df2.toDicts();
    if (rows2[2].active !== 1) throw new Error("Row 2 active explicit Int32 failed");
    if (rows2[0].score !== "95.5") throw new Error("Row 0 score explicit Utf8 failed");
});

test("No headers (hasHeader: false)", () => {
    const csvNoHeader = `1,"Alice",30\n2,"Bob",25`;
    const df3 = $df.readCsv(csvNoHeader, { hasHeader: false });

    if (df3.columns[0] !== "column_0" || df3.columns[2] !== "column_2") {
        throw new Error("No-header default names failed");
    }

    const rows3 = df3.toDicts();
    if (rows3[0]["column_1"] !== "Alice") throw new Error("No-header row 0 failed");
});

test("Empty string input", () => {
    const dfEmpty = $df.readCsv("");
    if (dfEmpty.height !== 0 || dfEmpty.width !== 0) {
        throw new Error("Empty string input failed");
    }
});

test("Header only (0 data rows)", () => {
    const dfHeaderOnly = $df.readCsv("colA,colB,colC");
    if (dfHeaderOnly.height !== 0 || dfHeaderOnly.width !== 3) {
        throw new Error(`Header-only failed: height=${dfHeaderOnly.height}, width=${dfHeaderOnly.width}`);
    }
    if (dfHeaderOnly.columns.join(",") !== "colA,colB,colC") {
        throw new Error("Header-only column names mismatch");
    }
});

test("inferSchema: false keeps all values as string", () => {
    const dfNoInfer = $df.readCsv("a,b\n1,true\n2,false", { inferSchema: false });
    const noInferRows = dfNoInfer.toDicts();
    if (noInferRows[0].a !== "1" || noInferRows[0].b !== "true") {
        throw new Error("inferSchema: false failed to preserve raw strings");
    }
});

test("Custom separator (delimiter)", () => {
    const tsvContent = "name\tage\tcity\nAlice\t30\tNYC\nBob\t25\tLA";
    const dfTsv = $df.readCsv(tsvContent, { separator: "\t" });
    if (dfTsv.height !== 2 || dfTsv.width !== 3) {
        throw new Error("Custom tab delimiter failed");
    }
    if (dfTsv.toDicts()[1].city !== "LA") {
        throw new Error("Custom tab delimiter value mismatch");
    }
});

test("Ragged / uneven rows", () => {
    const raggedCsv = "a,b,c\n1,2,3\n4\n5,6";
    const dfRagged = $df.readCsv(raggedCsv);
    if (dfRagged.height !== 3) {
        throw new Error(`Ragged CSV height failed: expected 3, got ${dfRagged.height}`);
    }
    const raggedRows = dfRagged.toDicts();
    if (raggedRows[1].b !== null || raggedRows[1].c !== null) {
        throw new Error("Ragged CSV missing values were not padded or inferred as null properly");
    }
});

test("Multiline text inside quotes", () => {
    const multilineCsv = 'id,note\n1,"Hello\nWorld"';
    const dfMulti = $df.readCsv(multilineCsv);
    if (dfMulti.height !== 1) {
        throw new Error(`Multiline quoted CSV height failed: expected 1, got ${dfMulti.height}`);
    }
    const multiRows = dfMulti.toDicts();
    if (multiRows[0].note !== "Hello\nWorld") {
        throw new Error("Multiline quoted text failed");
    }
});

test("Escaped double quotes inside quoted field", () => {
    const escapedCsv = 'id,note\n2,"She said ""Hello"""';
    const dfEscaped = $df.readCsv(escapedCsv);
    if (dfEscaped.height !== 1) {
        throw new Error(`Escaped quoted CSV height failed: expected 1, got ${dfEscaped.height}`);
    }
    const escapedRows = dfEscaped.toDicts();
    if (escapedRows[0].note !== 'She said "Hello"') {
        throw new Error('Escaped double quotes failed: got ' + escapedRows[0].note);
    }
});

test("Single column and trailing newline", () => {
    const singleColCsv = "val\n10\n20\n30\n";
    const dfSingle = $df.readCsv(singleColCsv);
    if (dfSingle.height !== 3 || dfSingle.width !== 1) {
        throw new Error(`Single column with trailing newline failed: height=${dfSingle.height}, width=${dfSingle.width}`);
    }
});

test("CRLF (\\r\\n) line endings", () => {
    const dfCrlf = $df.readCsv("a,b\r\n1,x\r\n2,y\r\n");
    if (dfCrlf.height !== 2 || dfCrlf.toDicts()[1].b !== "y") {
        throw new Error("11: CRLF line endings failed");
    }
});

test("Unicode and emoji values", () => {
    const dfUnicode = $df.readCsv("city,emoji\n東京,🚀\nMünchen,✨");
    if (dfUnicode.height !== 2 || dfUnicode.toDicts()[0].city !== "東京" || dfUnicode.toDicts()[1].emoji !== "✨") {
        throw new Error("12: Unicode/emoji values failed");
    }
});

test("Tab-separated (TSV)", () => {
    const dfTsv2 = $df.readCsv("a\tb\n1\tx\n2\ty", { separator: "\t" });
    if (dfTsv2.height !== 2 || dfTsv2.toDicts()[0].b !== "x") {
        throw new Error("13: TSV failed");
    }
});

test("Quoted fields containing commas", () => {
    const dfQuotedComma = $df.readCsv('name,note\n"Doe, Jane","a, b, c"');
    if (dfQuotedComma.toDicts()[0].name !== "Doe, Jane" || dfQuotedComma.toDicts()[0].note !== "a, b, c") {
        throw new Error("14: Quoted commas failed");
    }
});

test("Boolean column inference", () => {
    const dfBool = $df.readCsv("flag\ntrue\nfalse\ntrue");
    if (dfBool.toDicts()[0].flag !== true || dfBool.toDicts()[1].flag !== false) {
        throw new Error("15: Boolean inference failed");
    }
});

test("Mixed int and float column inference", () => {
    const dfFloat = $df.readCsv("n\n1\n2.5\n3");
    if (dfFloat.toDicts()[0].n !== 1 || dfFloat.toDicts()[1].n !== 2.5) {
        throw new Error("16: Mixed int/float inference failed");
    }
});

test("Empty cells in numeric column", () => {
    const dfEmptyCells = $df.readCsv("a,b\n1,\n,2");
    if (dfEmptyCells.height !== 2) {
        throw new Error("17: Empty cells height mismatch");
    }
});

test("Whitespace-only input", () => {
    const dfWs = $df.readCsv("   \n  ");
    if (dfWs.width === 0 && dfWs.height !== 0) {
        throw new Error("18: Whitespace-only CSV failed");
    }
});
