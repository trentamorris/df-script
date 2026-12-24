import { $df } from "df-script";
import { bench, saveBenchResults } from "../../../benchHelper";

const ROWS = 10_000;
const INNER = 10;

const a: number[][] = new Array(ROWS);
const b: number[] = new Array(ROWS);
for (let i = 0; i < ROWS; i++) {
    const inner = new Array<number>(INNER);
    for (let j = 0; j < INNER; j++) inner[j] = i + j;
    a[i] = inner;
    b[i] = i % 7;
}

const df = $df.dataFrame({ a, b });

const results = [
    bench("arr.agg(element.sum())", () => {
        df.withColumns($df.col("a").arr.agg($df.element().sum()).alias("s"));
    }),
    bench("arr.agg(element.add(col('b')).sum())", () => {
        df.withColumns($df.col("a").arr.agg($df.element().add($df.col("b")).sum()).alias("s"));
    }),
    bench("arr.agg(element.mul(2).mean())", () => {
        df.withColumns($df.col("a").arr.agg($df.element().mul(2).mean()).alias("m"));
    }),
];

saveBenchResults("columnExpressions/mixins/arrayExpr/agg.bench.ts", results);
