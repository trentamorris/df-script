import { $df, DataTypeRegistry } from "df-script";
import type { DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";

interface CsvRow {
    a: number;
    b: string;
}

testType("Default generic returns DataFrame<RowRecord> (no any)", () => {
    const c1 = $df.readCsv("a,b\n1,x");
    type _Test = Expect<Equal<typeof c1, DataFrame<RowRecord>>>;
});

testType("Explicit generic T returns DataFrame<CsvRow>", () => {
    const c2 = $df.readCsv<CsvRow>("a,b\n1,x");
    type _Test = Expect<Equal<typeof c2, DataFrame<CsvRow>>>;
});

testType("With options object", () => {
    const c3 = $df.readCsv<CsvRow>("a;b\n1;x", {
        separator: ";",
        hasHeader: true,
        inferSchema: true,
        schema: { a: DataTypeRegistry.Int32 }
    });
    type _Test = Expect<Equal<typeof c3, DataFrame<CsvRow>>>;
});

testType("Negative: content must be string", () => {
    // @ts-expect-error - content must be string
    $df.readCsv(123);
});

testType("Negative: invalid separator type", () => {
    // @ts-expect-error - invalid separator type
    $df.readCsv("a,b\n1,x", { separator: 123 });
});

testType("Negative: invalid hasHeader type", () => {
    // @ts-expect-error - invalid hasHeader type
    $df.readCsv("a,b\n1,x", { hasHeader: "yes" });
});

testType("Negative: invalid inferSchema type", () => {
    // @ts-expect-error - invalid inferSchema type
    $df.readCsv("a,b\n1,x", { inferSchema: 1 });
});
