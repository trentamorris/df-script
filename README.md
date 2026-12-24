# df-script

> A ~43 kB, zero-dependency, vectorized TypeScript/JavaScript DataFrame engine with 350+ Polars-inspired operations.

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

**df-script** is a ~43 kB, **zero-dependency**, **vectorized** DataFrame engine with 350+ operations for **TypeScript** and **JavaScript**.

Heavily inspired by modern columnar engines like **Polars** and **Pandas**, `df-script` brings declarative, high-performance data transformations directly to modern JavaScript and TypeScript environments. Easily execute complex multi-column groupings, relational joins, windowed rolling statistics, string parsing, temporal conversions, and nested structs with a fluent, expressive API and zero external dependencies.


---


## Why df-script?

For most web applications, performing complex data transformations requires maintaining a dedicated backend service. Suddenly, an otherwise straightforward application introduces deployment pipelines, network latency, serialization bottlenecks, asynchronous state management, and ongoing cloud hosting bills, all just to run operations modern client CPUs can perform in milliseconds.

I know what you're thinking: why not just use existing engines like Polars or DuckDB? While both are phenomenal analytical engines, `nodejs-polars` relies on native Node.js binaries (ruling out browsers and standard edge runtimes), and `@duckdb/duckdb-wasm` ships multi-megabyte WebAssembly bundles with heavy worker setup, far too much weight for client-side web apps or lightweight edge functions.

Meanwhile, existing JS/TS DataFrame libraries like `arquero`, `danfojs`, `data-forge`, and `dataframe-js` lack strict schema-aware typing, rely on external dependencies, lean heavily on per-row callbacks (`d => ...`) instead of vectorized expressions, and offer a much smaller API surface:

| Package               | Version          | Browser / Edge | TypeScript | Minified + Gzipped        | Dependencies                 |
| :-------------------- | :--------------: | :------------: | :--------: | :-----------------------: | :--------------------------- |
| **`df-script`**       | `2.6.0`          | Yes            | Yes        | **41.9 kB**               | 0                            |
| `arquero`             | `8.0.3`          | Yes            | Yes        | 74.8 kB                   | 2                            |
| `danfojs`             | `1.2.0`          | Yes            | Yes        | 1,671.7 kB                | 6 (`@tensorflow/tfjs`, etc.) |
| `data-forge`          | `1.10.5`         | Yes            | Yes        | 45.9 kB                   | 7                            |
| `dataframe-js`        | `1.4.4`          | Yes            | No         | 42.6 kB                   | 4                            |
| `nodejs-polars`       | `0.26.2`         | No             | Yes        | 25.1 kB (+ native binary) | 0 (native Rust binary)       |
| `@duckdb/duckdb-wasm` | `1.33.1-dev57.0` | Yes            | Yes        | 44.3 kB (+ WASM)          | 2 (+ `.wasm` binary)         |

That leaves the rest of us with what previously felt like the only viable alternative: hand-writing custom functions or native chains of `.map()`, `.filter()`, and `.reduce()` to transform data directly in the browser. These chained operations repeatedly traverse the dataset and flood memory with intermediate objects, degrading performance and freezing the UI. Worse, what starts as a simple utility quickly devolves into hundreds of lines of fragile boilerplate once real-world edge cases surface:

- **Composite Keys**: Hashing multi-column keys without collisions, distinguishing string `"null"` from literal `null` and `undefined`, maintaining deterministic order, and handling sparse indices.
- **Relational Joins**: Reliable outer joins without silent truncation, resolving column name collisions with automatic suffixing, and aligning time-series with as-of nearest matches.
- **Windowing & Rolling Metrics**: Managing sliding window boundaries, min-sample thresholds, cumulative accumulators, and lead/lag offsets without unbounded memory growth.
- **Numeric Integrity**: Eliminating silent precision loss from floating-point drift, `NaN` contagion, `-0` vs `+0`, integer overflows, and `BigInt` cross-type operations.
- **Date & String Edge Cases**: Handling timezone offsets across client environments, ISO/RFC parsing variations, regex escaping, and Unicode surrogate pairs.

**`df-script` changes this equation entirely.** It introduces a ~43 kB, zero-dependency, vectorized, column-oriented DataFrame engine constructed specifically to enable complex chained data transformations directly in the browser with zero network latency and no server maintenance. By avoiding high-level array iterators like `.map()` and `.reduce()` in favor of contiguous columnar loops, `df-script` drastically cuts intermediate object allocations to reduce garbage collection pressure. Every function is backed by a dedicated 1:1 test suite covering hundreds of extreme edge cases, so you never have to hand-roll fragile data logic again.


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

Or import directly in the browser via CDN (no build step):

