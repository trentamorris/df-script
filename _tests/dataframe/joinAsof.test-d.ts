import type { DataFrame } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";

interface Quote {
    ts: number;
    ticker: string;
    bid: number;
}

interface Trade {
    ts: number;
    ticker: string;
    price: number;
}

declare const quotes: DataFrame<Quote>;
declare const trades: DataFrame<Trade>;

testType("Default joinAsof infers merged schema DataFrame<Trade & Quote>", () => {
    const asofDefault = trades.joinAsof(quotes, { on: "ts", by: "ticker" });
    type _Test1_DefaultMerged = Expect<Equal<typeof asofDefault, DataFrame<Trade & Quote>>>;
});

testType("Default joinAsof .columns reflects merged key union", () => {
    const asofDefault = trades.joinAsof(quotes, { on: "ts", by: "ticker" });
    const colsDefault = asofDefault.columns;
    type _Test2_DefaultColumns = Expect<Equal<typeof colsDefault, Array<"ts" | "ticker" | "price" | "bid">>>;
});

testType("Explicit result type R preserves merged schema", () => {
    const asofTyped = trades.joinAsof<Quote, Trade & { bid: number | null }>(quotes, {
        on: "ts",
        by: "ticker",
        strategy: "backward"
    });
    type _Test3_ExplicitResult = Expect<Equal<typeof asofTyped, DataFrame<Trade & { bid: number | null }>>>;
});

testType("toDicts() on explicitly typed joinAsof reflects nullable matched columns", () => {
    const asofTyped = trades.joinAsof<Quote, Trade & { bid: number | null }>(quotes, {
        on: "ts",
        by: "ticker",
        strategy: "backward"
    });
    const rowsTyped = asofTyped.toDicts();
    type _Test4_ToDictsTyped = Expect<Equal<typeof rowsTyped, Array<Trade & { bid: number | null }>>>;
});

testType("Negative type test: joinAsof requires options", () => {
    // @ts-expect-error - joinAsof requires options
    trades.joinAsof(quotes);
});

testType("Negative type test: invalid strategy", () => {
    // @ts-expect-error - invalid strategy
    trades.joinAsof(quotes, { on: "ts", strategy: "sideways" });
});

testType("Negative type test: non-existent leftOn key", () => {
    // @ts-expect-error - "nonexistent" is not a key of Trade
    trades.joinAsof(quotes, { leftOn: "nonexistent", rightOn: "ts" });
});
