import { $df } from "df-script";
import { bench, saveBenchResults } from "../../../benchHelper";


const ROW_COUNT = 10_000;
const s: string[] = new Array(ROW_COUNT);
for (let i = 0; i < ROW_COUNT; i++) {
    s[i] = i % 2 === 0 ? "2026-05-25T12:34:56Z" : "bad";
}

const df = $df.dataFrame({ s });
const results = [
    bench("str.toDatetime() (10k mixed valid/invalid rows)", () => {
        return df.select($df.col("s").str.toDatetime().alias("dt"));
    }),
];

saveBenchResults("columnExpressions/mixins/stringExpr/toDatetime.bench.ts", results);
