import { DataFrame, $df } from "df-script";
import { benchCompare } from "../benchHelper";

console.log("Running dataframe/groupByDynamic.bench.ts...");

const ROW_COUNT = 50_000;
console.log(`Generating dataset with ${ROW_COUNT.toLocaleString()} rows...`);

const timestamps: number[] = new Array(ROW_COUNT);
const values: number[] = new Array(ROW_COUNT);

for (let i = 0; i < ROW_COUNT; i++) {
    timestamps[i] = i * 10;
    values[i] = 1 + (i % 100);
}

const df = new DataFrame({
    t: timestamps,
    val: values
});

/** 1. Dense numeric window sum (50k rows, every=100) */
{
benchCompare(
    "groupByDynamic dense sum (50k rows, every=100)",
    () => {
        const buckets = new Map<number, number>();
        for (let i = 0; i < ROW_COUNT; i++) {
            const b = Math.floor(timestamps[i] / 100) * 100;
            buckets.set(b, (buckets.get(b) ?? 0) + values[i]);
        }
        return buckets;
    },
    () => df.groupByDynamic("t", { every: 100, period: 100 }).agg($df.col("val").sum().alias("sum"))
);
}

/** 2. Sparse multi-decade calendar gap (every='1mo') */
{
const sparseDf = new DataFrame([
    { dt: new Date("1980-01-15T00:00:00Z"), val: 10 },
    { dt: new Date("2024-01-15T00:00:00Z"), val: 20 }
]);
benchCompare(
    "groupByDynamic sparse calendar gap (1980->2024, every='1mo')",
    () => {
        const buckets = new Map<string, number>();
        const dates = [new Date("1980-01-15T00:00:00Z"), new Date("2024-01-15T00:00:00Z")];
        const vals = [10, 20];
        for (let i = 0; i < dates.length; i++) {
            const k = `${dates[i].getUTCFullYear()}-${dates[i].getUTCMonth()}`;
            buckets.set(k, (buckets.get(k) ?? 0) + vals[i]);
        }
        return buckets;
    },
    () => sparseDf.groupByDynamic("dt", { every: "1mo", period: "1mo" }).agg($df.col("val").sum().alias("sum"))
);
}
