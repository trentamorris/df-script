import { DataFrame } from "df-script";
import { benchCompare } from "../benchHelper";


const ROW_COUNT = 10_000;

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
