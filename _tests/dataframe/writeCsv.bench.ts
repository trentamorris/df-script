import { DataFrame } from "df-script";
import { benchCompare } from "../benchHelper";

console.log("Running dataframe/writeCsv.bench.ts...");

const ROW_COUNT = 10_000;
console.log(`Generating dataset with ${ROW_COUNT.toLocaleString()} rows...`);

const ids: number[] = new Array(ROW_COUNT);
const prices: number[] = new Array(ROW_COUNT);
const names: string[] = new Array(ROW_COUNT);

for (let i = 0; i < ROW_COUNT; i++) {
    ids[i] = i;
    prices[i] = 10 + (i % 100);
    names[i] = `item_${i}`;
}

const df = new DataFrame({
    id: ids,
    price: prices,
    name: names
});

/** 1. Serialize CSV with default quoting (10k rows) */
{
benchCompare(
    "writeCsv quoteStyle='necessary' (10k rows)",
    () => {
        const lines = new Array(ROW_COUNT + 1);
        lines[0] = "id,price,name";
        for (let i = 0; i < ROW_COUNT; i++) {
            lines[i + 1] = `${ids[i]},${prices[i]},${names[i]}`;
        }
        return lines.join("\n");
    },
    () => df.writeCsv()
);
}

/** 2. Serialize CSV with quoteStyle='always' (10k rows) */
{
benchCompare(
    "writeCsv quoteStyle='always' (10k rows)",
    () => {
        const lines = new Array(ROW_COUNT + 1);
        lines[0] = '"id","price","name"';
        for (let i = 0; i < ROW_COUNT; i++) {
            lines[i + 1] = `"${ids[i]}","${prices[i]}","${names[i]}"`;
        }
        return lines.join("\n");
    },
    () => df.writeCsv(undefined, { quoteStyle: "always" })
);
}
