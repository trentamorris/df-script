# df-script

> A 42.2 kB, zero-dependency, vectorized TypeScript/JavaScript DataFrame engine with 350+ Polars-inspired operations.

[![Documentation](https://img.shields.io/badge/Documentation-df--script.js.org-6366f1?style=flat-square&logo=googledocs&logoColor=white)](https://df-script.js.org)
[![Interactive Notebook](https://img.shields.io/badge/Interactive-Notebook-38bdf8?style=flat-square&logo=jupyter&logoColor=white)](https://df-script.js.org/notebook)
[![npm version](https://img.shields.io/npm/v/df-script?style=flat-square&logo=npm&color=CB3837)](https://www.npmjs.com/package/df-script)
[![Bundle Size](https://img.shields.io/bundlephobia/minzip/df-script?style=flat-square&color=blue)](https://bundlephobia.com/package/df-script)
[![License](https://img.shields.io/npm/l/df-script?style=flat-square&color=informational)](https://github.com/trentamorris/df-script/blob/main/LICENSE)
[![Donate](https://img.shields.io/badge/Donate-Support-green?style=flat-square)](https://github.com/trentamorris/df-script/blob/main/DONATIONS.md)

## Overview

- **License**: MIT (Trent Morris)
- **npm Package**: [https://www.npmjs.com/package/df-script](https://www.npmjs.com/package/df-script)
- **Interactive Documentation**: [https://df-script.js.org](https://df-script.js.org)
- **In-Browser Notebook**: [https://df-script.js.org/notebook](https://df-script.js.org/notebook)
- **Repository**: [https://github.com/trentamorris/df-script](https://github.com/trentamorris/df-script)
- **Full LLM Reference (Markdown)**: [llms-full.txt](https://df-script.js.org/llms-full.txt)
- **Raw API Schema (JSON)**: [docs.json](https://df-script.js.org/docs.json)

---

## Introduction

**df-script** is a 42.2 kB, **zero-dependency**, **vectorized** DataFrame engine with 350+ operations for **TypeScript** and **JavaScript**.

Heavily inspired by modern columnar engines like **Polars** and **Pandas**, `df-script` brings declarative, high-performance data transformations directly to modern JavaScript and TypeScript environments. Easily execute complex multi-column groupings, relational joins, windowed rolling statistics, string parsing, temporal conversions, and nested structs with a fluent, expressive API and zero external dependencies.


---


## Why df-script?

For most web applications, performing complex data transformations requires maintaining a dedicated backend service. Suddenly, an otherwise straightforward application introduces deployment pipelines, network latency, serialization bottlenecks, asynchronous state management, and ongoing cloud hosting bills, all just to run operations modern client CPUs can perform in milliseconds.

I know what you're thinking: why not just use existing engines like Polars or DuckDB? While both are phenomenal analytical engines, `nodejs-polars` relies on native Node.js binaries (ruling out browsers and standard edge runtimes), and `@duckdb/duckdb-wasm` ships multi-megabyte WebAssembly bundles with heavy worker setup, far too much weight for client-side web apps or lightweight edge functions.

Alright, alright, alright: “What about existing JavaScript libraries like `arquero`, `danfojs`, `data-forge`, `dataframe-js`, ...?” Look, if your web bundle can genuinely afford including the entire multi-megabyte TensorFlow.js dependency tree, writing string-based row callbacks (`d => d.a + d.b`), or dealing with unmaintained, legacy row-oriented iterators, by all means, those are the tools for you.

That leaves the rest of us with what previously (hint, hint) felt like the only viable alternative: hand-writing custom functions or native chains of `.map()`, `.filter()`, and `.reduce()` to transform data directly in the browser. These chained operations repeatedly traverse the dataset and flood memory with intermediate objects, degrading performance and freezing the UI. Worse, what starts as a simple utility quickly devolves into hundreds of lines of fragile boilerplate once real-world edge cases surface:

- **Composite Keys**: Hashing multi-column keys without collisions, distinguishing string `"null"` from literal `null` and `undefined`, maintaining deterministic order, and handling sparse indices.
- **Relational Joins**: Reliable outer joins without silent truncation, resolving column name collisions with automatic suffixing, and aligning time-series with as-of nearest matches.
- **Windowing & Rolling Metrics**: Managing sliding window boundaries, min-sample thresholds, cumulative accumulators, and lead/lag offsets without unbounded memory growth.
- **Numeric Integrity**: Eliminating silent precision loss from floating-point drift, `NaN` contagion, `-0` vs `+0`, integer overflows, and `BigInt` cross-type operations.
- **Date & String Edge Cases**: Handling timezone offsets across client environments, ISO/RFC parsing variations, regex escaping, and Unicode surrogate pairs.

**`df-script` changes this equation entirely.** It introduces a 42.2 kB, zero-dependency, vectorized, column-oriented DataFrame engine constructed specifically to enable complex chained data transformations directly in the browser with zero network latency and no server maintenance. By avoiding high-level array iterators like `.map()` and `.reduce()` in favor of contiguous columnar loops, `df-script` drastically cuts intermediate object allocations to reduce garbage collection pressure. Every function is backed by a dedicated 1:1 test suite covering hundreds of extreme edge cases, so you never have to hand-roll fragile data logic again.


---


## Installation

```bash
npm install df-script
```

Or with Yarn, PNPM, or Bun:

```bash
yarn add df-script
pnpm add df-script
bun add df-script
```

Import in TypeScript or JavaScript:

```typescript
// ES Module / TypeScript
import { $df, DataFrame, ColumnExpr, DataType } from "df-script";
```

```javascript
// CommonJS / Node.js
const { $df, DataFrame, ColumnExpr, DataType } = require("df-script");
```


---


## Compatibility

- **Supported Languages & Standards**:
  - **Pure TypeScript/JavaScript** (0 dependencies, 0 native C++/Rust bindings, 0 WebAssembly).
  - TypeScript (`.ts`, `.tsx`) with complete compile-time type safety.
  - JavaScript (`.js`, `.jsx`) for Node.js and browser runtimes.
  - Dual ESM (`dist/index.mjs`) & CommonJS (`dist/index.js`) distribution.
  - Standards-compliant ES2020+.
- **Target Platforms & Runtimes**:
  - Node.js (14+), Bun, Deno, etc.
  - Modern browsers (Chrome, Safari, Firefox, Edge, ...).
  - Edge runtimes (Cloudflare Workers, Fastly Compute, AWS Lambda, ...) and Web Workers.
- **UI Frameworks & Bundlers**:
  - React, Next.js, Vue, Nuxt, Svelte, SolidJS, Astro, etc.
  - Vite, Webpack, Rollup, esbuild, etc.


---


## Quick Start

### 1. Basic DataFrame & Expression Pipeline
```typescript
import { $df } from "df-script";

// Create a DataFrame with structured data and automatic schema inference
const df = $df.dataFrame([
  { id: 1, name: "Alice", joinDate: "2026-01-15", sales: 1200.50, tags: ["sales", "east"] },
  { id: 2, name: "Bob", joinDate: "2026-02-20", sales: 850.00, tags: ["support", "west"] },
  { id: 3, name: "Charlie", joinDate: "2026-03-05", sales: 2300.00, tags: ["sales", "north"] },
  { id: 4, name: "David", joinDate: "2026-03-12", sales: null, tags: ["marketing"] },
]);
/*
df:
+----+---------+------------+---------+-------------------+
| id | name    | joinDate   | sales   | tags              |
+----+---------+------------+---------+-------------------+
| 1  | Alice   | 2026-01-15 | 1200.50 | ["sales", "east"] |
| 2  | Bob     | 2026-02-20 | 850.00  | ["support","west"]|
| 3  | Charlie | 2026-03-05 | 2300.00 | ["sales", "north"]|
| 4  | David   | 2026-03-12 | null    | ["marketing"]     |
+----+---------+------------+---------+-------------------+
*/

// Select columns, transform strings, format dates, and compute expressions
const processedDf = df.select(
  $df.col("id"),
  $df.col("name").str.toUpperCase().alias("NAME_UPPER"),
  $df.col("joinDate").str.toDatetime().dt.year().alias("joinYear"),
  $df.col("sales").add(500).alias("salesAdjusted"),
  $df.col("tags").arr.len().alias("tagCount")
);

console.log(processedDf.toDicts());
/*
Output:
+----+------------+----------+---------------+----------+
| id | NAME_UPPER | joinYear | salesAdjusted | tagCount |
+----+------------+----------+---------------+----------+
| 1  | ALICE      | 2026     | 1700.5        | 2        |
| 2  | BOB        | 2026     | 1350          | 2        |
| 3  | CHARLIE    | 2026     | 2800          | 2        |
| 4  | DAVID      | 2026     | null          | 1        |
+----+------------+----------+---------------+----------+
*/
```

### 2. GroupBy & Multi-Metric Aggregations
```typescript
const transactions = $df.dataFrame([
  { region: "East", category: "Hardware", revenue: 450, quantity: 3, timestamp: "2026-02-01" },
  { region: "East", category: "Hardware", revenue: 550, quantity: 5, timestamp: "2026-02-10" },
  { region: "West", category: "Software", revenue: 1200, quantity: 1, timestamp: "2026-01-20" },
]);
/*
transactions:
+--------+----------+---------+----------+------------+
| region | category | revenue | quantity | timestamp  |
+--------+----------+---------+----------+------------+
| East   | Hardware | 450     | 3        | 2026-02-01 |
| East   | Hardware | 550     | 5        | 2026-02-10 |
| West   | Software | 1200    | 1        | 2026-01-20 |
+--------+----------+---------+----------+------------+
*/

const salesSummary = transactions
  .groupBy(["region", "category"])
  .agg([
    $df.col("revenue").sum().alias("total_revenue"),
    $df.col("revenue").mean().round(2).alias("avg_revenue"),
    $df.col("quantity").sum().alias("units_sold"),
    $df.col("timestamp").str.toDatetime().dt.year().first().alias("year")
  ])
  .sort({ by: "total_revenue", descending: true });

console.log(salesSummary.toDicts());
/*
Output:
+--------+----------+---------------+-------------+------------+------+
| region | category | total_revenue | avg_revenue | units_sold | year |
+--------+----------+---------------+-------------+------------+------+
| West   | Software | 1200          | 1200        | 1          | 2026 |
| East   | Hardware | 1000          | 500         | 8          | 2026 |
+--------+----------+---------------+-------------+------------+------+
*/
```

### 3. Relational Joins & Conditional Columns
```typescript
const orders = $df.dataFrame([
  { orderId: 101, customerId: 1, amount: 250 },
  { orderId: 102, customerId: 2, amount: 1400 },
]);
/*
orders:
+---------+------------+--------+
| orderId | customerId | amount |
+---------+------------+--------+
| 101     | 1          | 250    |
| 102     | 2          | 1400   |
+---------+------------+--------+
*/

const customers = $df.dataFrame([
  { id: 1, firstName: "Alice", lastName: "Smith" },
  { id: 2, firstName: "Bob", lastName: "Jones" },
]);
/*
customers:
+----+-----------+----------+
| id | firstName | lastName |
+----+-----------+----------+
| 1  | Alice     | Smith    |
| 2  | Bob       | Jones    |
+----+-----------+----------+
*/

// Join tables with complete null safety and compute new columns
const enrichedOrders = orders.join(customers, {
  leftOn: "customerId",
  rightOn: "id",
  how: "left"
}).withColumns([
  $df.col("firstName").str.concat(" ").str.concat($df.col("lastName")).alias("fullName"),
  $df.when($df.col("amount").gt(1000)).then("VIP").otherwise("Standard").alias("tier")
]);

console.log(enrichedOrders.toDicts());
/*
Output:
+---------+------------+--------+-----------+----------+-------------+----------+
| orderId | customerId | amount | firstName | lastName | fullName    | tier     |
+---------+------------+--------+-----------+----------+-------------+----------+
| 101     | 1          | 250    | Alice     | Smith    | Alice Smith | Standard |
| 102     | 2          | 1400   | Bob       | Jones    | Bob Jones   | VIP      |
+---------+------------+--------+-----------+----------+-------------+----------+
*/
```

### 4. Rolling Moving Windows & Cumulative Calculations
```typescript
const sensorData = $df.dataFrame([
  { timestamp: "2026-03-01T00:00:00Z", temperature: 20.1, powerUsage: 12 },
  { timestamp: "2026-03-01T01:00:00Z", temperature: 20.9, powerUsage: 14 },
  { timestamp: "2026-03-01T02:00:00Z", temperature: 21.5, powerUsage: 13 },
]);
/*
sensorData:
+----------------------+-------------+------------+
| timestamp            | temperature | powerUsage |
+----------------------+-------------+------------+
| 2026-03-01T00:00:00Z | 20.1        | 12         |
| 2026-03-01T01:00:00Z | 20.9        | 14         |
| 2026-03-01T02:00:00Z | 21.5        | 13         |
+----------------------+-------------+------------+
*/

// Compute moving averages and cumulative metrics without manual loop state
const telemetryWithTrends = sensorData
  .sort({ by: "timestamp" })
  .withColumns([
    $df.col("temperature").rollingMean(2).alias("temp_rolling_avg"),
    $df.col("powerUsage").cumSum().alias("cumulative_kwh"),
    $df.col("temperature").sub($df.col("temperature").shift(1)).alias("temp_delta")
  ]);

console.log(telemetryWithTrends.toDicts());
/*
Output:
+----------------------+-------------+------------+------------------+----------------+------------+
| timestamp            | temperature | powerUsage | temp_rolling_avg | cumulative_kwh | temp_delta |
+----------------------+-------------+------------+------------------+----------------+------------+
| 2026-03-01T00:00:00Z | 20.1        | 12         | 20.1             | 12             | null       |
| 2026-03-01T01:00:00Z | 20.9        | 14         | 20.5             | 26             | 0.8        |
| 2026-03-01T02:00:00Z | 21.5        | 13         | 21.2             | 39             | 0.6        |
+----------------------+-------------+------------+------------------+----------------+------------+
*/
```


---


## Data Types

`df-script` features a strongly-typed schema registry accessible via the `$df` namespace for casting, schema validation, and columnar memory allocations.

### 1. Concrete Data Types

| Data Type | Description |
| :--- | :--- |
| **`$df.Int8`** | 8-bit signed integer (-128 to 127). |
| **`$df.Int16`** | 16-bit signed integer (-32,768 to 32,767). |
| **`$df.Int32`** | 32-bit signed integer (-2,147,483,648 to 2,147,483,647). |
| **`$df.Int64`** | 64-bit signed integer supported via native `BigInt`. |
| **`$df.UInt8`** | 8-bit unsigned integer (0 to 255). |
| **`$df.UInt16`** | 16-bit unsigned integer (0 to 65,535). |
| **`$df.UInt32`** | 32-bit unsigned integer (0 to 4,294,967,295). |
| **`$df.UInt64`** | 64-bit unsigned integer supported via native `BigInt`. |
| **`$df.Float32`** | 32-bit single-precision floating-point number. |
| **`$df.Float64`** | 64-bit double-precision floating-point number (standard JS number). |
| **`$df.Decimal(p?, s?)`** | Fixed-point exact decimal with configurable precision and scale. |
| **`$df.Boolean`** | Boolean logic (`true`, `false`, with Kleene `null` support). |
| **`$df.Utf8`** | UTF-8 encoded text string (surrogate-pair and Unicode aware). |
| **`$df.Binary`** | Raw binary byte data (`Uint8Array` / `ArrayBuffer`). |
| **`$df.Date`** | Calendar date representation without time component (YYYY-MM-DD). |
| **`$df.Datetime`** | Temporal timestamp representation with timezone and microsecond precision. |
| **`$df.Time`** | Time-of-day representation (microseconds since midnight). |
| **`$df.Duration`** | Signed temporal duration with unit conversions (days to nanoseconds). |
| **`$df.Array`** | Homogeneous list/array of nested elements. |
| **`$df.Struct`** | Key-value record struct with named sub-fields. |
| **`$df.Object`** | Arbitrary JavaScript object container. |
| **`$df.Null`** | Explicit null type indicator. |

### 2. Type Selectors

Type selectors match entire families of data types when filtering columns via `$df.col(...)`:

| Selector | Matches |
| :--- | :--- |
| **`$df.Numeric`** | All integer and floating-point types (`Int8`..`Int64`, `UInt8`..`UInt64`, `Float32`, `Float64`, `Decimal`). |
| **`$df.Integer`** | All signed and unsigned integer types (`Int8`..`Int64`, `UInt8`..`UInt64`). |
| **`$df.SignedInteger`** | All signed integer types (`Int8`, `Int16`, `Int32`, `Int64`). |
| **`$df.UnsignedInteger`** | All unsigned integer types (`UInt8`, `UInt16`, `UInt32`, `UInt64`). |
| **`$df.Float`** | Single and double precision floating-point types (`Float32`, `Float64`). |
| **`$df.Temporal`** | All date, time, timestamp, and duration types (`Date`, `Datetime`, `Time`, `Duration`). |
| **`$df.Nested`** | All nested structural types (`Array`, `Struct`). |


---


## Functions

The `$df` entry point provides top-level functions to create DataFrames, construct expressions, and parse tabular inputs:

| Function | Description |
| :--- | :--- |
| **`$df.all`** | Selects all columns. |
| **`$df.coalesce`** | Returns the first non-null value among expressions. |
| **`$df.col`** | Creates a column reference expression. |
| **`$df.concat`** | Concatenates multiple DataFrames. |
| **`$df.dataFrame`** | Creates a new DataFrame from rows, columns, or matrices. |
| **`$df.duration`** | Creates a duration expression. |
| **`$df.element`** | References the current array element in `.arr.eval()`. |
| **`$df.exclude`** | Selects all columns except the specified ones. |
| **`$df.horizontal`** | Combines columns or expressions horizontally per row. |
| **`$df.implode`** | Collects values into a list column. |
| **`$df.lit`** | Wraps a raw scalar value into a literal expression. |
| **`$df.readCsv`** | Reads CSV data into a DataFrame. |
| **`$df.readJson`** | Reads JSON or NDJSON data into a DataFrame. |
| **`$df.seqRange`** | Generates a range sequence. |
| **`$df.struct`** | Constructs a struct expression. |
| **`$df.when`** | Starts a conditional `when / then / otherwise` expression. |


---


## DataFrame Operations

All operations and getters on `DataFrame` in alphabetical order:

| Method / Property | Description |
| :--- | :--- |
| **`.cast`** | Casts columns to specified data types. |
| **`.clone`** | Creates a deep copy of the DataFrame. |
| **`.columns`** | Array of column names. |
| **`.concat`** | Concatenates multiple DataFrames. |
| **`.drop`** | Drops specified columns. |
| **`.dropNulls`** | Drops rows containing null or undefined values. |
| **`.dtypes`** | Array of column data types (`RegisteredDataType[]`). |
| **`.equals`** | Checks deep equality between two DataFrames. |
| **`.explode`** | Unnests list columns into multiple rows. |
| **`.fill`** | Fills targeted values across columns. |
| **`.fillNan`** | Fills `NaN` values across numeric columns. |
| **`.fillNull`** | Fills null values with scalar values or strategies. |
| **`.filter`** | Filters rows matching predicate expressions. |
| **`.groupBy`** | Groups rows for aggregations. |
| **`.groupByDynamic`** | Groups rows over dynamic time-series or numeric windows. |
| **`.head`** | Returns the first `n` rows (defaults to 5). |
| **`.height`** | Total row count. |
| **`.insertColumn`** | Inserts a new column at a given index. |
| **`.item`** | Returns a scalar cell value at a row and column. |
| **`.iterColumns`** | Yields a generator over raw column arrays (`Generator<ColumnData>`). |
| **`.iterRows`** | Iterates over row objects. |
| **`.join`** | Joins with another DataFrame. |
| **`.joinAsof`** | Performs an as-of join on sorted key columns. |
| **`.joinWhere`** | Performs a join based on arbitrary predicate conditions. |
| **`.limit`** | Returns a subset of rows with optional offset. |
| **`.partitionBy`** | Splits DataFrame into sub-DataFrames by group keys. |
| **`.pivot`** | Reshapes data from long to wide format. |
| **`.rename`** | Renames columns using a name mapping. |
| **`.reverse`** | Reverses row order. |
| **`.schema`** | Column-to-DataType schema mapping. |
| **`.select`** | Projects and evaluates column expressions. |
| **`.shape`** | Tuple of `[height, width]` dimensions. |
| **`.slice`** | Slices a range of rows. |
| **`.sort`** | Sorts rows by one or more columns or expressions. |
| **`.tail`** | Returns the last `n` rows (defaults to 5). |
| **`.toArray`** | Extracts a single column as a 1D array (`R[]`). |
| **`.toDict`** | Converts DataFrame to a column-oriented object. |
| **`.toDicts`** | Converts DataFrame to an array of row objects. |
| **`.transpose`** | Transposes rows and columns. |
| **`.unique`** | Returns distinct rows. |
| **`.unpivot`** | Reshapes data from wide to long format. |
| **`.unstack`** | Unstacks multi-level grouped columns. |
| **`.width`** | Total column count. |
| **`.withColumns`** | Adds or updates columns using expressions. |
| **`.withRowIndex`** | Inserts a row index column. |
| **`.writeCsv`** | Serializes or writes DataFrame to CSV. |
| **`.writeJson`** | Serializes or writes DataFrame to JSON / NDJSON. |


---


## Column Expressions

All column expressions inherit from `ColumnExpr` / `ExprBase` and support fluent chaining.

### Standard Expressions

| Method | Description |
| :--- | :--- |
| **`.abs`** | Computes the absolute value of the column values. |
| **`.add`** | Adds a scalar value or another column expression. |
| **`.alias`** | Renames the output expression column key. |
| **`.all`** | Aggregation: Returns true if all values in the group are truthy. |
| **`.allNull`** | Aggregation: Checks if all values in the group are null. |
| **`.and`** | Performs an element-wise logical AND operation between the column and another operand using Kleene 3-valued logic (true, false, null). |
| **`.any`** | Aggregation: Checks if any value in the group is truthy. |
| **`.anyNull`** | Aggregation: Checks if any value in the group is null. |
| **`.arccos`** | Computes the mathematical arccosine (inverse cosine) of the column values. |
| **`.arccosh`** | Computes the hyperbolic arccosine of the column values. |
| **`.arcsin`** | Computes the arcsine of the column values. |
| **`.arcsinh`** | Computes the hyperbolic arcsine of the column values. |
| **`.arctan`** | Computes the arctangent of the column values. |
| **`.arctan2`** | Computes the quadrant-aware arctangent of two values. |
| **`.arctanh`** | Computes the hyperbolic arctangent of the column values. |
| **`.argMax`** | Aggregation: Finds the index of the maximum value in the group. |
| **`.argMin`** | Aggregation: Finds the index of the minimum value in the group. |
| **`.between`** | Checks if values fall inside lower and upper boundaries. |
| **`.bitwiseAnd`** | Aggregation: Computes bitwise AND across all elements in the group. |
| **`.bitwiseOr`** | Aggregation: Computes bitwise OR across all elements in the group. |
| **`.bitwiseXor`** | Aggregation: Computes bitwise XOR across all elements in the group. |
| **`.cast`** | Coerces the column data type to another type. |
| **`.cbrt`** | Computes the cube root of the column values. |
| **`.ceil`** | Rounds column values up to the nearest integer. |
| **`.clip`** | Clamps column values between lower and upper numeric thresholds. |
| **`.copysign`** | Returns absolute value of expr with the sign of other. |
| **`.corr`** | Aggregation: Computes the Pearson correlation coefficient between this column and another column expression or numeric array. |
| **`.cos`** | Computes the cosine of the column values. |
| **`.cosh`** | Computes the hyperbolic cosine of the column values. |
| **`.cot`** | Computes the cotangent of the column values. |
| **`.count`** | Aggregation: Returns the count of records inside the group or column. |
| **`.cov`** | Aggregation: Computes the sample covariance between this column and another column expression or numeric array. |
| **`.cumCount`** | Window: Computes cumulative count. |
| **`.cumMax`** | Window: Computes cumulative maximum value. |
| **`.cumMin`** | Window: Computes cumulative minimum value. |
| **`.cumProd`** | Window: Computes cumulative product of values. |
| **`.cumSum`** | Window: Computes cumulative sum of values. |
| **`.degrees`** | Converts angles from radians to degrees. |
| **`.denseRank`** | Window: Computes dense rank (ranks without gaps) within group partition. |
| **`.div`** | Divides column values by a scalar or another column expression. |
| **`.dot`** | Aggregation: Computes the dot product between this column and another column expression, numeric scalar, or array. |
| **`.entropy`** | Aggregation: Computes the Shannon entropy of a column or group. |
| **`.eq`** | Boolean comparison: Returns true if column values match the specified value exactly under Kleene logic. |
| **`.eqMissing`** | Equivalence comparison that treats null and missing values as equal to each other. |
| **`.ewmKurt`** | Window: Computes exponentially weighted moving kurtosis. |
| **`.ewmMean`** | Window: Computes exponentially weighted moving average (mean). |
| **`.ewmSkew`** | Window: Computes exponentially weighted moving skewness. |
| **`.ewmStd`** | Window: Computes exponentially weighted moving standard deviation. |
| **`.ewmSum`** | Window: Computes exponentially weighted moving sum. |
| **`.ewmVar`** | Window: Computes exponentially weighted moving variance. |
| **`.exp`** | Computes natural exponent (e^x) of the column values. |
| **`.expm1`** | Computes e^x - 1 for each element in the column. |
| **`.fill`** | Replaces targeted values ("null", "nan", or "all") with a specified value or strategy. |
| **`.filter`** | Filters elements of the column expression where the predicate evaluates to truthy. |
| **`.first`** | Aggregation: Finds the first value in the group. |
| **`.floor`** | Rounds column values down to the nearest integer. |
| **`.floordiv`** | Performs integer division floor(x / y) on column values. |
| **`.ge`** | Boolean comparison: Returns true if greater than or equal to argument. |
| **`.gt`** | Boolean comparison: Returns true if column value is greater than argument. |
| **`.hypot`** | Computes the hypotenuse sqrt(x^2 + y^2) of two values. |
| **`.implode`** | Aggregation: Combines all values in the group into a single array/list cell. |
| **`.isClose`** | Determines if floating-point values are approximately equal within tolerances. |
| **`.isDuplicated`** | Checks if values occur more than once in the column. |
| **`.isFinite`** | Checks if values are finite numbers (not NaN or Infinity). |
| **`.isIn`** | Checks if column values are members of a specified array or list. |
| **`.isInfinite`** | Checks if values are positive or negative Infinity. |
| **`.isNan`** | Checks if values are NaN. |
| **`.isNDistinct`** | Checks if column values match the N-th distinct value by positive or negative index position. |
| **`.isNotNan`** | Checks if values are not NaN. |
| **`.isNotNull`** | Checks if column values are non-null and valid (not null, undefined, or missing). |
| **`.isNull`** | Checks if column values are null, undefined, or missing. |
| **`.isUnique`** | Checks if values occur exactly once in the column. |
| **`.kurtosis`** | Aggregation: Computes the kurtosis (peakedness/tailedness) of a numeric column. |
| **`.lag`** | Window: Shifts values down by offset, filling missing slots with default value. |
| **`.last`** | Aggregation: Finds the last value in the group. |
| **`.le`** | Boolean comparison: Returns true if less than or equal to argument. |
| **`.lead`** | Window: Shifts values up by offset, filling missing slots with default value. |
| **`.log`** | Computes the logarithm of positive values with a specified base. |
| **`.log1p`** | Computes natural logarithm of 1 + x. |
| **`.lt`** | Boolean comparison: Returns true if less than argument. |
| **`.max`** | Aggregation: Finds the maximum value in the group. |
| **`.maxBy`** | Aggregation: Finds the value in this column corresponding to the maximum value in the `by` expression. |
| **`.mean`** | Aggregation: Computes the arithmetic mean of elements in the group. |
| **`.median`** | Aggregation: Computes the 50th percentile median. |
| **`.min`** | Aggregation: Finds the minimum value in the group. |
| **`.minBy`** | Aggregation: Finds the value in this column corresponding to the minimum value in the `by` expression. |
| **`.mod`** | Computes modulo remainder (x % y) of column values. |
| **`.mode`** | Aggregation: Finds the statistical mode (most frequent value). |
| **`.mul`** | Multiplies column values by a scalar or another column expression. |
| **`.nanMax`** | Aggregation: Finds the maximum value in the group, taking NaN values into account (NaN propagates). |
| **`.nanMin`** | Aggregation: Finds the minimum value in the group, taking NaN values into account (NaN propagates). |
| **`.ne`** | Boolean comparison: Returns true if values do not match. |
| **`.negate`** | Negates column values (-x). |
| **`.neMissing`** | Difference check that treats null values as equal to each other. |
| **`.not`** | Logical negation. |
| **`.notIn`** | Checks if values are not elements of a specific array or set list. |
| **`.nullCount`** | Aggregation: Counts the number of null or missing records. |
| **`.nUnique`** | Aggregation: Computes number of unique elements. |
| **`.or`** | Logical OR check supporting Kleene logic. |
| **`.over`** | Executes a window aggregation partitioned by column keys. |
| **`.pow`** | Raises column values to the specified power. |
| **`.product`** | Aggregation: Computes the product of all elements in the group. |
| **`.quantile`** | Aggregation: Computes the specific quantile values (0.0 to 1.0). |
| **`.radians`** | Converts angles from degrees to radians. |
| **`.rand`** | Fills sequence with pseudo-random generated floats or integers. |
| **`.rank`** | Window: Computes rank within group partition. |
| **`.reverse`** | Reverses the order of values in the column. |
| **`.rolling`** | Window: Computes a rolling window reduction using a ColumnExpression or a custom callback function. |
| **`.rollingMax`** | Window: Computes rolling window maximum value. |
| **`.rollingMean`** | Window: Computes rolling window mean average. |
| **`.rollingMedian`** | Window: Computes rolling window median value. |
| **`.rollingMin`** | Window: Computes rolling window minimum value. |
| **`.rollingQuantile`** | Window: Computes rolling window quantile value. |
| **`.rollingRank`** | Window: Computes rolling window rank. |
| **`.rollingStd`** | Window: Computes rolling window standard deviation. |
| **`.rollingSum`** | Window: Computes rolling window sum. |
| **`.round`** | Rounds values to a specific scale of decimal digits. |
| **`.roundSigFigs`** | Rounds values to a specific number of significant figures. |
| **`.rowNumber`** | Window: Computes 1-indexed row number count within group partitions. |
| **`.shift`** | Shifts values by the given number of rows, filling newly introduced slots with null. Positive offsets shift values down (lag); negative offsets shift values up (lead). |
| **`.sign`** | Returns sign indicator of column values (-1, 0, or 1). |
| **`.sin`** | Computes the sine of the column values. |
| **`.sinh`** | Computes the hyperbolic sine of the column values. |
| **`.skew`** | Aggregation: Computes the sample skewness as the Fisher-Pearson coefficient of skewness. |
| **`.spearmanCorr`** | Aggregation: Computes the Spearman rank correlation coefficient. |
| **`.sqrt`** | Computes the square root of non-negative column values. |
| **`.std`** | Aggregation: Computes sample standard deviation. |
| **`.sub`** | Subtracts a scalar or another column expression. |
| **`.sum`** | Aggregation: Computes the sum of elements in the group. |
| **`.tan`** | Computes the tangent of the column values. |
| **`.tanh`** | Computes the hyperbolic tangent of the column values. |
| **`.trunc`** | Truncates fractional digits of column values. |
| **`.variance`** | Aggregation: Computes sample variance. |
| **`.wAvg`** | Aggregation: Computes weighted average. |
| **`.xor`** | Logical XOR check. |

### String Namespace (`.str`)

| Method | Description |
| :--- | :--- |
| **`.str.concat`** | Concatenates string elements with another string value or expression. |
| **`.str.contains`** | Checks if a string contains the search substring pattern (supports Regex). |
| **`.str.containsAny`** | Checks if a string contains any of the search patterns. |
| **`.str.countMatches`** | Counts occurrences of a substring or regular expression match in each string element. |
| **`.str.decode`** | Decodes hex or base64 encoded string column values into string. |
| **`.str.decodeUriComponent`** | Decodes Uniform Resource Identifier (URI) components. |
| **`.str.encode`** | Encodes string column values into hex or base64. |
| **`.str.encodeUriComponent`** | Encodes Uniform Resource Identifier (URI) components. |
| **`.str.endsWith`** | Checks if string ends with a suffix. |
| **`.str.escapeRegex`** | Escapes special regular expression characters in string elements. |
| **`.str.explode`** | Splits strings into lists of single characters. |
| **`.str.extract`** | Extracts a captured group from the first regex match. |
| **`.str.extractAll`** | Extracts all occurrences matching a regular expression pattern. |
| **`.str.extractGroups`** | Extracts all captured groups from the first regex match into a structured object (struct). |
| **`.str.extractMany`** | Extracts the first regex match for each pattern in a list of patterns. |
| **`.str.find`** | Return the byte offset of the first substring matching a pattern. Returns null if pattern is not found. |
| **`.str.findMany`** | Return the starting byte offset of each match for multiple patterns. |
| **`.str.head`** | Extracts the first n characters of each string element. |
| **`.str.join`** | Joins a list of string elements into a single string using a delimiter. Accepts `JoinArrayOptions` (`{ ignoreNulls, nullValue, prefix, suffix, limit, truncationMarker, valueFormatter }`). |
| **`.str.jsonDecode`** | Decodes JSON string elements into parsed objects or arrays. Reuses safeJsonParse utility. |
| **`.str.jsonPathMatch`** | Extracts fields or array elements from JSON strings using JSONPath syntax. |
| **`.str.lenBytes`** | Returns string length in UTF-8 encoded bytes. |
| **`.str.lenChars`** | Returns string length in character count. |
| **`.str.normalize`** | Normalizes Unicode strings using standard normalization forms (NFC, NFD, NFKC, NFKD). |
| **`.str.padEnd`** | Pads end of strings to specified width. |
| **`.str.padStart`** | Pads start of strings to specified width. |
| **`.str.replace`** | Replaces the first occurrence matching a string pattern. |
| **`.str.replaceAll`** | Replaces all occurrences matching a string pattern or global regular expression. |
| **`.str.replaceMany`** | Replaces multiple string patterns simultaneously or sequentially with their respective replacements. Matches Polars `.str.replaceMany()` behavior, accepting pattern/replacement arrays or a pattern-to-replacement map dictionary. |
| **`.str.reverse`** | Reverses characters in each string element. |
| **`.str.slice`** | Extracts a substring slice using start offset and length. |
| **`.str.split`** | Splits strings into lists by delimiter with optional limit and exact padding. |
| **`.str.startsWith`** | Checks if string starts with a prefix. |
| **`.str.stripPrefix`** | Strips matching prefix substring from start of string. |
| **`.str.stripSuffix`** | Strips matching suffix substring from end of string. |
| **`.str.strptime`** | Parses date/time string into Datetime. |
| **`.str.tail`** | Extracts the last n characters of each string element. |
| **`.str.toCamelCase`** | Converts string casing to camelCase. |
| **`.str.toDate`** | Parses string into Date object. |
| **`.str.toDatetime`** | Parses string into Datetime value. |
| **`.str.toDecimal`** | Converts string into numeric decimal representation. |
| **`.str.toInteger`** | Parses string into integer number. |
| **`.str.toKebabCase`** | Converts string casing to kebab-case. |
| **`.str.toLowerCase`** | Converts all string elements in the column to lowercase. |
| **`.str.toPascalCase`** | Converts string casing to PascalCase. |
| **`.str.toSnakeCase`** | Converts string casing to snake_case. |
| **`.str.toTime`** | Parses string into time component representation. |
| **`.str.toTitleCase`** | Converts string casing to Title Case. |
| **`.str.toUpperCase`** | Converts all string elements in the column to uppercase. |
| **`.str.trim`** | Trims leading and trailing characters (whitespace by default) from each string element. |

### Temporal Namespace (`.dt`)

| Method | Description |
| :--- | :--- |
| **`.dt.castTimeUnit`** | Casts the schema time unit of a Datetime column (`"ms"`, `"us"`, `"ns"`). This is a metadata-only operation — underlying millisecond Date timestamps are preserved. |
| **`.dt.century`** | Extracts the 1-indexed century component (e.g. 21 for 2026) from a Datetime column. |
| **`.dt.convertTimeZone`** | Converts a Datetime column to a different IANA timezone. Preserves the exact UTC epoch instant while changing the timezone label, affecting how local wall-clock component extractors (`hour()`, `day()`, etc.) and `strftime` interpret values. Requires the column to already be timezone-aware; use `replace({ timeZone })` to assign a timezone to a naive column first. |
| **`.dt.date`** | Extracts the Date object component from a Datetime column, truncating time to 00:00:00.000 UTC. |
| **`.dt.day`** | Extracts the calendar day component (1-31) from a Datetime column. |
| **`.dt.daysInMonth`** | Extracts the total number of days in the month (28-31) for each Datetime value. |
| **`.dt.hour`** | Extracts the local hour component (0-23) from a Datetime column. |
| **`.dt.isBusinessDay`** | Evaluates whether each Datetime value falls on a business day. Supports custom weekend day definitions and holiday arrays or timestamp sets. |
| **`.dt.isLeapYear`** | Checks if the calendar year of a Datetime value is a leap year (366 days). |
| **`.dt.isoYear`** | Extracts the ISO 8601 week-numbering year from a Datetime column. |
| **`.dt.microsecond`** | Extracts the microsecond component (0-999,000) scaled from Datetime millisecond precision. |
| **`.dt.millennium`** | Extracts the 1-indexed millennium component index (e.g. 3 for the year 2026) from a Datetime column. |
| **`.dt.millisecond`** | Extracts the millisecond component (0-999) from a Datetime column. |
| **`.dt.minute`** | Extracts the minute component (0-59) from a Datetime column. |
| **`.dt.month`** | Extracts the calendar month component (1-12) from a Datetime column. |
| **`.dt.monthEnd`** | Returns a Datetime column shifted to the last calendar day of the month at 00:00:00.000 UTC. |
| **`.dt.monthStart`** | Returns a Datetime column shifted to the first calendar day of the month at 00:00:00.000 UTC. |
| **`.dt.nanosecond`** | Extracts the nanosecond component (0-999,000,000) scaled from Datetime millisecond precision. |
| **`.dt.offsetDay`** | Offsets a Datetime column by N calendar days (numeric constant, column reference, or expression). Reuses $df.duration({ days: n }) and expression addition math under the hood. |
| **`.dt.ordinalDay`** | Extracts the day of the year (1-366) from a Datetime column. |
| **`.dt.quarter`** | Extracts the calendar quarter of the year (1-4) from a Datetime column. |
| **`.dt.replace`** | Replaces specific date and time components (`year`, `month`, `day`, `hour`, `minute`, `second`, `ms`, `timeZone`) of a Datetime column. Unspecified components are preserved from the original value. When `timeZone` is provided in options, components are interpreted in that timezone. Note: `month` is 1-indexed (1 = January, 12 = December); `day` is 1-indexed (1-31). |
| **`.dt.second`** | Extracts the second component (0-59) from a Datetime column. |
| **`.dt.strftime`** | Formats Datetime values into custom formatted strings using strftime directive pattern tokens. Automatically applies the column's assigned timezone unless explicitly overridden in options. |
| **`.dt.time`** | Extracts the time component formatted string (`"HH:MM:SS.mmm"`) from a Datetime column. |
| **`.dt.timestamp`** | Returns the epoch duration timestamp offset in the specified time resolution unit. |
| **`.dt.totalDays`** | Converts a Duration value (in milliseconds) to total days count. |
| **`.dt.totalHours`** | Converts a Duration value (in milliseconds) to total hours count. |
| **`.dt.totalMicroseconds`** | Converts Duration to microsecond count. |
| **`.dt.totalMilliseconds`** | Converts Duration to millisecond count. |
| **`.dt.totalMinutes`** | Converts Duration to floating point minutes. |
| **`.dt.totalNanoseconds`** | Converts Duration to nanosecond count. |
| **`.dt.totalSeconds`** | Converts Duration to floating point seconds. |
| **`.dt.utcOffset`** | Returns the UTC offset of a timezone for a given Datetime value. Supports returning the total offset, the standard (base) offset, or just the daylight saving time component, in multiple output formats. |
| **`.dt.week`** | Extracts the ISO 8601 week number (1-53) from a Datetime column. |
| **`.dt.weekday`** | Extracts weekday component (1=Monday, 7=Sunday). |
| **`.dt.year`** | Extracts the year component from a Datetime column. |

### Array Namespace (`.arr`)

| Method | Description |
| :--- | :--- |
| **`.arr.agg`** | Applies an aggregation expression or element-wise calculation over each array cell. |
| **`.arr.all`** | Returns true if all items in nested list cells are truthy. |
| **`.arr.any`** | Returns true if any item in nested list cells is truthy. |
| **`.arr.argMax`** | Finds the index of the maximum value in each array. |
| **`.arr.argMin`** | Finds the index of the minimum value in each array. |
| **`.arr.contains`** | Checks if nested lists contain item. |
| **`.arr.containsAll`** | Checks if nested lists contain all elements in items. |
| **`.arr.containsAny`** | Checks if nested lists contain any element in items. |
| **`.arr.countMatches`** | Counts occurrence frequency of item inside nested lists. |
| **`.arr.eval`** | Evaluates subExpr element-wise across array lists. |
| **`.arr.explode`** | Expands lists into row-wise elements and produces an index mapping for DataFrame unnesting. |
| **`.arr.filter`** | Filters elements of list columns matching a boolean sub-expression. |
| **`.arr.first`** | Returns the first element of each list. |
| **`.arr.gather`** | Gathers specific indices from each nested list. |
| **`.arr.gatherEvery`** | Gather element slices with custom steps. |
| **`.arr.get`** | Extracts a single list element by its index position. |
| **`.arr.join`** | Joins elements of list columns into a single string column. |
| **`.arr.last`** | Returns the last element of each list. |
| **`.arr.len`** | Returns the length of each list inside the column cell. |
| **`.arr.max`** | Returns the maximum value of elements inside each list. |
| **`.arr.mean`** | Returns average of elements inside each list. |
| **`.arr.median`** | Returns statistical median inside each list. |
| **`.arr.min`** | Returns minimum of elements inside each list. |
| **`.arr.mode`** | Returns the mode value inside each list. |
| **`.arr.nUnique`** | Returns the unique count of elements inside each list. |
| **`.arr.reverse`** | Reverses elements of list columns. |
| **`.arr.shift`** | Shifts elements of list columns by N offsets. |
| **`.arr.slice`** | Slices nested list arrays. |
| **`.arr.sort`** | Sorts elements inside each list. |
| **`.arr.splice`** | Splices elements in list cells. |
| **`.arr.std`** | Returns sample standard deviation of elements inside each list. |
| **`.arr.sum`** | Returns sum of elements inside each list. |
| **`.arr.toStruct`** | Converts list column elements to struct columns. |
| **`.arr.unique`** | Returns each list with unique elements only. |
| **`.arr.variance`** | Returns sample variance of elements inside each list. |

### Struct Namespace (`.struct`)

| Method | Description |
| :--- | :--- |
| **`.struct.field`** | Extracts a sub-field property value from nested objects/struct columns. |
| **`.struct.renameFields`** | Renames existing field keys inside structured object columns. |
| **`.struct.unnest`** | Expands nested struct attributes into distinct columns in the DataFrame schema. |
| **`.struct.withFields`** | Inserts or updates fields inside structured object columns. |


---


## License

`df-script` is open-source software licensed under the [MIT License](LICENSE).
