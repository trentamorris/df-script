import { $df } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/toStruct.test.ts...");

/** 1. arr.toStruct() on populated and null arrays */
{
const df = $df.dataFrame([
    { numbers: [10, 20, 30] },
    { numbers: null }
]);

const res = df.select([
    $df.col("numbers").arr.toStruct({ fields: ["a", "b", "c"] }).alias("st")
]).toDicts() as any[];

if (res[0].st.a !== 10 || res[0].st.b !== 20 || res[0].st.c !== 30) throw new Error("toStruct failed");
if (res[1].st !== null) throw new Error("null array toStruct failed");
}