```javascript
import { $df } from "https://cdn.jsdelivr.net/npm/df-script/+esm";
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
| **`$df.Datetime`** | Temporal `Date` timestamp representation with millisecond precision. |
| **`$df.Time`** | Time-of-day representation (`"HH:MM:SS"` strings). |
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

<details>
<summary><strong>View all <code>$df</code> functions</strong> (16)</summary>

| Function | Description |
| :--- | :--- |
| [**`$df.all`**](https://df-script.js.org/docs/$df.all) | Creates an expression targeting all columns in the DataFrame. |
| [**`$df.coalesce`**](https://df-script.js.org/docs/$df.coalesce) | Returns the first non-null value among the specified expressions. |
| [**`$df.col`**](https://df-script.js.org/docs/$df.col) | Creates a column expression referencing one or more columns by name, regular expression, or data type. |
| [**`$df.concat`**](https://df-script.js.org/docs/$df.concat) | Concatenates items vertically, horizontally, or diagonally. |
| [**`$df.dataFrame`**](https://df-script.js.org/docs/$df.dataFrame) | Constructs a new DataFrame from an array of row records or a column dictionary. |
| [**`$df.duration`**](https://df-script.js.org/docs/$df.duration) | Constructs a Duration expression column from numeric values, string intervals, column references, or expressions. |
| [**`$df.element`**](https://df-script.js.org/docs/$df.element) | Creates an expression referencing the current element(s) of an array during evaluation. Primarily used inside array operations like `filter`, `map`, or `eval`. |
| [**`$df.exclude`**](https://df-script.js.org/docs/$df.exclude) | Creates an expression targeting all columns except the specified ones. |
| [**`$df.horizontal`**](https://df-script.js.org/docs/$df.horizontal) | Combines multiple columns or expressions horizontally into an array per row, allowing expression evaluation with `.eval($df.element()...)`, direct horizontal aggregations (`.sum()`, `.min()`, `.max()`, `.mean()`), or `.arr` operations across columns. |
| [**`$df.implode`**](https://df-script.js.org/docs/$df.implode) | Aggregates values of a column into a list within each group. |
| [**`$df.lit`**](https://df-script.js.org/docs/$df.lit) | Creates a literal column expression that repeats the given value for all rows. |
| [**`$df.readCsv`**](https://df-script.js.org/docs/$df.readCsv) | Reads a CSV string and constructs a DataFrame. Automatically infers column data types unless an explicit schema is provided. |
| [**`$df.readJson`**](https://df-script.js.org/docs/$df.readJson) | Parses JSON content (JSON or NDJSON) and loads it into a new DataFrame. |
| [**`$df.seqRange`**](https://df-script.js.org/docs/$df.seqRange) | Creates a column expression that generates a range of values. If mode is "cumulative" (default) or "independent", it generates a sequence. If mode is "constant", it repeats the given value. |
| [**`$df.struct`**](https://df-script.js.org/docs/$df.struct) | Packages multiple expressions into a structured object column. |
| [**`$df.when`**](https://df-script.js.org/docs/$df.when) | Provides conditional branch evaluations inside column expressions. |

</details>


---


## DataFrame Operations

All operations and getters on `DataFrame` in alphabetical order:

<details>
<summary><strong>View all <code>DataFrame</code> methods &amp; properties</strong> (43)</summary>

| Method / Property | Description |
| :--- | :--- |
| [**`.cast`**](https://df-script.js.org/docs/DataFrame.cast) | Casts columns in the DataFrame to the specified data type(s). |
| [**`.clone`**](https://df-script.js.org/docs/DataFrame.clone) | Creates a deep copy of the current DataFrame instance, duplicating all underlying column data arrays and schema metadata. Modifying columns or values in the cloned DataFrame will not mutate the original. |
| [**`.columns`**](https://df-script.js.org/docs/DataFrame.columns) | Gets array of column names in the DataFrame. |
| [**`.concat`**](https://df-script.js.org/docs/DataFrame.concat) | Concatenates items vertically, horizontally, or diagonally. |
| [**`.drop`**](https://df-script.js.org/docs/DataFrame.drop) | Drops specified columns from the DataFrame. |
| [**`.dropNulls`**](https://df-script.js.org/docs/DataFrame.dropNulls) | Drops rows with null or undefined values. |
| [**`.dtypes`**](https://df-script.js.org/docs/DataFrame.dtypes) | Gets array of registered column DataTypes matching current schema order. |
| [**`.equals`**](https://df-script.js.org/docs/DataFrame.equals) | Compares this DataFrame with another for equality. Checks shape, column names, column order, schemas, and row values. |
| [**`.explode`**](https://df-script.js.org/docs/DataFrame.explode) | Explodes an array column into multiple rows, replicating non-target row attributes. |
| [**`.fill`**](https://df-script.js.org/docs/DataFrame.fill) | Fills targeted values ("null", "nan", "all", or a specific scalar) across columns using a replacement value or statistical strategy. |
| [**`.filter`**](https://df-script.js.org/docs/DataFrame.filter) | Filters rows matching boolean column expressions or predicate callbacks. |
| [**`.groupBy`**](https://df-script.js.org/docs/DataFrame.groupBy) | Groups rows by key columns or column expressions to prepare for aggregations. |
| [**`.groupByDynamic`**](https://df-script.js.org/docs/DataFrame.groupByDynamic) | Groups dynamically based on a time or integer index column over sliding / stepping windows. |
| [**`.height`**](https://df-script.js.org/docs/DataFrame.height) | Gets height (total row count) of the DataFrame. |
| [**`.insertColumn`**](https://df-script.js.org/docs/DataFrame.insertColumn) | Inserts a new column at a specific ordinal index position. |
| [**`.item`**](https://df-script.js.org/docs/DataFrame.item) | Retrieves a single scalar cell value by row and column position or name. |
| [**`.iterColumns`**](https://df-script.js.org/docs/DataFrame.iterColumns) | Yields a generator iterating over raw column arrays. |
| [**`.iterRows`**](https://df-script.js.org/docs/DataFrame.iterRows) | Yields a generator iterating over rows as tuples or named objects. |
| [**`.join`**](https://df-script.js.org/docs/DataFrame.join) | Joins two DataFrames on key columns using a specified join strategy. |
| [**`.joinAsof`**](https://df-script.js.org/docs/DataFrame.joinAsof) | Performs an asof (as-of) join for inexact matching on ordered numeric or temporal key columns. |
| [**`.joinWhere`**](https://df-script.js.org/docs/DataFrame.joinWhere) | Joins two DataFrames based on arbitrary expression predicates (non-equi joins). |
| [**`.limit`**](https://df-script.js.org/docs/DataFrame.limit) | Limits the output to N rows starting from offset. |
| [**`.partitionBy`**](https://df-script.js.org/docs/DataFrame.partitionBy) | Splits a DataFrame into sub-DataFrames partitioned by column names or expressions (reusing `.over()` partition semantics). |
| [**`.pivot`**](https://df-script.js.org/docs/DataFrame.pivot) | Pivots columns from long format to a wide datagrid structure. |
| [**`.rename`**](https://df-script.js.org/docs/DataFrame.rename) | Renames columns based on a key-value mapping dictionary. |
| [**`.reverse`**](https://df-script.js.org/docs/DataFrame.reverse) | Reverses the row ordering of the DataFrame. |
| [**`.schema`**](https://df-script.js.org/docs/DataFrame.schema) | Gets current DataFrameSchema dictionary mapping column names to DataType. |
| [**`.select`**](https://df-script.js.org/docs/DataFrame.select) | Selects specific columns or evaluates column expressions. |
| [**`.shape`**](https://df-script.js.org/docs/DataFrame.shape) | Gets DataFrame dimensions as [height, width] tuple. |
| [**`.slice`**](https://df-script.js.org/docs/DataFrame.slice) | Slices a subset range of rows between start and end index. |
| [**`.sort`**](https://df-script.js.org/docs/DataFrame.sort) | Sorts DataFrame rows by one or more column expressions or custom sorters. |
| [**`.toArray`**](https://df-script.js.org/docs/DataFrame.toArray) | Evaluates a column expression or retrieves column values as a raw JavaScript array. |
| [**`.toDict`**](https://df-script.js.org/docs/DataFrame.toDict) | Converts columns into a JavaScript dictionary mapping column keys to raw arrays. |
| [**`.toDicts`**](https://df-script.js.org/docs/DataFrame.toDicts) | Converts rows into an array of JavaScript objects. |
| [**`.transpose`**](https://df-script.js.org/docs/DataFrame.transpose) | Transposes rows into columns and columns into rows. |
| [**`.unique`**](https://df-script.js.org/docs/DataFrame.unique) | Filters distinct unique rows matching target key columns. |
| [**`.unpivot`**](https://df-script.js.org/docs/DataFrame.unpivot) | Unpivots a wide DataFrame into a long format structure. |
| [**`.unstack`**](https://df-script.js.org/docs/DataFrame.unstack) | Unstacks selected columns into multiple wide columns of size `step`. Reshapes data from long to wide format without aggregation. |
| [**`.width`**](https://df-script.js.org/docs/DataFrame.width) | Gets width (total column count) of the DataFrame. |
| [**`.withColumns`**](https://df-script.js.org/docs/DataFrame.withColumns) | Adds new columns or updates existing ones using column expressions. |
| [**`.withRowIndex`**](https://df-script.js.org/docs/DataFrame.withRowIndex) | Appends an incremental index column. |
| [**`.writeCsv`**](https://df-script.js.org/docs/DataFrame.writeCsv) | Writes DataFrame to CSV format string or file/stream target. |
| [**`.writeJson`**](https://df-script.js.org/docs/DataFrame.writeJson) | Writes DataFrame rows to JSON format string or file/stream target. |

</details>



---


## Column Expressions

All column expressions inherit from `ColumnExpr` / `ExprBase` and support fluent chaining.

### Standard Expressions

<details>
<summary><strong>View all <code>StandardExpr</code> methods</strong> (134)</summary>

| Method | Description |
| :--- | :--- |
| [**`.abs`**](https://df-script.js.org/docs/StandardExpr.abs) | Computes the absolute value of the column values. |
| [**`.add`**](https://df-script.js.org/docs/StandardExpr.add) | Adds a scalar value or another column expression. |
| [**`.alias`**](https://df-script.js.org/docs/StandardExpr.alias) | Renames the output expression column key. |
| [**`.all`**](https://df-script.js.org/docs/StandardExpr.all) | Aggregation: Returns true if all values in the group are truthy. |
| [**`.allNull`**](https://df-script.js.org/docs/StandardExpr.allNull) | Aggregation: Checks if all values in the group are null. |
| [**`.and`**](https://df-script.js.org/docs/StandardExpr.and) | Performs an element-wise logical AND operation between the column and another operand using Kleene 3-valued logic (true, false, null). |
| [**`.any`**](https://df-script.js.org/docs/StandardExpr.any) | Aggregation: Checks if any value in the group is truthy. |
| [**`.anyNull`**](https://df-script.js.org/docs/StandardExpr.anyNull) | Aggregation: Checks if any value in the group is null. |
| [**`.arccos`**](https://df-script.js.org/docs/StandardExpr.arccos) | Computes the mathematical arccosine (inverse cosine) of the column values. |
| [**`.arccosh`**](https://df-script.js.org/docs/StandardExpr.arccosh) | Computes the hyperbolic arccosine of the column values. |
| [**`.arcsin`**](https://df-script.js.org/docs/StandardExpr.arcsin) | Computes the arcsine of the column values. |
| [**`.arcsinh`**](https://df-script.js.org/docs/StandardExpr.arcsinh) | Computes the hyperbolic arcsine of the column values. |
| [**`.arctan`**](https://df-script.js.org/docs/StandardExpr.arctan) | Computes the arctangent of the column values. |
| [**`.arctan2`**](https://df-script.js.org/docs/StandardExpr.arctan2) | Computes the quadrant-aware arctangent of two values. |
| [**`.arctanh`**](https://df-script.js.org/docs/StandardExpr.arctanh) | Computes the hyperbolic arctangent of the column values. |
| [**`.argMax`**](https://df-script.js.org/docs/StandardExpr.argMax) | Aggregation: Finds the index of the maximum value in the group. |
| [**`.argMin`**](https://df-script.js.org/docs/StandardExpr.argMin) | Aggregation: Finds the index of the minimum value in the group. |
| [**`.between`**](https://df-script.js.org/docs/StandardExpr.between) | Checks if values fall inside lower and upper boundaries. |
| [**`.bitwiseAnd`**](https://df-script.js.org/docs/StandardExpr.bitwiseAnd) | Aggregation: Computes bitwise AND across all elements in the group. |
| [**`.bitwiseOr`**](https://df-script.js.org/docs/StandardExpr.bitwiseOr) | Aggregation: Computes bitwise OR across all elements in the group. |
| [**`.bitwiseXor`**](https://df-script.js.org/docs/StandardExpr.bitwiseXor) | Aggregation: Computes bitwise XOR across all elements in the group. |
| [**`.cast`**](https://df-script.js.org/docs/StandardExpr.cast) | Coerces the column data type to another type. |
| [**`.cbrt`**](https://df-script.js.org/docs/StandardExpr.cbrt) | Computes the cube root of the column values. |
| [**`.ceil`**](https://df-script.js.org/docs/StandardExpr.ceil) | Rounds column values up to the nearest integer. |
| [**`.clip`**](https://df-script.js.org/docs/StandardExpr.clip) | Clamps column values between lower and upper numeric thresholds. |
| [**`.copysign`**](https://df-script.js.org/docs/StandardExpr.copysign) | Returns absolute value of expr with the sign of other. |
| [**`.corr`**](https://df-script.js.org/docs/StandardExpr.corr) | Aggregation: Computes the Pearson correlation coefficient between this column and another column expression or numeric array. |
| [**`.cos`**](https://df-script.js.org/docs/StandardExpr.cos) | Computes the cosine of the column values. |
| [**`.cosh`**](https://df-script.js.org/docs/StandardExpr.cosh) | Computes the hyperbolic cosine of the column values. |
| [**`.cot`**](https://df-script.js.org/docs/StandardExpr.cot) | Computes the cotangent of the column values. |
| [**`.count`**](https://df-script.js.org/docs/StandardExpr.count) | Aggregation: Returns the count of records inside the group or column. |
| [**`.cov`**](https://df-script.js.org/docs/StandardExpr.cov) | Aggregation: Computes the sample covariance between this column and another column expression or numeric array. |
| [**`.cumCount`**](https://df-script.js.org/docs/StandardExpr.cumCount) | Window: Computes cumulative count. |
| [**`.cumMax`**](https://df-script.js.org/docs/StandardExpr.cumMax) | Window: Computes cumulative maximum value. |
| [**`.cumMin`**](https://df-script.js.org/docs/StandardExpr.cumMin) | Window: Computes cumulative minimum value. |
| [**`.cumProd`**](https://df-script.js.org/docs/StandardExpr.cumProd) | Window: Computes cumulative product of values. |
| [**`.cumSum`**](https://df-script.js.org/docs/StandardExpr.cumSum) | Window: Computes cumulative sum of values. |
| [**`.degrees`**](https://df-script.js.org/docs/StandardExpr.degrees) | Converts angles from radians to degrees. |
| [**`.div`**](https://df-script.js.org/docs/StandardExpr.div) | Divides column values by a scalar or another column expression. |
| [**`.dot`**](https://df-script.js.org/docs/StandardExpr.dot) | Aggregation: Computes the dot product between this column and another column expression, numeric scalar, or array. |
| [**`.entropy`**](https://df-script.js.org/docs/StandardExpr.entropy) | Aggregation: Computes the Shannon entropy of a column or group. |
| [**`.eq`**](https://df-script.js.org/docs/StandardExpr.eq) | Boolean comparison: Returns true if column values match the specified value exactly under Kleene logic. |
| [**`.eqMissing`**](https://df-script.js.org/docs/StandardExpr.eqMissing) | Equivalence comparison that treats null and missing values as equal to each other. |
| [**`.ewmKurt`**](https://df-script.js.org/docs/StandardExpr.ewmKurt) | Window: Computes exponentially weighted moving kurtosis. |
| [**`.ewmMean`**](https://df-script.js.org/docs/StandardExpr.ewmMean) | Window: Computes exponentially weighted moving average (mean). |
| [**`.ewmSkew`**](https://df-script.js.org/docs/StandardExpr.ewmSkew) | Window: Computes exponentially weighted moving skewness. |
| [**`.ewmStd`**](https://df-script.js.org/docs/StandardExpr.ewmStd) | Window: Computes exponentially weighted moving standard deviation. |
| [**`.ewmSum`**](https://df-script.js.org/docs/StandardExpr.ewmSum) | Window: Computes exponentially weighted moving sum. |
| [**`.ewmVariance`**](https://df-script.js.org/docs/StandardExpr.ewmVariance) | Window: Computes exponentially weighted moving variance. |
| [**`.exp`**](https://df-script.js.org/docs/StandardExpr.exp) | Computes natural exponent (e^x) of the column values. |
| [**`.expm1`**](https://df-script.js.org/docs/StandardExpr.expm1) | Computes e^x - 1 for each element in the column. |
| [**`.fill`**](https://df-script.js.org/docs/StandardExpr.fill) | Replaces targeted values ("null", "nan", or "all") with a specified value or strategy. |
| [**`.filter`**](https://df-script.js.org/docs/StandardExpr.filter) | Filters elements of the column expression where the predicate evaluates to truthy. |
| [**`.first`**](https://df-script.js.org/docs/StandardExpr.first) | Aggregation: Finds the first value in the group. |
| [**`.floor`**](https://df-script.js.org/docs/StandardExpr.floor) | Rounds column values down to the nearest integer. |
| [**`.floordiv`**](https://df-script.js.org/docs/StandardExpr.floordiv) | Performs integer division floor(x / y) on column values. |
| [**`.ge`**](https://df-script.js.org/docs/StandardExpr.ge) | Boolean comparison: Returns true if greater than or equal to argument. |
| [**`.gt`**](https://df-script.js.org/docs/StandardExpr.gt) | Boolean comparison: Returns true if column value is greater than argument. |
| [**`.hypot`**](https://df-script.js.org/docs/StandardExpr.hypot) | Computes the hypotenuse sqrt(x^2 + y^2) of two values. |
| [**`.implode`**](https://df-script.js.org/docs/StandardExpr.implode) | Aggregation: Combines all values in the group into a single array/list cell. |
| [**`.isClose`**](https://df-script.js.org/docs/StandardExpr.isClose) | Determines if floating-point values are approximately equal within tolerances. |
| [**`.isDuplicated`**](https://df-script.js.org/docs/StandardExpr.isDuplicated) | Checks if values occur more than once in the column. |
| [**`.isFinite`**](https://df-script.js.org/docs/StandardExpr.isFinite) | Checks if values are finite numbers (not NaN or Infinity). |
| [**`.isIn`**](https://df-script.js.org/docs/StandardExpr.isIn) | Checks if column values are members of a specified array or list. |
| [**`.isInfinite`**](https://df-script.js.org/docs/StandardExpr.isInfinite) | Checks if values are positive or negative Infinity. |
| [**`.isNan`**](https://df-script.js.org/docs/StandardExpr.isNan) | Checks if values are NaN. |
| [**`.isNDistinct`**](https://df-script.js.org/docs/StandardExpr.isNDistinct) | Checks if column values match the N-th distinct value by positive or negative index position. |
| [**`.isNotNan`**](https://df-script.js.org/docs/StandardExpr.isNotNan) | Checks if values are not NaN. |
| [**`.isNotNull`**](https://df-script.js.org/docs/StandardExpr.isNotNull) | Checks if column values are non-null and valid (not null, undefined, or missing). |
| [**`.isNull`**](https://df-script.js.org/docs/StandardExpr.isNull) | Checks if column values are null, undefined, or missing. |
| [**`.isUnique`**](https://df-script.js.org/docs/StandardExpr.isUnique) | Checks if values occur exactly once in the column. |
| [**`.kurtosis`**](https://df-script.js.org/docs/StandardExpr.kurtosis) | Aggregation: Computes the kurtosis (peakedness/tailedness) of a numeric column. |
| [**`.lag`**](https://df-script.js.org/docs/StandardExpr.lag) | Window: Shifts values down by offset, filling missing slots with default value. |
| [**`.last`**](https://df-script.js.org/docs/StandardExpr.last) | Aggregation: Finds the last value in the group. |
| [**`.le`**](https://df-script.js.org/docs/StandardExpr.le) | Boolean comparison: Returns true if less than or equal to argument. |
| [**`.lead`**](https://df-script.js.org/docs/StandardExpr.lead) | Window: Shifts values up by offset, filling missing slots with default value. |
| [**`.log`**](https://df-script.js.org/docs/StandardExpr.log) | Computes the logarithm of positive values with a specified base. |
| [**`.log1p`**](https://df-script.js.org/docs/StandardExpr.log1p) | Computes natural logarithm of 1 + x. |
| [**`.lt`**](https://df-script.js.org/docs/StandardExpr.lt) | Boolean comparison: Returns true if less than argument. |
| [**`.max`**](https://df-script.js.org/docs/StandardExpr.max) | Aggregation: Finds the maximum value in the group. |
| [**`.maxBy`**](https://df-script.js.org/docs/StandardExpr.maxBy) | Aggregation: Finds the value in this column corresponding to the maximum value in the `by` expression. |
| [**`.mean`**](https://df-script.js.org/docs/StandardExpr.mean) | Aggregation: Computes the arithmetic mean of elements in the group. |
| [**`.median`**](https://df-script.js.org/docs/StandardExpr.median) | Aggregation: Computes the 50th percentile median. |
| [**`.min`**](https://df-script.js.org/docs/StandardExpr.min) | Aggregation: Finds the minimum value in the group. |
| [**`.minBy`**](https://df-script.js.org/docs/StandardExpr.minBy) | Aggregation: Finds the value in this column corresponding to the minimum value in the `by` expression. |
| [**`.mod`**](https://df-script.js.org/docs/StandardExpr.mod) | Computes modulo remainder (x % y) of column values. |
| [**`.mode`**](https://df-script.js.org/docs/StandardExpr.mode) | Aggregation: Finds the statistical mode (most frequent value). |
| [**`.mul`**](https://df-script.js.org/docs/StandardExpr.mul) | Multiplies column values by a scalar or another column expression. |
| [**`.nanMax`**](https://df-script.js.org/docs/StandardExpr.nanMax) | Aggregation: Finds the maximum value in the group, taking NaN values into account (NaN propagates). |
| [**`.nanMin`**](https://df-script.js.org/docs/StandardExpr.nanMin) | Aggregation: Finds the minimum value in the group, taking NaN values into account (NaN propagates). |
| [**`.ne`**](https://df-script.js.org/docs/StandardExpr.ne) | Boolean comparison: Returns true if values do not match. |
| [**`.negate`**](https://df-script.js.org/docs/StandardExpr.negate) | Negates column values (-x). |
| [**`.neMissing`**](https://df-script.js.org/docs/StandardExpr.neMissing) | Difference check that treats null values as equal to each other. |
| [**`.not`**](https://df-script.js.org/docs/StandardExpr.not) | Logical negation. |
| [**`.notIn`**](https://df-script.js.org/docs/StandardExpr.notIn) | Checks if values are not elements of a specific array or set list. |
| [**`.nullCount`**](https://df-script.js.org/docs/StandardExpr.nullCount) | Aggregation: Counts the number of null or missing records. |
| [**`.nUnique`**](https://df-script.js.org/docs/StandardExpr.nUnique) | Aggregation: Computes number of unique elements. |
| [**`.or`**](https://df-script.js.org/docs/StandardExpr.or) | Logical OR check supporting Kleene logic. |
| [**`.over`**](https://df-script.js.org/docs/StandardExpr.over) | Executes a window aggregation partitioned by column keys. |
| [**`.pow`**](https://df-script.js.org/docs/StandardExpr.pow) | Raises column values to the specified power. |
| [**`.product`**](https://df-script.js.org/docs/StandardExpr.product) | Aggregation: Computes the product of all elements in the group. |
| [**`.quantile`**](https://df-script.js.org/docs/StandardExpr.quantile) | Aggregation: Computes the specific quantile values (0.0 to 1.0). |
| [**`.radians`**](https://df-script.js.org/docs/StandardExpr.radians) | Converts angles from degrees to radians. |
| [**`.rand`**](https://df-script.js.org/docs/StandardExpr.rand) | Fills sequence with pseudo-random generated floats or integers. |
| [**`.rank`**](https://df-script.js.org/docs/StandardExpr.rank) | Window: Computes rank within group partition. |
| [**`.reverse`**](https://df-script.js.org/docs/StandardExpr.reverse) | Reverses the order of values in the column. |
| [**`.rolling`**](https://df-script.js.org/docs/StandardExpr.rolling) | Window: Computes a rolling window reduction using a ColumnExpression or a custom callback function. |
| [**`.rollingMax`**](https://df-script.js.org/docs/StandardExpr.rollingMax) | Window: Computes rolling window maximum value. |
| [**`.rollingMean`**](https://df-script.js.org/docs/StandardExpr.rollingMean) | Window: Computes rolling window mean average. |
| [**`.rollingMedian`**](https://df-script.js.org/docs/StandardExpr.rollingMedian) | Window: Computes rolling window median value. |
| [**`.rollingMin`**](https://df-script.js.org/docs/StandardExpr.rollingMin) | Window: Computes rolling window minimum value. |
| [**`.rollingQuantile`**](https://df-script.js.org/docs/StandardExpr.rollingQuantile) | Window: Computes rolling window quantile value. |
| [**`.rollingRank`**](https://df-script.js.org/docs/StandardExpr.rollingRank) | Window: Computes rolling window rank. |
| [**`.rollingStd`**](https://df-script.js.org/docs/StandardExpr.rollingStd) | Window: Computes rolling window standard deviation. |
| [**`.rollingSum`**](https://df-script.js.org/docs/StandardExpr.rollingSum) | Window: Computes rolling window sum. |
| [**`.round`**](https://df-script.js.org/docs/StandardExpr.round) | Rounds values to a specific scale of decimal digits. |
| [**`.roundSigFigs`**](https://df-script.js.org/docs/StandardExpr.roundSigFigs) | Rounds values to a specific number of significant figures. |
| [**`.rowNumber`**](https://df-script.js.org/docs/StandardExpr.rowNumber) | Window: Computes 1-indexed row number count within group partitions. |
| [**`.shift`**](https://df-script.js.org/docs/StandardExpr.shift) | Shifts values by the given number of rows, filling newly introduced slots with null. Positive offsets shift values down (lag); negative offsets shift values up (lead). |
| [**`.sign`**](https://df-script.js.org/docs/StandardExpr.sign) | Returns sign indicator of column values (-1, 0, or 1). |
| [**`.sin`**](https://df-script.js.org/docs/StandardExpr.sin) | Computes the sine of the column values. |
| [**`.sinh`**](https://df-script.js.org/docs/StandardExpr.sinh) | Computes the hyperbolic sine of the column values. |
| [**`.skew`**](https://df-script.js.org/docs/StandardExpr.skew) | Aggregation: Computes the sample skewness as the Fisher-Pearson coefficient of skewness. |
| [**`.spearmanCorr`**](https://df-script.js.org/docs/StandardExpr.spearmanCorr) | Aggregation: Computes the Spearman rank correlation coefficient. |
| [**`.sqrt`**](https://df-script.js.org/docs/StandardExpr.sqrt) | Computes the square root of non-negative column values. |
| [**`.std`**](https://df-script.js.org/docs/StandardExpr.std) | Aggregation: Computes sample standard deviation. |
| [**`.sub`**](https://df-script.js.org/docs/StandardExpr.sub) | Subtracts a scalar or another column expression. |
| [**`.sum`**](https://df-script.js.org/docs/StandardExpr.sum) | Aggregation: Computes the sum of elements in the group. |
| [**`.tan`**](https://df-script.js.org/docs/StandardExpr.tan) | Computes the tangent of the column values. |
| [**`.tanh`**](https://df-script.js.org/docs/StandardExpr.tanh) | Computes the hyperbolic tangent of the column values. |
| [**`.trunc`**](https://df-script.js.org/docs/StandardExpr.trunc) | Truncates fractional digits of column values. |
| [**`.variance`**](https://df-script.js.org/docs/StandardExpr.variance) | Aggregation: Computes sample variance. |
| [**`.wAvg`**](https://df-script.js.org/docs/StandardExpr.wAvg) | Aggregation: Computes weighted average. |
| [**`.xor`**](https://df-script.js.org/docs/StandardExpr.xor) | Logical XOR check. |

</details>


### String Namespace (`.str`)

<details>
<summary><strong>View all <code>.str</code> methods</strong> (48)</summary>

| Method | Description |
| :--- | :--- |
| [**`.str.concat`**](https://df-script.js.org/docs/StringExpr.concat) | Concatenates string elements with another string value or expression. |
| [**`.str.contains`**](https://df-script.js.org/docs/StringExpr.contains) | Checks if a string contains the search substring pattern (supports Regex). |
| [**`.str.containsAny`**](https://df-script.js.org/docs/StringExpr.containsAny) | Checks if a string contains any of the search patterns. |
| [**`.str.countMatches`**](https://df-script.js.org/docs/StringExpr.countMatches) | Counts occurrences of a substring or regular expression match in each string element. |
| [**`.str.decode`**](https://df-script.js.org/docs/StringExpr.decode) | Decodes hex or base64 encoded string column values into string. |
| [**`.str.decodeUriComponent`**](https://df-script.js.org/docs/StringExpr.decodeUriComponent) | Decodes Uniform Resource Identifier (URI) components. |
| [**`.str.encode`**](https://df-script.js.org/docs/StringExpr.encode) | Encodes string column values into hex or base64. |
| [**`.str.encodeUriComponent`**](https://df-script.js.org/docs/StringExpr.encodeUriComponent) | Encodes Uniform Resource Identifier (URI) components. |
| [**`.str.endsWith`**](https://df-script.js.org/docs/StringExpr.endsWith) | Checks if string ends with a suffix. |
| [**`.str.escapeRegex`**](https://df-script.js.org/docs/StringExpr.escapeRegex) | Escapes special regular expression characters in string elements. |
| [**`.str.explode`**](https://df-script.js.org/docs/StringExpr.explode) | Splits strings into lists of single characters. |
| [**`.str.extract`**](https://df-script.js.org/docs/StringExpr.extract) | Extracts a captured group from the first regex match. |
| [**`.str.extractAll`**](https://df-script.js.org/docs/StringExpr.extractAll) | Extracts all occurrences matching a regular expression pattern. |
| [**`.str.extractGroups`**](https://df-script.js.org/docs/StringExpr.extractGroups) | Extracts all captured groups from the first regex match into a structured object (struct). |
| [**`.str.extractMany`**](https://df-script.js.org/docs/StringExpr.extractMany) | Extracts the first regex match for each pattern in a list of patterns. |
| [**`.str.find`**](https://df-script.js.org/docs/StringExpr.find) | Return the byte offset of the first substring matching a pattern. Returns null if pattern is not found. |
| [**`.str.findMany`**](https://df-script.js.org/docs/StringExpr.findMany) | Return the starting byte offset of each match for multiple patterns. |
| [**`.str.join`**](https://df-script.js.org/docs/StringExpr.join) | Joins a list of string elements into a single string using a delimiter. Accepts `JoinArrayOptions` (`{ ignoreNulls, nullValue, prefix, suffix, limit, truncationMarker, valueFormatter }`). |
| [**`.str.jsonDecode`**](https://df-script.js.org/docs/StringExpr.jsonDecode) | Decodes JSON string elements into parsed values (objects, arrays, or primitives). Reuses `safeJsonParse` utility. |
| [**`.str.jsonPathMatch`**](https://df-script.js.org/docs/StringExpr.jsonPathMatch) | Extracts fields or array elements from JSON strings using JSONPath syntax. |
| [**`.str.lenBytes`**](https://df-script.js.org/docs/StringExpr.lenBytes) | Returns string length in UTF-8 encoded bytes. |
| [**`.str.lenChars`**](https://df-script.js.org/docs/StringExpr.lenChars) | Returns string length in character count. |
| [**`.str.normalize`**](https://df-script.js.org/docs/StringExpr.normalize) | Normalizes Unicode strings using standard normalization forms (NFC, NFD, NFKC, NFKD). |
| [**`.str.padEnd`**](https://df-script.js.org/docs/StringExpr.padEnd) | Pads end of strings to specified width. |
| [**`.str.padStart`**](https://df-script.js.org/docs/StringExpr.padStart) | Pads start of strings to specified width. |
| [**`.str.replace`**](https://df-script.js.org/docs/StringExpr.replace) | Replaces the first occurrence matching a string pattern. |
| [**`.str.replaceAll`**](https://df-script.js.org/docs/StringExpr.replaceAll) | Replaces all occurrences matching a string pattern or global regular expression. |
| [**`.str.replaceMany`**](https://df-script.js.org/docs/StringExpr.replaceMany) | Replaces multiple string patterns simultaneously or sequentially with their respective replacements. Matches Polars `.str.replaceMany()` behavior, accepting pattern/replacement arrays or a pattern-to-replacement map dictionary. |
| [**`.str.reverse`**](https://df-script.js.org/docs/StringExpr.reverse) | Reverses characters in each string element. |
| [**`.str.slice`**](https://df-script.js.org/docs/StringExpr.slice) | Extracts a substring slice using start offset and length. |
| [**`.str.split`**](https://df-script.js.org/docs/StringExpr.split) | Splits strings into lists by delimiter with optional regex, limit, inclusive, exact padding, and strict validation. |
| [**`.str.startsWith`**](https://df-script.js.org/docs/StringExpr.startsWith) | Checks if string starts with a prefix. |
| [**`.str.stripPrefix`**](https://df-script.js.org/docs/StringExpr.stripPrefix) | Strips matching prefix substring from start of string. |
| [**`.str.stripSuffix`**](https://df-script.js.org/docs/StringExpr.stripSuffix) | Strips matching suffix substring from end of string. |
| [**`.str.strptime`**](https://df-script.js.org/docs/StringExpr.strptime) | Parses date/time string into Datetime. |
| [**`.str.toCamelCase`**](https://df-script.js.org/docs/StringExpr.toCamelCase) | Converts string casing to camelCase. |
| [**`.str.toDate`**](https://df-script.js.org/docs/StringExpr.toDate) | Parses string into a UTC-midnight `Date` object (`dateOnly: true`), returning `null` for invalid or unparseable inputs. |
| [**`.str.toDatetime`**](https://df-script.js.org/docs/StringExpr.toDatetime) | Parses string into a `Date` object preserving time and timezone information, returning `null` for invalid inputs. |
| [**`.str.toDecimal`**](https://df-script.js.org/docs/StringExpr.toDecimal) | Converts string into numeric decimal representation. |
| [**`.str.toInteger`**](https://df-script.js.org/docs/StringExpr.toInteger) | Parses string into integer number. |
| [**`.str.toKebabCase`**](https://df-script.js.org/docs/StringExpr.toKebabCase) | Converts string casing to kebab-case. |
| [**`.str.toLowerCase`**](https://df-script.js.org/docs/StringExpr.toLowerCase) | Converts all string elements in the column to lowercase. |
| [**`.str.toPascalCase`**](https://df-script.js.org/docs/StringExpr.toPascalCase) | Converts string casing to PascalCase. |
| [**`.str.toSnakeCase`**](https://df-script.js.org/docs/StringExpr.toSnakeCase) | Converts string casing to snake_case. |
| [**`.str.toTime`**](https://df-script.js.org/docs/StringExpr.toTime) | Parses string into time component representation. |
| [**`.str.toTitleCase`**](https://df-script.js.org/docs/StringExpr.toTitleCase) | Converts string casing to Title Case. |
| [**`.str.toUpperCase`**](https://df-script.js.org/docs/StringExpr.toUpperCase) | Converts all string elements in the column to uppercase. |
| [**`.str.trim`**](https://df-script.js.org/docs/StringExpr.trim) | Trims leading and trailing characters (whitespace by default) from each string element. |

</details>


### Temporal Namespace (`.dt`)

<details>
<summary><strong>View all <code>.dt</code> methods</strong> (37)</summary>

| Method | Description |
| :--- | :--- |
| [**`.dt.castTimeUnit`**](https://df-script.js.org/docs/TemporalExpr.castTimeUnit) | Casts the schema time unit of a Datetime column (`"ms"`, `"us"`, `"ns"`). This is a metadata-only operation — underlying millisecond Date timestamps are preserved. |
| [**`.dt.century`**](https://df-script.js.org/docs/TemporalExpr.century) | Extracts the 1-indexed century component (e.g. 21 for 2026) from a Datetime column. |
| [**`.dt.convertTimeZone`**](https://df-script.js.org/docs/TemporalExpr.convertTimeZone) | Converts a Datetime column to a different IANA timezone. Preserves the exact UTC epoch instant while changing the timezone label, affecting how local wall-clock component extractors (`hour()`, `day()`, etc.) and `strftime` interpret values. Requires the column to already be timezone-aware; use `replace({ timeZone })` to assign a timezone to a naive column first. |
| [**`.dt.date`**](https://df-script.js.org/docs/TemporalExpr.date) | Extracts the Date object component from a Datetime column, truncating time to 00:00:00.000 UTC. |
| [**`.dt.day`**](https://df-script.js.org/docs/TemporalExpr.day) | Extracts the calendar day component (1-31) from a Datetime column. |
| [**`.dt.daysInMonth`**](https://df-script.js.org/docs/TemporalExpr.daysInMonth) | Extracts the total number of days in the month (28-31) for each Datetime value. |
| [**`.dt.hour`**](https://df-script.js.org/docs/TemporalExpr.hour) | Extracts the local hour component (0-23) from a Datetime column. |
| [**`.dt.isBusinessDay`**](https://df-script.js.org/docs/TemporalExpr.isBusinessDay) | Evaluates whether each Datetime value falls on a business day. Supports custom weekend day definitions and holiday arrays or timestamp sets. |
| [**`.dt.isLeapYear`**](https://df-script.js.org/docs/TemporalExpr.isLeapYear) | Checks if the calendar year of a Datetime value is a leap year (366 days). |
| [**`.dt.isoYear`**](https://df-script.js.org/docs/TemporalExpr.isoYear) | Extracts the ISO 8601 week-numbering year from a Datetime column. |
| [**`.dt.microsecond`**](https://df-script.js.org/docs/TemporalExpr.microsecond) | Extracts the microsecond component (0-999,000) scaled from Datetime millisecond precision. |
| [**`.dt.millennium`**](https://df-script.js.org/docs/TemporalExpr.millennium) | Extracts the 1-indexed millennium component index (e.g. 3 for the year 2026) from a Datetime column. |
| [**`.dt.millisecond`**](https://df-script.js.org/docs/TemporalExpr.millisecond) | Extracts the millisecond component (0-999) from a Datetime column. |
| [**`.dt.minute`**](https://df-script.js.org/docs/TemporalExpr.minute) | Extracts the minute component (0-59) from a Datetime column. |
| [**`.dt.month`**](https://df-script.js.org/docs/TemporalExpr.month) | Extracts the calendar month component (1-12) from a Datetime column. |
| [**`.dt.monthEnd`**](https://df-script.js.org/docs/TemporalExpr.monthEnd) | Returns a Datetime column shifted to the last calendar day of the month at 00:00:00.000 UTC. |
| [**`.dt.monthStart`**](https://df-script.js.org/docs/TemporalExpr.monthStart) | Returns a Datetime column shifted to the first calendar day of the month at 00:00:00.000 UTC. |
| [**`.dt.nanosecond`**](https://df-script.js.org/docs/TemporalExpr.nanosecond) | Extracts the nanosecond component (0-999,000,000) scaled from Datetime millisecond precision. |
| [**`.dt.offsetDay`**](https://df-script.js.org/docs/TemporalExpr.offsetDay) | Offsets a Datetime column by N calendar days (numeric constant, column reference, or expression). Reuses $df.duration({ days: n }) and expression addition math under the hood. |
| [**`.dt.ordinalDay`**](https://df-script.js.org/docs/TemporalExpr.ordinalDay) | Extracts the day of the year (1-366) from a Datetime column. |
| [**`.dt.quarter`**](https://df-script.js.org/docs/TemporalExpr.quarter) | Extracts the calendar quarter of the year (1-4) from a Datetime column. |
| [**`.dt.replace`**](https://df-script.js.org/docs/TemporalExpr.replace) | Replaces specific date and time components (`year`, `month`, `day`, `hour`, `minute`, `second`, `ms`, `timeZone`) of a Datetime column. Unspecified components are preserved from the original value. When `timeZone` is provided in options, components are interpreted in that timezone. Note: `month` is 1-indexed (1 = January, 12 = December); `day` is 1-indexed (1-31). |
| [**`.dt.second`**](https://df-script.js.org/docs/TemporalExpr.second) | Extracts the second component (0-59) from a Datetime column. |
| [**`.dt.strftime`**](https://df-script.js.org/docs/TemporalExpr.strftime) | Formats Datetime values into custom formatted strings using strftime directive pattern tokens. Automatically applies the column's assigned timezone unless explicitly overridden in options. |
| [**`.dt.time`**](https://df-script.js.org/docs/TemporalExpr.time) | Extracts the time component formatted string (`"HH:MM:SS.mmm"`) from a Datetime column. |
| [**`.dt.timestamp`**](https://df-script.js.org/docs/TemporalExpr.timestamp) | Returns the epoch duration timestamp offset in the specified time resolution unit. |
| [**`.dt.totalDays`**](https://df-script.js.org/docs/TemporalExpr.totalDays) | Converts a Duration value (in milliseconds) to total days count. |
| [**`.dt.totalHours`**](https://df-script.js.org/docs/TemporalExpr.totalHours) | Converts a Duration value (in milliseconds) to total hours count. |
| [**`.dt.totalMicroseconds`**](https://df-script.js.org/docs/TemporalExpr.totalMicroseconds) | Converts Duration to microsecond count. |
| [**`.dt.totalMilliseconds`**](https://df-script.js.org/docs/TemporalExpr.totalMilliseconds) | Converts Duration to millisecond count. |
| [**`.dt.totalMinutes`**](https://df-script.js.org/docs/TemporalExpr.totalMinutes) | Converts Duration to floating point minutes. |
| [**`.dt.totalNanoseconds`**](https://df-script.js.org/docs/TemporalExpr.totalNanoseconds) | Converts Duration to nanosecond count. |
| [**`.dt.totalSeconds`**](https://df-script.js.org/docs/TemporalExpr.totalSeconds) | Converts Duration to floating point seconds. |
| [**`.dt.utcOffset`**](https://df-script.js.org/docs/TemporalExpr.utcOffset) | Returns the UTC offset of a timezone for a given Datetime value. Supports returning the total offset, the standard (base) offset, or just the daylight saving time component, in multiple output formats. |
| [**`.dt.week`**](https://df-script.js.org/docs/TemporalExpr.week) | Extracts the ISO 8601 week number (1-53) from a Datetime column. |
| [**`.dt.weekday`**](https://df-script.js.org/docs/TemporalExpr.weekday) | Extracts weekday component (1=Monday, 7=Sunday). |
| [**`.dt.year`**](https://df-script.js.org/docs/TemporalExpr.year) | Extracts the year component from a Datetime column. |

</details>


### Array Namespace (`.arr`)

<details>
<summary><strong>View all <code>.arr</code> methods</strong> (35)</summary>

| Method | Description |
| :--- | :--- |
| [**`.arr.agg`**](https://df-script.js.org/docs/ArrayExpr.agg) | Applies an aggregation expression or element-wise calculation over each array cell. |
| [**`.arr.all`**](https://df-script.js.org/docs/ArrayExpr.all) | Returns true if all items in nested list cells are truthy. |
| [**`.arr.any`**](https://df-script.js.org/docs/ArrayExpr.any) | Returns true if any item in nested list cells is truthy. |
| [**`.arr.argMax`**](https://df-script.js.org/docs/ArrayExpr.argMax) | Finds the index of the maximum value in each array. |
| [**`.arr.argMin`**](https://df-script.js.org/docs/ArrayExpr.argMin) | Finds the index of the minimum value in each array. |
| [**`.arr.contains`**](https://df-script.js.org/docs/ArrayExpr.contains) | Checks if nested lists contain item. |
| [**`.arr.containsAll`**](https://df-script.js.org/docs/ArrayExpr.containsAll) | Checks if nested lists contain all elements in items. |
| [**`.arr.containsAny`**](https://df-script.js.org/docs/ArrayExpr.containsAny) | Checks if nested lists contain any element in items. |
| [**`.arr.countMatches`**](https://df-script.js.org/docs/ArrayExpr.countMatches) | Counts occurrence frequency of item inside nested lists. |
| [**`.arr.eval`**](https://df-script.js.org/docs/ArrayExpr.eval) | Evaluates subExpr element-wise across array lists. |
| [**`.arr.explode`**](https://df-script.js.org/docs/ArrayExpr.explode) | Expands lists into row-wise elements and produces an index mapping for DataFrame unnesting. |
| [**`.arr.filter`**](https://df-script.js.org/docs/ArrayExpr.filter) | Filters elements of list columns matching a boolean sub-expression. |
| [**`.arr.first`**](https://df-script.js.org/docs/ArrayExpr.first) | Returns the first element of each list. |
| [**`.arr.gather`**](https://df-script.js.org/docs/ArrayExpr.gather) | Gathers specific indices from each nested list. |
| [**`.arr.gatherEvery`**](https://df-script.js.org/docs/ArrayExpr.gatherEvery) | Gather element slices with custom steps. |
| [**`.arr.get`**](https://df-script.js.org/docs/ArrayExpr.get) | Extracts a single list element by its index position. |
| [**`.arr.join`**](https://df-script.js.org/docs/ArrayExpr.join) | Joins elements of list columns into a single string column. |
| [**`.arr.last`**](https://df-script.js.org/docs/ArrayExpr.last) | Returns the last element of each list. |
| [**`.arr.len`**](https://df-script.js.org/docs/ArrayExpr.len) | Returns the length of each list inside the column cell. |
| [**`.arr.max`**](https://df-script.js.org/docs/ArrayExpr.max) | Returns the maximum value of elements inside each list. |
| [**`.arr.mean`**](https://df-script.js.org/docs/ArrayExpr.mean) | Returns average of elements inside each list. |
| [**`.arr.median`**](https://df-script.js.org/docs/ArrayExpr.median) | Returns statistical median inside each list. |
| [**`.arr.min`**](https://df-script.js.org/docs/ArrayExpr.min) | Returns minimum of elements inside each list. |
| [**`.arr.mode`**](https://df-script.js.org/docs/ArrayExpr.mode) | Returns the mode value inside each list. |
| [**`.arr.nUnique`**](https://df-script.js.org/docs/ArrayExpr.nUnique) | Returns the unique count of elements inside each list. |
| [**`.arr.reverse`**](https://df-script.js.org/docs/ArrayExpr.reverse) | Reverses elements of list columns. |
| [**`.arr.shift`**](https://df-script.js.org/docs/ArrayExpr.shift) | Shifts elements of list columns by N offsets. |
| [**`.arr.slice`**](https://df-script.js.org/docs/ArrayExpr.slice) | Slices nested list arrays. |
| [**`.arr.sort`**](https://df-script.js.org/docs/ArrayExpr.sort) | Sorts elements inside each list. |
| [**`.arr.splice`**](https://df-script.js.org/docs/ArrayExpr.splice) | Splices elements in list cells. |
| [**`.arr.std`**](https://df-script.js.org/docs/ArrayExpr.std) | Returns sample standard deviation of elements inside each list. |
| [**`.arr.sum`**](https://df-script.js.org/docs/ArrayExpr.sum) | Returns sum of elements inside each list. |
| [**`.arr.toStruct`**](https://df-script.js.org/docs/ArrayExpr.toStruct) | Converts list column elements to struct columns. |
| [**`.arr.unique`**](https://df-script.js.org/docs/ArrayExpr.unique) | Returns each list with unique elements only. |
| [**`.arr.variance`**](https://df-script.js.org/docs/ArrayExpr.variance) | Returns sample variance of elements inside each list. |

</details>


### Struct Namespace (`.struct`)

<details>
<summary><strong>View all <code>.struct</code> methods</strong> (4)</summary>

| Method | Description |
| :--- | :--- |
| [**`.struct.field`**](https://df-script.js.org/docs/StructExpr.field) | Extracts a sub-field property value from nested objects/struct columns. |
| [**`.struct.renameFields`**](https://df-script.js.org/docs/StructExpr.renameFields) | Renames existing field keys inside structured object columns. |
| [**`.struct.unnest`**](https://df-script.js.org/docs/StructExpr.unnest) | Expands nested struct attributes into distinct columns in the DataFrame schema. |
| [**`.struct.withFields`**](https://df-script.js.org/docs/StructExpr.withFields) | Inserts or updates fields inside structured object columns. |

</details>



---


## License

`df-script` is open-source software licensed under the [MIT License](LICENSE).
