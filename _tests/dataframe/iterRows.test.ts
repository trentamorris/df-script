import { test } from "../testHelper";
import { DataFrame } from "df-script";


const df = new DataFrame([
    { name: "Alice", age: 30, city: "NY" },
    { name: "Bob", age: 25, city: "SF" }
]);

test("Unnamed tuple rows", () => {
    const rows = Array.from(df.iterRows());
    if (rows.length !== 2) throw new Error("Length mismatch");
    const r1 = rows[0] as any[];
    const r2 = rows[1] as any[];
    if (r1[0] !== "Alice" || r1[1] !== 30 || r1[2] !== "NY") {
        throw new Error("First row mismatch");
    }
});

test("Named rows", () => {
    const namedRows = Array.from(df.iterRows({ named: true }));
    if (namedRows.length !== 2) throw new Error("Named rows length mismatch");
    const nr1 = namedRows[0] as Record<string, any>;
    if (nr1.name !== "Alice" || nr1.age !== 30 || nr1.city !== "NY") {
        throw new Error("First named row mismatch");
    }
});

test("Early termination", () => {
    let count = 0;
    for (const _ of df.iterRows()) {
        count++;
        break;
    }
    if (count !== 1) throw new Error("Early termination break loop failed");
});

