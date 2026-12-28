import { test } from "../testHelper";
import { $df } from "df-script";

console.log("Running functions/all.test.ts...");

const df = $df.dataFrame({
    a: [1, 2, 3],
    b: [4, 5, 6],
    c: ["x", "y", "z"]
});

/** 1. Basic df.select($df.all()) */
test("1. Basic df.select($df.all())", () => {
    const resAll = df.select($df.all()).toDicts();
    if (resAll.length !== 3) throw new Error("resAll length mismatch");
    if (resAll[0].a !== 1 || resAll[0].b !== 4 || resAll[0].c !== "x") {
        throw new Error("Basic $df.all() failed: " + JSON.stringify(resAll));
    }
});

/** 2. $df.all() in array of selectors */
test("2. $df.all() in array of selectors", () => {
    const resArray = df.select([$df.all()]).toDicts();
    if (resArray.length !== 3 || resArray[1].b !== 5) {
        throw new Error("$df.all() in array failed: " + JSON.stringify(resArray));
    }
});
