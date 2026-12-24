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
    bench("arr.eval(element.mul(2))", () => {
        df.withColumns($df.col("a").arr.eval($df.element().mul(2)).alias("out"));
    }),
    bench("arr.eval(element.add(col('b')))", () => {
        df.withColumns($df.col("a").arr.eval($df.element().add($df.col("b"))).alias("out"));
    }),
    bench("arr.eval(element.filter(gt(5)))", () => {
        df.withColumns($df.col("a").arr.eval($df.element().filter($df.element().gt(5))).alias("out"));
    }),
    bench("arr.eval(element.sum())", () => {
        df.withColumns($df.col("a").arr.eval($df.element().sum()).alias("out"));
    }),
];

saveBenchResults("columnExpressions/mixins/arrayExpr/eval.bench.ts", results);
