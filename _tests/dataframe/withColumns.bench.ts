import { DataFrame, $df } from "df-script";
import { bench, benchCompare } from "../benchHelper";

console.log("Running dataframe/withColumns.bench.ts...");

const ROW_COUNT = 100_000;
console.log(`Generating dataset with ${ROW_COUNT.toLocaleString()} rows...`);

const ids: number[] = new Array(ROW_COUNT);
const prices: number[] = new Array(ROW_COUNT);
const quantities: number[] = new Array(ROW_COUNT);

for (let i = 0; i < ROW_COUNT; i++) {
    ids[i] = i;
    prices[i] = 10 + (i % 100);
    quantities[i] = 1 + (i % 20);
}

const df = new DataFrame({
    id: ids,
    price: prices,
    quantity: quantities
});

/** 1. Add a single computed column */
{
// Baseline (min / avg): Raw V8 0.96 ms / 1.40 ms | df-script 8.18 ms / 11.24 ms (8.06x)
benchCompare(
    "Add 1 computed column (100k rows)",
    () => {
        const totals = new Array(ROW_COUNT);
        for (let i = 0; i < ROW_COUNT; i++) {
            totals[i] = prices[i] * quantities[i];
        }
        return { id: ids, price: prices, quantity: quantities, total: totals };
    },
    () => df.withColumns($df.col("price").mul($df.col("quantity")).alias("total"))
);
}

/** 2. Add multiple computed columns at once */
{
// Baseline (min / avg): Raw V8 1.42 ms / 2.01 ms | df-script 9.04 ms / 10.20 ms (5.08x)
benchCompare(
    "Add 2 computed columns (100k rows)",
    () => {
        const totals = new Array(ROW_COUNT);
        const discounted = new Array(ROW_COUNT);
        for (let i = 0; i < ROW_COUNT; i++) {
            const t = prices[i] * quantities[i];
            totals[i] = t;
            discounted[i] = t * 0.9;
        }
        return { id: ids, price: prices, quantity: quantities, total: totals, discounted };
    },
    () => df.withColumns(
        $df.col("price").mul($df.col("quantity")).alias("total"),
        $df.col("price").mul($df.col("quantity")).mul(0.9).alias("discounted")
    )
);
}

/** 3. Overwrite an existing column */
{
// Baseline (min / avg): Raw V8 0.42 ms / 0.90 ms | df-script 4.37 ms / 5.34 ms (5.92x)
benchCompare(
    "Overwrite existing column (100k rows)",
    () => {
        const nextPrices = new Array(ROW_COUNT);
        for (let i = 0; i < ROW_COUNT; i++) {
            nextPrices[i] = prices[i] * 1.1;
        }
        return { id: ids, price: nextPrices, quantity: quantities };
    },
    () => df.withColumns($df.col("price").mul(1.1).alias("price"))
);
}

/** 4. Add literal column */
{
benchCompare(
    "Add literal column lit(1) (100k rows)",
    () => {
        const ones = new Float64Array(ROW_COUNT);
        ones.fill(1);
        return { id: ids, price: prices, quantity: quantities, ones };
    },
    () => df.withColumns($df.lit(1).alias("ones"))
);
}

/** 5. Add conditional column (when/then/otherwise) */
{
benchCompare(
    "Add conditional column (100k rows)",
    () => {
        const discounted = new Float64Array(ROW_COUNT);
        for (let i = 0; i < ROW_COUNT; i++) {
            const p = prices[i];
            discounted[i] = p > 50 ? p * 0.9 : p;
        }
        return { id: ids, price: prices, quantity: quantities, discounted };
    },
    () => df.withColumns(
        $df.when($df.col("price").gt(50))
            .then($df.col("price").mul(0.9))
            .otherwise($df.col("price"))
            .alias("discounted")
    )
);
}

/** 6. Add 3 columns at once (mixed arithmetic + literal) */
{
benchCompare(
    "Add 3 columns (2 arithmetic + 1 literal, 100k rows)",
    () => {
        const totals = new Float64Array(ROW_COUNT);
        const taxed = new Float64Array(ROW_COUNT);
        const ones = new Float64Array(ROW_COUNT);
        ones.fill(1);
        for (let i = 0; i < ROW_COUNT; i++) {
            const t = prices[i] * quantities[i];
            totals[i] = t;
            taxed[i] = t + 15;
        }
        return { id: ids, price: prices, quantity: quantities, total: totals, taxed, ones };
    },
    () => df.withColumns(
        $df.col("price").mul($df.col("quantity")).alias("total"),
        $df.col("price").mul($df.col("quantity")).add(15).alias("taxed"),
        $df.lit(1).alias("ones")
    )
);
}

/** 7. Breakdown: select(price * quantity) [expr eval only] */
{
console.log("\n📌 Breakdown (100k rows):");
// Baseline (min / avg): 4.14 ms / 4.38 ms
bench("select(price * quantity) [expr eval only]", () => {
    df.select($df.col("price").mul($df.col("quantity")).alias("total"));
});
}

/** 8. Breakdown: withColumns(price * quantity) [expr + df] */
{
// Baseline (min / avg): 4.61 ms / 5.72 ms
bench("withColumns(price * quantity) [expr + df]", () => {
    df.withColumns($df.col("price").mul($df.col("quantity")).alias("total"));
});
}

/** 9. Breakdown: withColumns(lit(1)) [df rebuild only] */
{
// Baseline (min / avg): 4.98 ms / 6.01 ms
bench("withColumns(lit(1)) [df rebuild only]", () => {
    df.withColumns($df.lit(1).alias("ones"));
});
}
