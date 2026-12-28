import { test } from "../testHelper";
import { $df } from "df-script";

console.log("Running functions/struct.test.ts...");

const df = $df.dataFrame({
    user_id: [1, 2],
    user_name: ["Alice", "Bob"],
    score: [95, 80]
});

/** 1. Struct creation from column expression array */
test("1. Struct creation from column expression array", () => {
    const res = df.select([
        $df.struct([$df.col("user_id"), $df.col("user_name")]).alias("user_info")
    ]).toDicts();

    if (res.length !== 2) throw new Error("Length mismatch");
    if (res[0].user_info.user_id !== 1 || res[0].user_info.user_name !== "Alice") {
        throw new Error("Struct row 0 user_info failed: " + JSON.stringify(res[0]));
    }
});

/** 2. Struct creation from named field record */
test("2. Struct creation from named field record", () => {
    const res = df.select([
        $df.struct({ id: $df.col("user_id"), pts: $df.col("score") }).alias("score_info")
    ]).toDicts();

    if (res.length !== 2) throw new Error("Length mismatch");
    if (res[0].score_info.id !== 1 || res[0].score_info.pts !== 95) {
        throw new Error("Struct row 0 score_info failed: " + JSON.stringify(res[0]));
    }
});

/** 3. Struct creation with variadic IntoExpr arguments via StructArg */
test("3. Struct creation with variadic IntoExpr arguments via StructArg", () => {
    const resVar = df.select([
        $df.struct("user_id", "user_name", $df.col("score")).alias("var_struct")
    ]).toDicts();
    if (resVar[0].var_struct.user_id !== 1 || resVar[0].var_struct.user_name !== "Alice" || resVar[0].var_struct.score !== 95) {
        throw new Error("Variadic struct failed: " + JSON.stringify(resVar[0]));
    }
});
