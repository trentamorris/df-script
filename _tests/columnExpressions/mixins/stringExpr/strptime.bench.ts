import { $df } from "df-script";
import { bench, saveBenchResults } from "../../../benchHelper";

console.log("Running columnExpressions/mixins/stringExpr/strptime.bench.ts...");

const ROW_COUNT = 10_000;
const s: string[] = new Array(ROW_COUNT);
for (let i = 0; i < ROW_COUNT; i++) {
    s[i] = "2026-05-25";
}

const df = $df.dataFrame({ s });
const results = [];

/** 1. Formatted date strings (10k rows) */
{
    results.push(
        bench("str.strptime({ format: '%Y-%m-%d' }) (10k rows)", () => {
            return df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d"));
        })
    );
}

saveBenchResults("columnExpressions/mixins/stringExpr/strptime.bench.ts", results);
