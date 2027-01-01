import type { DataFrame } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";

interface User {
    id: number;
    name: string;
}

interface Order {
    id: number;
    amount: number;
}

declare const users: DataFrame<User>;
declare const orders: DataFrame<Order>;

testType("Default join infers merged schema DataFrame<User & Order>", () => {
    const joinedDefault = users.join(orders, { on: "id" });
    type _Test1_DefaultMerged = Expect<Equal<typeof joinedDefault, DataFrame<User & Order>>>;
});

testType("Default join .columns reflects merged key union", () => {
    const joinedDefault = users.join(orders, { on: "id" });
    const colsDefault = joinedDefault.columns;
    type _Test2_DefaultColumns = Expect<Equal<typeof colsDefault, Array<"id" | "name" | "amount">>>;
});

testType("Explicit result type R preserves full joined schema", () => {
    const joinedTyped = users.join<Order, User & { amount: number }>(orders, { on: "id", how: "left" });
    type _Test3_ExplicitResult = Expect<Equal<typeof joinedTyped, DataFrame<User & { amount: number }>>>;
});

testType("toDicts() on explicitly typed join reflects merged record type", () => {
    const joinedTyped = users.join<Order, User & { amount: number }>(orders, { on: "id", how: "left" });
    const rowsTyped = joinedTyped.toDicts();
    type _Test4_ToDictsTyped = Expect<Equal<typeof rowsTyped, Array<User & { amount: number }>>>;
});

testType("Chaining join -> select transitions schema cleanly", () => {
    const chained = users
        .join<Order, User & { amount: number }>(orders, { on: "id" })
        .select<{ name: string; amount: number }>("name", "amount");
    type _Test5_ChainedSelect = Expect<Equal<typeof chained, DataFrame<{ name: string; amount: number }>>>;
});

testType("Negative type test: join requires a DataFrame", () => {
    // @ts-expect-error - join requires a DataFrame
    users.join({ id: 1 }, { on: "id" });
});

testType("Negative type test: invalid \"how\" join strategy", () => {
    // @ts-expect-error - invalid "how" join strategy
    users.join(orders, { on: "id", how: "invalid_how" });
});

testType("Negative type test: non-existent leftOn key", () => {
    // @ts-expect-error - "nonexistent" is not a key of User
    users.join(orders, { leftOn: "nonexistent", rightOn: "id" });
});
