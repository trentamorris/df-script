import { test } from "../testHelper";
import { DataFrame, $df } from "df-script";

console.log("Running item tests...");

const df = new DataFrame([
    { a: 1, b: "x" },
    { a: 2, b: "y" }
]);

// Helper for checking exceptions
function assertThrows(fn: () => void, expectedPhrase: string) {
    try {
        fn();
        throw new Error("Expected function to throw, but it succeeded.");
    } catch (e: any) {
        if (!e.message.includes(expectedPhrase)) {
            throw new Error(`Expected error containing "${expectedPhrase}", but got: "${e.message}"`);
        }
    }
}

/** 1. Fetch using index coordinates */
test("1. Fetch using index coordinates", () => {
    if (df.item(0, "a") !== 1) throw new Error("Expected 1");
    if (df.item(1, "b") !== "y") throw new Error("Expected 'y'");
});

/** 2. Fetch using column coordinate */
test("2. Fetch using column coordinate", () => {
    if (df.item(0, 0) !== 1) throw new Error("Expected 1");
    if (df.item(1, 1) !== "y") throw new Error("Expected 'y'");
});

/** 3. Error boundary: row index out of bounds */
test("3. Error boundary: row index out of bounds", () => {
    assertThrows(() => {
        df.item(2, "a");
    }, "Row 2 is out of bounds");
});

/** 4. Error boundary: column index out of bounds */
test("4. Error boundary: column index out of bounds", () => {
    assertThrows(() => {
        df.item(0, 2);
    }, "Column 2 is out of bounds");
});

/** 5. Error boundary: non-existent column name */
test("5. Error boundary: non-existent column name", () => {
    assertThrows(() => {
        df.item(0, "c" as any);
    }, "Column \"c\" does not exist");
});

/** 6. Polars Documentation Examples */
test("6. Polars Documentation Examples", () => {
    const dfPolars = new DataFrame([
        { a: 1, b: 4 },
        { a: 2, b: 5 },
        { a: 3, b: 6 }
    ]);

    const resultVal = dfPolars.select(
        $df.col("a").mul($df.col("b")).sum()
    ).item(0, 0);

    if (resultVal !== 32) {
        throw new Error(`Expected 32, got ${resultVal}`);
    }
});

/** 7. Negative and boundary edge cases */
test("7. Negative and boundary edge cases", () => {
    assertThrows(() => {
        df.item(-1, "a");
    }, "Row -1 is out of bounds");

    assertThrows(() => {
        df.item(-1, 0);
    }, "Row -1 is out of bounds");
});

/** 8. Null value in (1, 1) DataFrame */
test("8. Null value in (1, 1) DataFrame", () => {
    const dfNull = new DataFrame([{ val: null }]);
    if (dfNull.item(0, 0) !== null) {
        throw new Error(`Expected null, got ${dfNull.item(0, 0)}`);
    }
});

/** 9. Empty DataFrame (0 rows) throws out of bounds */
test("9. Empty DataFrame (0 rows) throws out of bounds", () => {
    const dfEmpty = new DataFrame({ a: [] as number[] });
    assertThrows(() => {
        dfEmpty.item(0, "a");
    }, "Row 0 is out of bounds");
});

/** 10. BigInt and Date values preserved */
test("10. BigInt and Date values preserved", () => {
    const d = new Date("2026-01-01T00:00:00.000Z");
    const dfTyped = new DataFrame([{ big: 9007199254740993n, dt: d }]);
    if (dfTyped.item(0, "big") !== 9007199254740993n) {
        throw new Error("Expected BigInt value");
    }
    if (!(dfTyped.item(0, "dt") instanceof Date) || dfTyped.item(0, "dt").getTime() !== d.getTime()) {
        throw new Error("Expected Date value");
    }
});

/** 11. Negative column index throws out of bounds */
test("11. Negative column index throws out of bounds", () => {
    assertThrows(() => {
        df.item(0, -1);
    }, "Column -1 is out of bounds");
});

console.log("Ã¢Å“â€œ item tests passed!");


