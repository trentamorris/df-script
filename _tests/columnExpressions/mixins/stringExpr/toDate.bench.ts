import { $df } from "df-script";
import { bench, saveBenchResults } from "../../../benchHelper";

console.log("Running columnExpressions/mixins/stringExpr/toDate.bench.ts...");

const ROW_COUNT = 10_000;
const s: string[] = new Array(ROW_COUNT);
for (let i = 0; i < ROW_COUNT; i++) {
    s[i] = i % 2 === 0 ? "2026-05-25" : "bad";
}

const df = $df.dataFrame({ s });
const results = [];

/** 1. Valid and invalid date strings (10k rows) */
{
    results.push(
        bench("str.toDate() (10k mixed valid/invalid rows)", () => {
            return df.select($df.col("s").str.toDate().alias("d"));
        })
    );
}

saveBenchResults("columnExpressions/mixins/stringExpr/toDate.bench.ts", results);
