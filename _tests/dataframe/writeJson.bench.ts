import { DataFrame } from "df-script";
import { benchCompare } from "../benchHelper";

console.log("Running dataframe/writeJson.bench.ts...");

const ROW_COUNT = 10_000;
console.log(`Generating dataset with ${ROW_COUNT.toLocaleString()} rows...`);

const ids: number[] = new Array(ROW_COUNT);
const prices: number[] = new Array(ROW_COUNT);
const labels: string[] = new Array(ROW_COUNT);
const rows: { id: number; price: number; label: string }[] = new Array(ROW_COUNT);

for (let i = 0; i < ROW_COUNT; i++) {
    const id = i;
    const price = 10 + (i % 100);
    const label = `item_${i}`;
    ids[i] = id;
    prices[i] = price;
    labels[i] = label;
    rows[i] = { id, price, label };
}

const df = new DataFrame({
    id: ids,
    price: prices,
    label: labels
});

/** 1. Serialize JSON array (10k rows) */
{
benchCompare(
    "writeJson format='json' (10k rows)",
    () => JSON.stringify(rows),
    () => df.writeJson()
);
}

/** 2. Serialize NDJSON (10k rows) */
{
benchCompare(
    "writeJson format='ndjson' (10k rows)",
    () => {
        const lines = new Array(ROW_COUNT);
        for (let i = 0; i < ROW_COUNT; i++) {
            lines[i] = JSON.stringify(rows[i]);
        }
        return lines.join("\n");
    },
    () => df.writeJson(undefined, { format: "ndjson" })
);
}

/** 3. Serialize JSON array with handleCircular (10k rows) */
{
benchCompare(
    "writeJson format='json' handleCircular (10k rows)",
    () => JSON.stringify(rows),
    () => df.writeJson(undefined, { replacerOptions: { handleCircular: true } })
);
}
