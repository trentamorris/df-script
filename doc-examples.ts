/**
 * Canonical sample datasets and ASCII table renderings for JSDoc documentation.
 * @internal
 * @internalfile
 */

export const DOC_EXAMPLES: Record<string, string> = {
    // 1. Basic 2-column DataFrame (2 rows) - { a: [1, 2], b: ["x", "y"] }
    base_2x2: [
        "const df = $df.dataFrame({ a: [1, 2], b: [\"x\", \"y\"] });"
    ].join('\n'),

    // 2. Single-column 3-row numeric DataFrame - { a: [1, 2, 3] }
    base_numbers_3x1: [
        "const df = $df.dataFrame({ a: [1, 2, 3], val: [10, 20, 30], score: [75, 85, 95] });"
    ].join('\n'),

    // 2b. Single-column 3-row signed numeric DataFrame - { a: [-1, 0, 2] }
    base_signed_numbers_3x1: [
        "const df = $df.dataFrame({ a: [-1, 0, 2] });"
    ].join('\n'),

    // 2c. Single-column 3-row unit-interval DataFrame - { a: [-0.5, 0, 0.5] }
    base_unit_interval_3x1: [
        "const df = $df.dataFrame({ a: [-0.5, 0, 0.5] });"
    ].join('\n'),

    // 3. Basic 3-row numeric DataFrame - { a: [1, 2, 3], b: [10, 20, 30] }
    base_numbers_3x2: [
        "const df = $df.dataFrame({ a: [1, 2, 3], b: [10, 20, 30] });"
    ].join('\n'),

    // 4. Categorical / Grouping 3-row DataFrame - { group: ["A", "A", "B"], val: [10, 20, 30] }
    base_grouped_3x2: [
        "const df = $df.dataFrame({ group: [\"A\", \"A\", \"B\"], val: [10, 20, 30] });"
    ].join('\n'),

    // 5. Nullable 3-row 2-column DataFrame - { a: [1, null, 3], b: [null, 2, null] }
    base_nulls_3x2: [
        "const df = $df.dataFrame({ a: [1, null, 3], b: [null, 2, null] });"
    ].join('\n'),

    // 6. 4-row 2-column Boolean DataFrame - { a: [true, true, false, false], b: [true, false, true, false] }
    base_bool_4x2: [
        "const df = $df.dataFrame({ a: [true, true, false, false], b: [true, false, true, false] });"
    ].join('\n'),

    // 7. String 3-row list - { s: ["apple", "banana", "cherry"] }
    base_strings_3x1: [
        "const df = $df.dataFrame({ s: [\"apple\", \"banana\", \"cherry\"], email: [\"user@example.com\", \"admin@test.org\", \"info@site.io\"], json: [JSON.stringify({ a: 1 }), JSON.stringify({ a: 2 }), JSON.stringify({ a: 3 })], d: [\"2026-05-20\", \"2026-05-21\", \"2026-05-22\"] });"
    ].join('\n'),

    // 7a. Multi-word case string 3-row list - { s: ["hello_world", "foo bar", "MyVar-Name"] }
    base_case_strings_3x1: [
        "const df = $df.dataFrame({ s: [\"hello_world\", \"foo bar\", \"MyVar-Name\"] });"
    ].join('\n'),

    // 7b. Numeric string 3-row list - { s: ["42", "12.345", "-7"] }
    base_numeric_strings_3x1: [
        "const df = $df.dataFrame({ s: [\"42\", \"12.345\", \"-7\"] });"
    ].join('\n'),

    // 7c. Time string 2-row list - { s: ["08:30:00", "14:45:15"] }
    base_time_strings_2x1: [
        "const df = $df.dataFrame({ s: [\"08:30:00\", \"14:45:15\"] });"
    ].join('\n'),

    // 7d. Padded string 3-row list - { s: ["  apple  ", "  banana  ", "  cherry  "] }
    base_padded_strings_3x1: [
        "const df = $df.dataFrame({ s: [\"  apple  \", \"  banana  \", \"  cherry  \"] });"
    ].join('\n'),

    // 7e. Prefixed string 3-row list - { s: ["df-apple", "df-banana", "df-cherry"] }
    base_prefixed_strings_3x1: [
        "const df = $df.dataFrame({ s: [\"df-apple\", \"df-banana\", \"df-cherry\"] });"
    ].join('\n'),

    // 8. Array 2-row nested numeric DataFrame - { a: [[1, 2, 3], [4, 5]] }
    base_array_nested_2rows: [
        "const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });"
    ].join('\n'),

    // 8a. Array 2-row nested string DataFrame - { a: [["a", "b"], ["c", "d"]] }
    base_array_nested_str_2rows: [
        'const df = $df.dataFrame({ a: [["a", "b"], ["c", "d"]] });'
    ].join('\n'),

    // 8b. Array 2-row multi-column nested DataFrame
    base_array_nested_multi: [
        "const df = $df.dataFrame({ id: [1, 2], a: [[10, 20], [30]], b: [[\"x\", \"y\"], [\"z\"]] });"
    ].join('\n'),

    // 8c. Numeric 3x2 DataFrame with NaN values
    base_nan_3x2: [
        "const df = $df.dataFrame({ a: [1, NaN, 3], b: [NaN, 2, 4] });"
    ].join('\n'),

    // 8d. Numeric 3x1 DataFrame with null and NaN values
    base_null_nan_3x1: [
        "const df = $df.dataFrame({ a: [1, null, NaN] });"
    ].join('\n'),

    // 8b. Array 2-row nested boolean DataFrame - { a: [[true, true], [true, false]] }
    base_array_nested_bool_2rows: [
        "const df = $df.dataFrame({ a: [[true, true], [true, false]] });"
    ].join('\n'),

    // 9. Struct single user row - { user: [{ name: "Alice", age: 30 }] }
    base_struct_single: [
        "const df = $df.dataFrame({ user: [{ name: \"Alice\", age: 30 }] });"
    ].join('\n'),

    // 10. Temporal single Datetime row - { date: ["2026-05-20T10:00:00.123Z"] }
    base_temporal_single: [
        "const df = $df.dataFrame({ date: [\"2026-05-20T10:00:00.123Z\"], ts: [\"2026-05-20T10:00:00.123Z\"], d: [\"2026-05-20\"], add: [\"P1D\"] });"
    ].join('\n'),

    // 11. Two single-column DataFrames for Concat / HConcat / VConcat
    base_concat_pair: [
        "const df1 = $df.dataFrame({ a: [1, 2] });",
        "const df2 = $df.dataFrame({ a: [3, 4] });"
    ].join('\n'),

    // 12. Two DataFrames for Join operations
    base_join_pair: [
        "const df1 = $df.dataFrame({ id: [1, 2], val: [\"a\", \"b\"] });",
        "const df2 = $df.dataFrame({ id: [1, 2], num: [100, 200] });"
    ].join('\n'),

    // 13. Pair of DataFrames for Asof Join (trades & quotes)
    base_asof_pair: [
        "const trades = $df.dataFrame([",
        "  { time: 1000, ticker: \"AAPL\", price: 150.0 },",
        "  { time: 1005, ticker: \"AAPL\", price: 150.5 },",
        "  { time: 1015, ticker: \"AAPL\", price: 151.0 }",
        "])",
        "const quotes = $df.dataFrame([",
        "  { time: 998, ticker: \"AAPL\", bid: 149.9 },",
        "  { time: 1004, ticker: \"AAPL\", bid: 150.4 },",
        "  { time: 1010, ticker: \"AAPL\", bid: 150.8 }",
        "])"
    ].join('\n'),

    // 14. Wide DataFrame for Pivot / Unpivot / Transpose
    base_pivot_table: [
        "const df = $df.dataFrame({ year: [2020, 2020, 2021, 2021], month: [\"Jan\", \"Feb\", \"Jan\", \"Feb\"], revenue: [100, 150, 120, 180] });"
    ].join('\n'),

    // 15. Time-Series DataFrame for Dynamic Grouping
    base_dataframe_dynamic: [
        "const df = $df.dataFrame([",
        "  { time: new Date(\"2024-01-01T00:00:00Z\"), val: 10 },",
        "  { time: new Date(\"2024-01-01T12:00:00Z\"), val: 20 },",
        "  { time: new Date(\"2024-01-02T00:00:00Z\"), val: 30 }",
        "])"
    ].join('\n'),

    // 16. Two DataFrames for JoinWhere operations

    // 17. Partitioning DataFrame - { category: ["A", "B", "A", "B"], val: [10, 20, 30, 40] }
    base_dataframe_partition: [
        "const df = $df.dataFrame({ category: [\"A\", \"B\", \"A\", \"B\"], val: [10, 20, 30, 40] });"
    ].join('\n'),
    base_join_where_pair: [
        "const east = $df.dataFrame([",
        "  { id: 100, dur: 120, rev: 12, cores: 2 },",
        "  { id: 101, dur: 140, rev: 14, cores: 8 },",
        "  { id: 102, dur: 160, rev: 16, cores: 4 }",
        "])",
        "const west = $df.dataFrame([",
        "  { t_id: 404, time: 90, cost: 9, cores: 4 },",
        "  { t_id: 498, time: 130, cost: 13, cores: 2 },",
        "  { t_id: 676, time: 150, cost: 15, cores: 1 },",
        "  { t_id: 742, time: 170, cost: 16, cores: 4 }",
        "])"
    ].join('\n')
};
