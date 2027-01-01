# df-script

> A lightweight, zero-dependency, vectorized columnar DataFrame engine with 350+ operations built for complex, chained data transformations in the browser across modern JavaScript and TypeScript environments.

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
- **LLM Summary (Markdown)**: [llms.txt](https://df-script.js.org/llms.txt)
- **Full LLM Reference (Markdown)**: [llms-full.txt](https://df-script.js.org/llms-full.txt)
- **Raw API Schema (JSON)**: [docs.json](https://df-script.js.org/docs.json)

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

**`df-script` changes this equation entirely.** It introduces a ~43 kB, zero-dependency, vectorized, column-oriented DataFrame engine constructed specifically to enable complex chained data transformations directly in the browser with zero network latency and no server maintenance. By avoiding high-level array iterators like `.map()` and `.reduce()` in favor of contiguous columnar loops, `df-script` drastically cuts intermediate object allocations to reduce garbage collection pressure. Every function is backed by a dedicated 1:1 test suite covering extreme edge cases for robustness (`*.test.ts`), compile-time types (`*.test-d.ts`), and performance (`*.bench.ts`), so you never have to hand-roll fragile data logic again.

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

## Compatibility

- **Supported Languages & Standards**:
  - **Pure TypeScript/JavaScript** (0 dependencies, 0 native C++/Rust bindings, 0 WebAssembly).
  - TypeScript (`.ts`, `.tsx`) with complete compile-time type safety.
  - JavaScript (`.js`, `.jsx`) for Node.js and browser runtimes.
  - Dual ESM (`dist/index.mjs`) & CommonJS (`dist/index.js`) distribution.
  - Standards-compliant ES2020+.
- **Target Platforms & Runtimes**:
  - Node.js (18+), Bun, Deno, etc.
  - Modern browsers (Chrome, Safari, Firefox, Edge, ...).
  - Edge runtimes (Cloudflare Workers, Fastly Compute, AWS Lambda, ...) and Web Workers.
- **UI Frameworks & Bundlers**:
  - React, Next.js, Vue, Nuxt, Svelte, SolidJS, Astro, etc.
  - Vite, Webpack, Rollup, esbuild, etc.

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

## Data Types

`df-script` features a strongly-typed schema registry accessible via the `$df` namespace for casting, schema validation, and columnar memory allocations.

### 1. Concrete Data Types

| Data Type | Description | MCP |
| :--- | :--- | :--- |
| [**`$df.Int8`**](https://df-script.js.org/docs/Int8Type) | 8-bit signed integer (-128 to 127). | `df-script://docs/Int8Type` |
| [**`$df.Int16`**](https://df-script.js.org/docs/Int16Type) | 16-bit signed integer (-32,768 to 32,767). | `df-script://docs/Int16Type` |
| [**`$df.Int32`**](https://df-script.js.org/docs/Int32Type) | 32-bit signed integer (-2,147,483,648 to 2,147,483,647). | `df-script://docs/Int32Type` |
| [**`$df.Int64`**](https://df-script.js.org/docs/Int64Type) | 64-bit signed integer supported via native `BigInt`. | `df-script://docs/Int64Type` |
| [**`$df.UInt8`**](https://df-script.js.org/docs/UInt8Type) | 8-bit unsigned integer (0 to 255). | `df-script://docs/UInt8Type` |
| [**`$df.UInt16`**](https://df-script.js.org/docs/UInt16Type) | 16-bit unsigned integer (0 to 65,535). | `df-script://docs/UInt16Type` |
| [**`$df.UInt32`**](https://df-script.js.org/docs/UInt32Type) | 32-bit unsigned integer (0 to 4,294,967,295). | `df-script://docs/UInt32Type` |
| [**`$df.UInt64`**](https://df-script.js.org/docs/UInt64Type) | 64-bit unsigned integer supported via native `BigInt`. | `df-script://docs/UInt64Type` |
| [**`$df.Float32`**](https://df-script.js.org/docs/Float32Type) | 32-bit single-precision floating-point number. | `df-script://docs/Float32Type` |
| [**`$df.Float64`**](https://df-script.js.org/docs/Float64Type) | 64-bit double-precision floating-point number (standard JS number). | `df-script://docs/Float64Type` |
| [**`$df.Decimal(p?, s?)`**](https://df-script.js.org/docs/DecimalType) | Fixed-point exact decimal with configurable precision and scale. | `df-script://docs/DecimalType` |
| [**`$df.Boolean`**](https://df-script.js.org/docs/BooleanType) | Boolean logic (`true`, `false`, with Kleene `null` support). | `df-script://docs/BooleanType` |
| [**`$df.Utf8`**](https://df-script.js.org/docs/Utf8Type) | UTF-8 encoded text string (surrogate-pair and Unicode aware). | `df-script://docs/Utf8Type` |
| [**`$df.Date`**](https://df-script.js.org/docs/DateType) | Calendar date representation without time component (YYYY-MM-DD). | `df-script://docs/DateType` |
| [**`$df.Datetime`**](https://df-script.js.org/docs/DatetimeType) | Temporal `Date` timestamp representation with millisecond precision. | `df-script://docs/DatetimeType` |
| [**`$df.Time`**](https://df-script.js.org/docs/TimeType) | Time-of-day representation (`"HH:MM:SS"` strings). | `df-script://docs/TimeType` |
| [**`$df.Duration`**](https://df-script.js.org/docs/DurationType) | Signed temporal duration with unit conversions (days to nanoseconds). | `df-script://docs/DurationType` |
| [**`$df.Array`**](https://df-script.js.org/docs/ArrayType) | Homogeneous list/array of nested elements. | `df-script://docs/ArrayType` |
| [**`$df.Struct`**](https://df-script.js.org/docs/StructType) | Key-value record struct with named sub-fields. | `df-script://docs/StructType` |
| [**`$df.Object`**](https://df-script.js.org/docs/ObjectType) | Arbitrary JavaScript object container. | `df-script://docs/ObjectType` |
| [**`$df.Null`**](https://df-script.js.org/docs/NullType) | Explicit null type indicator. | `df-script://docs/NullType` |

### 2. Type Selectors

Type selectors match entire families of data types when filtering columns via `$df.col(...)`:

| Selector | Matches | MCP |
| :--- | :--- | :--- |
| [**`$df.Numeric`**](https://df-script.js.org/docs/NumericDataType) | All integer and floating-point types (`Int8`..`Int64`, `UInt8`..`UInt64`, `Float32`, `Float64`, `Decimal`). | `df-script://docs/NumericDataType` |
| [**`$df.Integer`**](https://df-script.js.org/docs/IntegerDataType) | All signed and unsigned integer types (`Int8`..`Int64`, `UInt8`..`UInt64`). | `df-script://docs/IntegerDataType` |
| [**`$df.SignedInteger`**](https://df-script.js.org/docs/SignedIntegerType) | All signed integer types (`Int8`, `Int16`, `Int32`, `Int64`). | `df-script://docs/SignedIntegerType` |
| [**`$df.UnsignedInteger`**](https://df-script.js.org/docs/UnsignedIntegerType) | All unsigned integer types (`UInt8`, `UInt16`, `UInt32`, `UInt64`). | `df-script://docs/UnsignedIntegerType` |
| [**`$df.Float`**](https://df-script.js.org/docs/FloatDataType) | Single and double precision floating-point types (`Float32`, `Float64`). | `df-script://docs/FloatDataType` |
| [**`$df.Temporal`**](https://df-script.js.org/docs/TemporalDataType) | All date, time, timestamp, and duration types (`Date`, `Datetime`, `Time`, `Duration`). | `df-script://docs/TemporalDataType` |
| [**`$df.Nested`**](https://df-script.js.org/docs/NestedDataType) | All nested structural types (`Array`, `Struct`). | `df-script://docs/NestedDataType` |

## Functions

The `$df` entry point provides top-level functions to create DataFrames, construct expressions, and parse tabular inputs:

<details>
<summary><strong>View all <code>$df</code> functions</strong> (17)</summary>

| Function | Description | MCP |
| :--- | :--- | :--- |
| [**`$df.all`**](https://df-script.js.org/docs/all) | Creates an expression targeting all columns in the DataFrame. | `df-script://docs/all` |
| [**`$df.coalesce`**](https://df-script.js.org/docs/coalesce) | Returns the first non-null value among the specified expressions. | `df-script://docs/coalesce` |
| [**`$df.col`**](https://df-script.js.org/docs/col) | Creates a column expression referencing one or more columns by name, regular expression, or data type. | `df-script://docs/col` |
| [**`$df.concat`**](https://df-script.js.org/docs/concat) | Concatenates items vertically, horizontally, or diagonally. | `df-script://docs/concat` |
| [**`$df.dataFrame`**](https://df-script.js.org/docs/dataFrame) | Constructs a new DataFrame from an array of row records or a column dictionary. | `df-script://docs/dataFrame` |
| [**`$df.duration`**](https://df-script.js.org/docs/duration) | Constructs a Duration expression column from numeric values, string intervals, column references, or expressions. | `df-script://docs/duration` |
| [**`$df.element`**](https://df-script.js.org/docs/element) | Creates an expression referencing the current element(s) of an array during evaluation. Primarily used inside array operations like `filter`, `map`, or `eval`. | `df-script://docs/element` |
| [**`$df.exclude`**](https://df-script.js.org/docs/exclude) | Creates an expression targeting all columns except the specified ones. | `df-script://docs/exclude` |
| [**`$df.horizontal`**](https://df-script.js.org/docs/horizontal) | Combines multiple columns or expressions horizontally into an array per row, allowing expression evaluation with `.eval($df.element()...)`, direct horizontal aggregations (`.sum()`, `.min()`, `.max()`, `.mean()`), or `.arr` operations across columns. | `df-script://docs/horizontal` |
| [**`$df.implode`**](https://df-script.js.org/docs/implode) | Aggregates values of a column into a list within each group. | `df-script://docs/implode` |
| [**`$df.lit`**](https://df-script.js.org/docs/lit) | Creates a literal column expression that repeats the given value for all rows. | `df-script://docs/lit` |
| [**`$df.readCsv`**](https://df-script.js.org/docs/readCsv) | Reads a CSV string and constructs a DataFrame. Automatically infers column data types unless an explicit schema is provided. | `df-script://docs/readCsv` |
| [**`$df.readJson`**](https://df-script.js.org/docs/readJson) | Parses JSON content (JSON or NDJSON) and loads it into a new DataFrame. | `df-script://docs/readJson` |
| [**`$df.readLines`**](https://df-script.js.org/docs/readLines) | Reads lines of text (or UTF-8 bytes) into a single-column DataFrame. | `df-script://docs/readLines` |
| [**`$df.seqRange`**](https://df-script.js.org/docs/seqRange) | Creates a column expression that generates a range of values. If mode is "cumulative" (default) or "independent", it generates a sequence. If mode is "constant", it repeats the given value. | `df-script://docs/seqRange` |
| [**`$df.struct`**](https://df-script.js.org/docs/struct) | Packages multiple expressions into a structured object column. | `df-script://docs/struct` |
| [**`$df.when`**](https://df-script.js.org/docs/when) | Provides conditional branch evaluations inside column expressions. | `df-script://docs/when` |

</details>

## DataFrame Operations

All operations and getters on `DataFrame` in alphabetical order:

<details>
<summary><strong>View all <code>DataFrame</code> methods &amp; properties</strong> (42)</summary>

| Method / Property | Description | MCP |
| :--- | :--- | :--- |
| [**`.cast`**](https://df-script.js.org/docs/cast) | Casts columns in the DataFrame to the specified data type(s). | `df-script://docs/cast` |
| [**`.clone`**](https://df-script.js.org/docs/clone) | Creates a deep copy of the current DataFrame instance, duplicating all underlying column data arrays and schema metadata. Modifying columns or values in the cloned DataFrame will not mutate the original. | `df-script://docs/clone` |
| [**`.columns`**](https://df-script.js.org/docs/columns) | Gets array of column names in the DataFrame. | `df-script://docs/columns` |
| [**`.concat`**](https://df-script.js.org/docs/concat) | Concatenates items vertically, horizontally, or diagonally. | `df-script://docs/concat` |
| [**`.drop`**](https://df-script.js.org/docs/drop) | Drops specified columns from the DataFrame. | `df-script://docs/drop` |
| [**`.dtypes`**](https://df-script.js.org/docs/dtypes) | Gets array of registered column DataTypes matching current schema order. | `df-script://docs/dtypes` |
| [**`.equals`**](https://df-script.js.org/docs/equals) | Compares this DataFrame with another for equality. Checks shape, column names, column order, schemas, and row values. | `df-script://docs/equals` |
| [**`.explode`**](https://df-script.js.org/docs/explode) | Explodes an array column into multiple rows, replicating non-target row attributes. | `df-script://docs/explode` |
| [**`.fill`**](https://df-script.js.org/docs/fill) | Fills targeted values ("null", "nan", "all", or a specific scalar) across columns using a replacement value or statistical strategy. | `df-script://docs/fill` |
| [**`.filter`**](https://df-script.js.org/docs/filter) | Filters rows matching boolean column expressions or predicate callbacks. | `df-script://docs/filter` |
| [**`.groupBy`**](https://df-script.js.org/docs/groupBy) | Groups rows by key columns or column expressions to prepare for aggregations. | `df-script://docs/groupBy` |
| [**`.groupByDynamic`**](https://df-script.js.org/docs/groupByDynamic) | Groups dynamically based on a time or integer index column over sliding / stepping windows. | `df-script://docs/groupByDynamic` |
| [**`.height`**](https://df-script.js.org/docs/height) | Gets height (total row count) of the DataFrame. | `df-script://docs/height` |
| [**`.insertColumn`**](https://df-script.js.org/docs/insertColumn) | Inserts a new column at a specific ordinal index position. | `df-script://docs/insertColumn` |
| [**`.item`**](https://df-script.js.org/docs/item) | Retrieves a single scalar cell value by row and column position or name. | `df-script://docs/item` |
| [**`.iterColumns`**](https://df-script.js.org/docs/iterColumns) | Yields a generator iterating over raw column arrays. | `df-script://docs/iterColumns` |
| [**`.iterRows`**](https://df-script.js.org/docs/iterRows) | Yields a generator iterating over rows as tuples or named objects. | `df-script://docs/iterRows` |
| [**`.join`**](https://df-script.js.org/docs/join) | Joins two DataFrames on key columns using a specified join strategy. | `df-script://docs/join` |
| [**`.joinAsof`**](https://df-script.js.org/docs/joinAsof) | Performs an asof (as-of) join for inexact matching on ordered numeric or temporal key columns. | `df-script://docs/joinAsof` |
| [**`.joinWhere`**](https://df-script.js.org/docs/joinWhere) | Joins two DataFrames based on arbitrary expression predicates (non-equi joins). | `df-script://docs/joinWhere` |
| [**`.limit`**](https://df-script.js.org/docs/limit) | Limits the output to N rows starting from offset. | `df-script://docs/limit` |
| [**`.partitionBy`**](https://df-script.js.org/docs/partitionBy) | Splits a DataFrame into sub-DataFrames partitioned by column names or expressions (reusing `.over()` partition semantics). | `df-script://docs/partitionBy` |
| [**`.pivot`**](https://df-script.js.org/docs/pivot) | Pivots columns from long format to a wide datagrid structure. | `df-script://docs/pivot` |
| [**`.rename`**](https://df-script.js.org/docs/rename) | Renames columns based on a key-value mapping dictionary. | `df-script://docs/rename` |
| [**`.reverse`**](https://df-script.js.org/docs/reverse) | Reverses the row ordering of the DataFrame. | `df-script://docs/reverse` |
| [**`.schema`**](https://df-script.js.org/docs/schema) | Gets current DataFrameSchema dictionary mapping column names to DataType. | `df-script://docs/schema` |
| [**`.select`**](https://df-script.js.org/docs/select) | Selects specific columns or evaluates column expressions. | `df-script://docs/select` |
| [**`.shape`**](https://df-script.js.org/docs/shape) | Gets DataFrame dimensions as [height, width] tuple. | `df-script://docs/shape` |
| [**`.slice`**](https://df-script.js.org/docs/slice) | Slices a subset range of rows between start and end index. | `df-script://docs/slice` |
| [**`.sort`**](https://df-script.js.org/docs/sort) | Sorts DataFrame rows by one or more column expressions or custom sorters. | `df-script://docs/sort` |
| [**`.toArray`**](https://df-script.js.org/docs/toArray) | Evaluates a column expression or retrieves column values as a raw JavaScript array. | `df-script://docs/toArray` |
| [**`.toDict`**](https://df-script.js.org/docs/toDict) | Converts columns into a JavaScript dictionary mapping column keys to raw arrays. | `df-script://docs/toDict` |
| [**`.toDicts`**](https://df-script.js.org/docs/toDicts) | Converts rows into an array of JavaScript objects. | `df-script://docs/toDicts` |
| [**`.transpose`**](https://df-script.js.org/docs/transpose) | Transposes rows into columns and columns into rows. | `df-script://docs/transpose` |
| [**`.unique`**](https://df-script.js.org/docs/unique) | Filters distinct unique rows matching target key columns. | `df-script://docs/unique` |
| [**`.unpivot`**](https://df-script.js.org/docs/unpivot) | Unpivots a wide DataFrame into a long format structure. | `df-script://docs/unpivot` |
| [**`.unstack`**](https://df-script.js.org/docs/unstack) | Unstacks selected columns into multiple wide columns of size `step`. Reshapes data from long to wide format without aggregation. | `df-script://docs/unstack` |
| [**`.width`**](https://df-script.js.org/docs/width) | Gets width (total column count) of the DataFrame. | `df-script://docs/width` |
| [**`.withColumns`**](https://df-script.js.org/docs/withColumns) | Adds new columns or updates existing ones using column expressions. | `df-script://docs/withColumns` |
| [**`.withRowIndex`**](https://df-script.js.org/docs/withRowIndex) | Appends an incremental index column. | `df-script://docs/withRowIndex` |
| [**`.writeCsv`**](https://df-script.js.org/docs/writeCsv) | Writes DataFrame to CSV format string or file/stream target. | `df-script://docs/writeCsv` |
| [**`.writeJson`**](https://df-script.js.org/docs/writeJson) | Writes DataFrame rows to JSON format string or file/stream target. | `df-script://docs/writeJson` |

</details>

## Column Expressions

All column expressions inherit from `ColumnExpr` / `ExprBase` and support fluent chaining.

### Standard Expressions

<details>
<summary><strong>View all <code>StandardExpr</code> methods</strong> (125)</summary>

| Method | Description | MCP |
| :--- | :--- | :--- |
| [**`.abs`**](https://df-script.js.org/docs/col.abs) | Computes the absolute value of the column values. | `df-script://docs/col.abs` |
| [**`.add`**](https://df-script.js.org/docs/col.add) | Adds a scalar value or another column expression. | `df-script://docs/col.add` |
| [**`.alias`**](https://df-script.js.org/docs/col.alias) | Renames the output expression column key. | `df-script://docs/col.alias` |
| [**`.all`**](https://df-script.js.org/docs/col.all) | Aggregation: Returns true if all values in the group are truthy. | `df-script://docs/col.all` |
| [**`.and`**](https://df-script.js.org/docs/col.and) | Performs an element-wise logical AND operation between the column and another operand using Kleene 3-valued logic (true, false, null). | `df-script://docs/col.and` |
| [**`.any`**](https://df-script.js.org/docs/col.any) | Aggregation: Checks if any value in the group is truthy. | `df-script://docs/col.any` |
| [**`.arccos`**](https://df-script.js.org/docs/col.arccos) | Computes the mathematical arccosine (inverse cosine) of the column values. | `df-script://docs/col.arccos` |
| [**`.arccosh`**](https://df-script.js.org/docs/col.arccosh) | Computes the hyperbolic arccosine of the column values. | `df-script://docs/col.arccosh` |
| [**`.arcsin`**](https://df-script.js.org/docs/col.arcsin) | Computes the arcsine of the column values. | `df-script://docs/col.arcsin` |
| [**`.arcsinh`**](https://df-script.js.org/docs/col.arcsinh) | Computes the hyperbolic arcsine of the column values. | `df-script://docs/col.arcsinh` |
| [**`.arctan`**](https://df-script.js.org/docs/col.arctan) | Computes the arctangent of the column values. | `df-script://docs/col.arctan` |
| [**`.arctan2`**](https://df-script.js.org/docs/col.arctan2) | Computes the quadrant-aware arctangent of two values. | `df-script://docs/col.arctan2` |
| [**`.arctanh`**](https://df-script.js.org/docs/col.arctanh) | Computes the hyperbolic arctangent of the column values. | `df-script://docs/col.arctanh` |
| [**`.argMax`**](https://df-script.js.org/docs/col.argMax) | Aggregation: Finds the index of the maximum value in the group. | `df-script://docs/col.argMax` |
| [**`.argMin`**](https://df-script.js.org/docs/col.argMin) | Aggregation: Finds the index of the minimum value in the group. | `df-script://docs/col.argMin` |
| [**`.between`**](https://df-script.js.org/docs/col.between) | Checks if values fall inside lower and upper boundaries. | `df-script://docs/col.between` |
| [**`.bitwiseAnd`**](https://df-script.js.org/docs/col.bitwiseAnd) | Aggregation: Computes bitwise AND across all elements in the group. | `df-script://docs/col.bitwiseAnd` |
| [**`.bitwiseOr`**](https://df-script.js.org/docs/col.bitwiseOr) | Aggregation: Computes bitwise OR across all elements in the group. | `df-script://docs/col.bitwiseOr` |
| [**`.bitwiseXor`**](https://df-script.js.org/docs/col.bitwiseXor) | Aggregation: Computes bitwise XOR across all elements in the group. | `df-script://docs/col.bitwiseXor` |
| [**`.cast`**](https://df-script.js.org/docs/col.cast) | Coerces the column data type to another type. | `df-script://docs/col.cast` |
| [**`.cbrt`**](https://df-script.js.org/docs/col.cbrt) | Computes the cube root of the column values. | `df-script://docs/col.cbrt` |
| [**`.ceil`**](https://df-script.js.org/docs/col.ceil) | Rounds column values up to the nearest integer. | `df-script://docs/col.ceil` |
| [**`.clip`**](https://df-script.js.org/docs/col.clip) | Clamps column values between lower and upper numeric thresholds. | `df-script://docs/col.clip` |
| [**`.copySign`**](https://df-script.js.org/docs/col.copySign) | Returns absolute value of expr with the sign of other. | `df-script://docs/col.copySign` |
| [**`.corr`**](https://df-script.js.org/docs/col.corr) | Aggregation: Computes the Pearson correlation coefficient between this column and another column expression or numeric array. | `df-script://docs/col.corr` |
| [**`.cos`**](https://df-script.js.org/docs/col.cos) | Computes the cosine of the column values. | `df-script://docs/col.cos` |
| [**`.cosh`**](https://df-script.js.org/docs/col.cosh) | Computes the hyperbolic cosine of the column values. | `df-script://docs/col.cosh` |
| [**`.cot`**](https://df-script.js.org/docs/col.cot) | Computes the cotangent of the column values. | `df-script://docs/col.cot` |
| [**`.count`**](https://df-script.js.org/docs/col.count) | Aggregation: Returns the count of records inside the group or column. | `df-script://docs/col.count` |
| [**`.cov`**](https://df-script.js.org/docs/col.cov) | Aggregation: Computes the sample covariance between this column and another column expression or numeric array. | `df-script://docs/col.cov` |
| [**`.cumCount`**](https://df-script.js.org/docs/col.cumCount) | Window: Computes cumulative count. | `df-script://docs/col.cumCount` |
| [**`.cumMax`**](https://df-script.js.org/docs/col.cumMax) | Window: Computes cumulative maximum value. | `df-script://docs/col.cumMax` |
| [**`.cumMin`**](https://df-script.js.org/docs/col.cumMin) | Window: Computes cumulative minimum value. | `df-script://docs/col.cumMin` |
| [**`.cumProd`**](https://df-script.js.org/docs/col.cumProd) | Window: Computes cumulative product of values. | `df-script://docs/col.cumProd` |
| [**`.cumSum`**](https://df-script.js.org/docs/col.cumSum) | Window: Computes cumulative sum of values. | `df-script://docs/col.cumSum` |
| [**`.degrees`**](https://df-script.js.org/docs/col.degrees) | Converts angles from radians to degrees. | `df-script://docs/col.degrees` |
| [**`.div`**](https://df-script.js.org/docs/col.div) | Divides column values by a scalar or another column expression. | `df-script://docs/col.div` |
| [**`.dot`**](https://df-script.js.org/docs/col.dot) | Aggregation: Computes the dot product between this column and another column expression, numeric scalar, or array. | `df-script://docs/col.dot` |
| [**`.entropy`**](https://df-script.js.org/docs/col.entropy) | Aggregation: Computes the Shannon entropy of a column or group. | `df-script://docs/col.entropy` |
| [**`.eq`**](https://df-script.js.org/docs/col.eq) | Boolean comparison: Returns true if column values match the specified value exactly under Kleene logic. | `df-script://docs/col.eq` |
| [**`.eqMissing`**](https://df-script.js.org/docs/col.eqMissing) | Equivalence comparison that treats null and missing values as equal to each other. | `df-script://docs/col.eqMissing` |
| [**`.ewmKurt`**](https://df-script.js.org/docs/col.ewmKurt) | Window: Computes exponentially weighted moving kurtosis. | `df-script://docs/col.ewmKurt` |
| [**`.ewmMean`**](https://df-script.js.org/docs/col.ewmMean) | Window: Computes exponentially weighted moving average (mean). | `df-script://docs/col.ewmMean` |
| [**`.ewmSkew`**](https://df-script.js.org/docs/col.ewmSkew) | Window: Computes exponentially weighted moving skewness. | `df-script://docs/col.ewmSkew` |
| [**`.ewmStd`**](https://df-script.js.org/docs/col.ewmStd) | Window: Computes exponentially weighted moving standard deviation. | `df-script://docs/col.ewmStd` |
| [**`.ewmSum`**](https://df-script.js.org/docs/col.ewmSum) | Window: Computes exponentially weighted moving sum. | `df-script://docs/col.ewmSum` |
| [**`.ewmVariance`**](https://df-script.js.org/docs/col.ewmVariance) | Window: Computes exponentially weighted moving variance. | `df-script://docs/col.ewmVariance` |
| [**`.exp`**](https://df-script.js.org/docs/col.exp) | Computes natural exponent (e^x) of the column values. | `df-script://docs/col.exp` |
| [**`.expm1`**](https://df-script.js.org/docs/col.expm1) | Computes e^x - 1 for each element in the column. | `df-script://docs/col.expm1` |
| [**`.fill`**](https://df-script.js.org/docs/col.fill) | Replaces targeted values ("null", "nan", or "all") with a specified value or strategy. | `df-script://docs/col.fill` |
| [**`.filter`**](https://df-script.js.org/docs/col.filter) | Filters elements of the column expression where the predicate evaluates to truthy. | `df-script://docs/col.filter` |
| [**`.first`**](https://df-script.js.org/docs/col.first) | Aggregation: Finds the first value in the group. | `df-script://docs/col.first` |
| [**`.floor`**](https://df-script.js.org/docs/col.floor) | Rounds column values down to the nearest integer. | `df-script://docs/col.floor` |
| [**`.floorDiv`**](https://df-script.js.org/docs/col.floorDiv) | Performs integer division floor(x / y) on column values. | `df-script://docs/col.floorDiv` |
| [**`.ge`**](https://df-script.js.org/docs/col.ge) | Boolean comparison: Returns true if greater than or equal to argument. | `df-script://docs/col.ge` |
| [**`.gt`**](https://df-script.js.org/docs/col.gt) | Boolean comparison: Returns true if column value is greater than argument. | `df-script://docs/col.gt` |
| [**`.hypot`**](https://df-script.js.org/docs/col.hypot) | Computes the hypotenuse sqrt(x^2 + y^2) of two values. | `df-script://docs/col.hypot` |
| [**`.implode`**](https://df-script.js.org/docs/col.implode) | Aggregation: Combines all values in the group into a single array/list cell. | `df-script://docs/col.implode` |
| [**`.isClose`**](https://df-script.js.org/docs/col.isClose) | Determines if floating-point values are approximately equal within tolerances. | `df-script://docs/col.isClose` |
| [**`.isFinite`**](https://df-script.js.org/docs/col.isFinite) | Checks if values are finite numbers (not NaN or Infinity). | `df-script://docs/col.isFinite` |
| [**`.isIn`**](https://df-script.js.org/docs/col.isIn) | Checks if column values are members of a specified array or list. | `df-script://docs/col.isIn` |
| [**`.isInfinite`**](https://df-script.js.org/docs/col.isInfinite) | Checks if values are positive or negative Infinity. | `df-script://docs/col.isInfinite` |
| [**`.isNan`**](https://df-script.js.org/docs/col.isNan) | Checks if values are NaN. | `df-script://docs/col.isNan` |
| [**`.isNDistinct`**](https://df-script.js.org/docs/col.isNDistinct) | Checks if column values match the N-th distinct value by positive or negative index position. | `df-script://docs/col.isNDistinct` |
| [**`.isNull`**](https://df-script.js.org/docs/col.isNull) | Checks if column values are null, undefined, or missing. | `df-script://docs/col.isNull` |
| [**`.isUnique`**](https://df-script.js.org/docs/col.isUnique) | Checks if values occur exactly once in the column. | `df-script://docs/col.isUnique` |
| [**`.kurtosis`**](https://df-script.js.org/docs/col.kurtosis) | Aggregation: Computes the kurtosis (peakedness/tailedness) of a numeric column. | `df-script://docs/col.kurtosis` |
| [**`.lag`**](https://df-script.js.org/docs/col.lag) | Window: Shifts values down by offset, filling missing slots with default value. | `df-script://docs/col.lag` |
| [**`.last`**](https://df-script.js.org/docs/col.last) | Aggregation: Finds the last value in the group. | `df-script://docs/col.last` |
| [**`.le`**](https://df-script.js.org/docs/col.le) | Boolean comparison: Returns true if less than or equal to argument. | `df-script://docs/col.le` |
| [**`.lead`**](https://df-script.js.org/docs/col.lead) | Window: Shifts values up by offset, filling missing slots with default value. | `df-script://docs/col.lead` |
| [**`.log`**](https://df-script.js.org/docs/col.log) | Computes the logarithm of positive values with a specified base. | `df-script://docs/col.log` |
| [**`.log1p`**](https://df-script.js.org/docs/col.log1p) | Computes natural logarithm of 1 + x. | `df-script://docs/col.log1p` |
| [**`.lt`**](https://df-script.js.org/docs/col.lt) | Boolean comparison: Returns true if less than argument. | `df-script://docs/col.lt` |
| [**`.max`**](https://df-script.js.org/docs/col.max) | Aggregation: Finds the maximum value in the group. | `df-script://docs/col.max` |
| [**`.maxBy`**](https://df-script.js.org/docs/col.maxBy) | Aggregation: Finds the value in this column corresponding to the maximum value in the `by` expression. | `df-script://docs/col.maxBy` |
| [**`.mean`**](https://df-script.js.org/docs/col.mean) | Aggregation: Computes the arithmetic mean of elements in the group. | `df-script://docs/col.mean` |
| [**`.median`**](https://df-script.js.org/docs/col.median) | Aggregation: Computes the 50th percentile median. | `df-script://docs/col.median` |
| [**`.min`**](https://df-script.js.org/docs/col.min) | Aggregation: Finds the minimum value in the group. | `df-script://docs/col.min` |
| [**`.minBy`**](https://df-script.js.org/docs/col.minBy) | Aggregation: Finds the value in this column corresponding to the minimum value in the `by` expression. | `df-script://docs/col.minBy` |
| [**`.mod`**](https://df-script.js.org/docs/col.mod) | Computes modulo remainder (x % y) of column values. | `df-script://docs/col.mod` |
| [**`.mode`**](https://df-script.js.org/docs/col.mode) | Aggregation: Finds the statistical mode (most frequent value). | `df-script://docs/col.mode` |
| [**`.mul`**](https://df-script.js.org/docs/col.mul) | Multiplies column values by a scalar or another column expression. | `df-script://docs/col.mul` |
| [**`.nanMax`**](https://df-script.js.org/docs/col.nanMax) | Aggregation: Finds the maximum value in the group, taking NaN values into account (NaN propagates). | `df-script://docs/col.nanMax` |
| [**`.nanMin`**](https://df-script.js.org/docs/col.nanMin) | Aggregation: Finds the minimum value in the group, taking NaN values into account (NaN propagates). | `df-script://docs/col.nanMin` |
| [**`.not`**](https://df-script.js.org/docs/col.not) | Logical negation. | `df-script://docs/col.not` |
| [**`.nullCount`**](https://df-script.js.org/docs/col.nullCount) | Aggregation: Counts the number of null or missing records. | `df-script://docs/col.nullCount` |
| [**`.nUnique`**](https://df-script.js.org/docs/col.nUnique) | Aggregation: Computes number of unique elements. | `df-script://docs/col.nUnique` |
| [**`.or`**](https://df-script.js.org/docs/col.or) | Logical OR check supporting Kleene logic. | `df-script://docs/col.or` |
| [**`.over`**](https://df-script.js.org/docs/col.over) | Executes a window aggregation partitioned by column keys. | `df-script://docs/col.over` |
| [**`.pow`**](https://df-script.js.org/docs/col.pow) | Raises column values to the specified power. | `df-script://docs/col.pow` |
| [**`.product`**](https://df-script.js.org/docs/col.product) | Aggregation: Computes the product of all elements in the group. | `df-script://docs/col.product` |
| [**`.quantile`**](https://df-script.js.org/docs/col.quantile) | Aggregation: Computes the specific quantile values (0.0 to 1.0). | `df-script://docs/col.quantile` |
| [**`.radians`**](https://df-script.js.org/docs/col.radians) | Converts angles from degrees to radians. | `df-script://docs/col.radians` |
| [**`.rand`**](https://df-script.js.org/docs/col.rand) | Fills sequence with pseudo-random generated floats or integers. | `df-script://docs/col.rand` |
| [**`.rank`**](https://df-script.js.org/docs/col.rank) | Window: Computes rank within group partition. | `df-script://docs/col.rank` |
| [**`.reverse`**](https://df-script.js.org/docs/col.reverse) | Reverses the order of values in the column. | `df-script://docs/col.reverse` |
| [**`.rolling`**](https://df-script.js.org/docs/col.rolling) | Window: Computes a rolling window reduction using a ColumnExpression or a custom callback function. | `df-script://docs/col.rolling` |
| [**`.rollingMax`**](https://df-script.js.org/docs/col.rollingMax) | Window: Computes rolling window maximum value. | `df-script://docs/col.rollingMax` |
| [**`.rollingMean`**](https://df-script.js.org/docs/col.rollingMean) | Window: Computes rolling window mean average. | `df-script://docs/col.rollingMean` |
| [**`.rollingMedian`**](https://df-script.js.org/docs/col.rollingMedian) | Window: Computes rolling window median value. | `df-script://docs/col.rollingMedian` |
| [**`.rollingMin`**](https://df-script.js.org/docs/col.rollingMin) | Window: Computes rolling window minimum value. | `df-script://docs/col.rollingMin` |
| [**`.rollingQuantile`**](https://df-script.js.org/docs/col.rollingQuantile) | Window: Computes rolling window quantile value. | `df-script://docs/col.rollingQuantile` |
| [**`.rollingRank`**](https://df-script.js.org/docs/col.rollingRank) | Window: Computes rolling window rank. | `df-script://docs/col.rollingRank` |
| [**`.rollingStd`**](https://df-script.js.org/docs/col.rollingStd) | Window: Computes rolling window standard deviation. | `df-script://docs/col.rollingStd` |
| [**`.rollingSum`**](https://df-script.js.org/docs/col.rollingSum) | Window: Computes rolling window sum. | `df-script://docs/col.rollingSum` |
| [**`.round`**](https://df-script.js.org/docs/col.round) | Rounds values to a specific scale of decimal digits. | `df-script://docs/col.round` |
| [**`.roundSigFigs`**](https://df-script.js.org/docs/col.roundSigFigs) | Rounds values to a specific number of significant figures. | `df-script://docs/col.roundSigFigs` |
| [**`.rowNumber`**](https://df-script.js.org/docs/col.rowNumber) | Window: Computes 1-indexed row number count within group partitions. | `df-script://docs/col.rowNumber` |
| [**`.shift`**](https://df-script.js.org/docs/col.shift) | Shifts values by the given number of rows, filling newly introduced slots with null. Positive offsets shift values down (lag); negative offsets shift values up (lead). | `df-script://docs/col.shift` |
| [**`.sign`**](https://df-script.js.org/docs/col.sign) | Returns sign indicator of column values (-1, 0, or 1). | `df-script://docs/col.sign` |
| [**`.sin`**](https://df-script.js.org/docs/col.sin) | Computes the sine of the column values. | `df-script://docs/col.sin` |
| [**`.sinh`**](https://df-script.js.org/docs/col.sinh) | Computes the hyperbolic sine of the column values. | `df-script://docs/col.sinh` |
| [**`.skew`**](https://df-script.js.org/docs/col.skew) | Aggregation: Computes the sample skewness as the Fisher-Pearson coefficient of skewness. | `df-script://docs/col.skew` |
| [**`.spearmanCorr`**](https://df-script.js.org/docs/col.spearmanCorr) | Aggregation: Computes the Spearman rank correlation coefficient. | `df-script://docs/col.spearmanCorr` |
| [**`.sqrt`**](https://df-script.js.org/docs/col.sqrt) | Computes the square root of non-negative column values. | `df-script://docs/col.sqrt` |
| [**`.std`**](https://df-script.js.org/docs/col.std) | Aggregation: Computes sample standard deviation. | `df-script://docs/col.std` |
| [**`.sub`**](https://df-script.js.org/docs/col.sub) | Subtracts a scalar or another column expression. | `df-script://docs/col.sub` |
| [**`.sum`**](https://df-script.js.org/docs/col.sum) | Aggregation: Computes the sum of elements in the group. | `df-script://docs/col.sum` |
| [**`.tan`**](https://df-script.js.org/docs/col.tan) | Computes the tangent of the column values. | `df-script://docs/col.tan` |
| [**`.tanh`**](https://df-script.js.org/docs/col.tanh) | Computes the hyperbolic tangent of the column values. | `df-script://docs/col.tanh` |
| [**`.trunc`**](https://df-script.js.org/docs/col.trunc) | Truncates fractional digits of column values. | `df-script://docs/col.trunc` |
| [**`.variance`**](https://df-script.js.org/docs/col.variance) | Aggregation: Computes sample variance. | `df-script://docs/col.variance` |
| [**`.wAvg`**](https://df-script.js.org/docs/col.wAvg) | Aggregation: Computes weighted average. | `df-script://docs/col.wAvg` |
| [**`.xor`**](https://df-script.js.org/docs/col.xor) | Logical XOR check. | `df-script://docs/col.xor` |

</details>

### String Namespace (`.str`)

<details>
<summary><strong>View all <code>.str</code> methods</strong> (48)</summary>

| Method | Description | MCP |
| :--- | :--- | :--- |
| [**`.str.concat`**](https://df-script.js.org/docs/col.str.concat) | Concatenates string elements with another string value or expression. | `df-script://docs/col.str.concat` |
| [**`.str.contains`**](https://df-script.js.org/docs/col.str.contains) | Checks if a string contains the search substring pattern (supports Regex). | `df-script://docs/col.str.contains` |
| [**`.str.containsAny`**](https://df-script.js.org/docs/col.str.containsAny) | Checks if a string contains any of the search patterns. | `df-script://docs/col.str.containsAny` |
| [**`.str.countMatches`**](https://df-script.js.org/docs/col.str.countMatches) | Counts occurrences of a substring or regular expression match in each string element. | `df-script://docs/col.str.countMatches` |
| [**`.str.decode`**](https://df-script.js.org/docs/col.str.decode) | Decodes hex or base64 encoded string column values into string. | `df-script://docs/col.str.decode` |
| [**`.str.decodeUriComponent`**](https://df-script.js.org/docs/col.str.decodeUriComponent) | Decodes Uniform Resource Identifier (URI) components. | `df-script://docs/col.str.decodeUriComponent` |
| [**`.str.encode`**](https://df-script.js.org/docs/col.str.encode) | Encodes string column values into hex or base64. | `df-script://docs/col.str.encode` |
| [**`.str.encodeUriComponent`**](https://df-script.js.org/docs/col.str.encodeUriComponent) | Encodes Uniform Resource Identifier (URI) components. | `df-script://docs/col.str.encodeUriComponent` |
| [**`.str.endsWith`**](https://df-script.js.org/docs/col.str.endsWith) | Checks if string ends with a suffix. | `df-script://docs/col.str.endsWith` |
| [**`.str.escapeRegex`**](https://df-script.js.org/docs/col.str.escapeRegex) | Escapes special regular expression characters in string elements. | `df-script://docs/col.str.escapeRegex` |
| [**`.str.explode`**](https://df-script.js.org/docs/col.str.explode) | Splits strings into lists of single characters. | `df-script://docs/col.str.explode` |
| [**`.str.extract`**](https://df-script.js.org/docs/col.str.extract) | Extracts a captured group from the first regex match. | `df-script://docs/col.str.extract` |
| [**`.str.extractAll`**](https://df-script.js.org/docs/col.str.extractAll) | Extracts all occurrences matching a regular expression pattern. | `df-script://docs/col.str.extractAll` |
| [**`.str.extractGroups`**](https://df-script.js.org/docs/col.str.extractGroups) | Extracts all captured groups from the first regex match into a structured object (struct). | `df-script://docs/col.str.extractGroups` |
| [**`.str.extractMany`**](https://df-script.js.org/docs/col.str.extractMany) | Extracts the first regex match for each pattern in a list of patterns. | `df-script://docs/col.str.extractMany` |
| [**`.str.find`**](https://df-script.js.org/docs/col.str.find) | Return the byte offset of the first substring matching a pattern. Returns null if pattern is not found. | `df-script://docs/col.str.find` |
| [**`.str.findMany`**](https://df-script.js.org/docs/col.str.findMany) | Return the starting byte offset of each match for multiple patterns. | `df-script://docs/col.str.findMany` |
| [**`.str.join`**](https://df-script.js.org/docs/col.str.join) | Joins a list of string elements into a single string using a delimiter. Accepts `JoinArrayOptions` (`{ ignoreNulls, nullValue, prefix, suffix, limit, truncationMarker, valueFormatter }`). | `df-script://docs/col.str.join` |
| [**`.str.jsonDecode`**](https://df-script.js.org/docs/col.str.jsonDecode) | Decodes JSON string elements into parsed values (objects, arrays, or primitives). Reuses `safeJsonParse` utility. | `df-script://docs/col.str.jsonDecode` |
| [**`.str.jsonPathMatch`**](https://df-script.js.org/docs/col.str.jsonPathMatch) | Extracts fields or array elements from JSON strings using JSONPath syntax. | `df-script://docs/col.str.jsonPathMatch` |
| [**`.str.lenBytes`**](https://df-script.js.org/docs/col.str.lenBytes) | Returns string length in UTF-8 encoded bytes. | `df-script://docs/col.str.lenBytes` |
| [**`.str.lenChars`**](https://df-script.js.org/docs/col.str.lenChars) | Returns string length in character count. | `df-script://docs/col.str.lenChars` |
| [**`.str.normalize`**](https://df-script.js.org/docs/col.str.normalize) | Normalizes Unicode strings using standard normalization forms (NFC, NFD, NFKC, NFKD). | `df-script://docs/col.str.normalize` |
| [**`.str.padEnd`**](https://df-script.js.org/docs/col.str.padEnd) | Pads end of strings to specified width. | `df-script://docs/col.str.padEnd` |
| [**`.str.padStart`**](https://df-script.js.org/docs/col.str.padStart) | Pads start of strings to specified width. | `df-script://docs/col.str.padStart` |
| [**`.str.replace`**](https://df-script.js.org/docs/col.str.replace) | Replaces the first occurrence matching a string pattern. | `df-script://docs/col.str.replace` |
| [**`.str.replaceAll`**](https://df-script.js.org/docs/col.str.replaceAll) | Replaces all occurrences matching a string pattern or global regular expression. | `df-script://docs/col.str.replaceAll` |
| [**`.str.replaceMany`**](https://df-script.js.org/docs/col.str.replaceMany) | Replaces multiple string patterns simultaneously or sequentially with their respective replacements. Matches Polars `.str.replaceMany()` behavior, accepting pattern/replacement arrays or a pattern-to-replacement map dictionary. | `df-script://docs/col.str.replaceMany` |
| [**`.str.reverse`**](https://df-script.js.org/docs/col.str.reverse) | Reverses characters in each string element. | `df-script://docs/col.str.reverse` |
| [**`.str.slice`**](https://df-script.js.org/docs/col.str.slice) | Extracts a substring slice using start offset and length. | `df-script://docs/col.str.slice` |
| [**`.str.split`**](https://df-script.js.org/docs/col.str.split) | Splits strings into lists by delimiter with optional regex, limit, inclusive, exact padding, and strict validation. | `df-script://docs/col.str.split` |
| [**`.str.startsWith`**](https://df-script.js.org/docs/col.str.startsWith) | Checks if string starts with a prefix. | `df-script://docs/col.str.startsWith` |
| [**`.str.stripPrefix`**](https://df-script.js.org/docs/col.str.stripPrefix) | Strips matching prefix substring from start of string. | `df-script://docs/col.str.stripPrefix` |
| [**`.str.stripSuffix`**](https://df-script.js.org/docs/col.str.stripSuffix) | Strips matching suffix substring from end of string. | `df-script://docs/col.str.stripSuffix` |
| [**`.str.strptime`**](https://df-script.js.org/docs/col.str.strptime) | Parses date/time string into Datetime. | `df-script://docs/col.str.strptime` |
| [**`.str.toCamelCase`**](https://df-script.js.org/docs/col.str.toCamelCase) | Converts string casing to camelCase. | `df-script://docs/col.str.toCamelCase` |
| [**`.str.toDate`**](https://df-script.js.org/docs/col.str.toDate) | Parses string into a UTC-midnight `Date` object (`dateOnly: true`), returning `null` for invalid or unparseable inputs. | `df-script://docs/col.str.toDate` |
| [**`.str.toDatetime`**](https://df-script.js.org/docs/col.str.toDatetime) | Parses string into a `Date` object preserving time and timezone information, returning `null` for invalid inputs. | `df-script://docs/col.str.toDatetime` |
| [**`.str.toDecimal`**](https://df-script.js.org/docs/col.str.toDecimal) | Converts string into numeric decimal representation. | `df-script://docs/col.str.toDecimal` |
| [**`.str.toInteger`**](https://df-script.js.org/docs/col.str.toInteger) | Parses string into integer number. | `df-script://docs/col.str.toInteger` |
| [**`.str.toKebabCase`**](https://df-script.js.org/docs/col.str.toKebabCase) | Converts string casing to kebab-case. | `df-script://docs/col.str.toKebabCase` |
| [**`.str.toLowerCase`**](https://df-script.js.org/docs/col.str.toLowerCase) | Converts all string elements in the column to lowercase. | `df-script://docs/col.str.toLowerCase` |
| [**`.str.toPascalCase`**](https://df-script.js.org/docs/col.str.toPascalCase) | Converts string casing to PascalCase. | `df-script://docs/col.str.toPascalCase` |
| [**`.str.toSnakeCase`**](https://df-script.js.org/docs/col.str.toSnakeCase) | Converts string casing to snake_case. | `df-script://docs/col.str.toSnakeCase` |
| [**`.str.toTime`**](https://df-script.js.org/docs/col.str.toTime) | Parses string into time component representation. | `df-script://docs/col.str.toTime` |
| [**`.str.toTitleCase`**](https://df-script.js.org/docs/col.str.toTitleCase) | Converts string casing to Title Case. | `df-script://docs/col.str.toTitleCase` |
| [**`.str.toUpperCase`**](https://df-script.js.org/docs/col.str.toUpperCase) | Converts all string elements in the column to uppercase. | `df-script://docs/col.str.toUpperCase` |
| [**`.str.trim`**](https://df-script.js.org/docs/col.str.trim) | Trims leading and trailing characters (whitespace by default) from each string element. | `df-script://docs/col.str.trim` |

</details>

### Temporal Namespace (`.dt`)

<details>
<summary><strong>View all <code>.dt</code> methods</strong> (37)</summary>

| Method | Description | MCP |
| :--- | :--- | :--- |
| [**`.dt.castTimeUnit`**](https://df-script.js.org/docs/col.dt.castTimeUnit) | Casts the schema time unit of a Datetime column (`"ms"`, `"us"`, `"ns"`). This is a metadata-only operation — underlying millisecond Date timestamps are preserved. | `df-script://docs/col.dt.castTimeUnit` |
| [**`.dt.century`**](https://df-script.js.org/docs/col.dt.century) | Extracts the 1-indexed century component (e.g. 21 for 2026) from a Datetime column. | `df-script://docs/col.dt.century` |
| [**`.dt.convertTimeZone`**](https://df-script.js.org/docs/col.dt.convertTimeZone) | Converts a Datetime column to a different IANA timezone. Preserves the exact UTC epoch instant while changing the timezone label, affecting how local wall-clock component extractors (`hour()`, `day()`, etc.) and `strftime` interpret values. Requires the column to already be timezone-aware; use `replace({ timeZone })` to assign a timezone to a naive column first. | `df-script://docs/col.dt.convertTimeZone` |
| [**`.dt.date`**](https://df-script.js.org/docs/col.dt.date) | Extracts the Date object component from a Datetime column, truncating time to 00:00:00.000 UTC. | `df-script://docs/col.dt.date` |
| [**`.dt.day`**](https://df-script.js.org/docs/col.dt.day) | Extracts the calendar day component (1-31) from a Datetime column. | `df-script://docs/col.dt.day` |
| [**`.dt.daysInMonth`**](https://df-script.js.org/docs/col.dt.daysInMonth) | Extracts the total number of days in the month (28-31) for each Datetime value. | `df-script://docs/col.dt.daysInMonth` |
| [**`.dt.hour`**](https://df-script.js.org/docs/col.dt.hour) | Extracts the local hour component (0-23) from a Datetime column. | `df-script://docs/col.dt.hour` |
| [**`.dt.isBusinessDay`**](https://df-script.js.org/docs/col.dt.isBusinessDay) | Evaluates whether each Datetime value falls on a business day. Supports custom weekend day definitions and holiday arrays or timestamp sets. | `df-script://docs/col.dt.isBusinessDay` |
| [**`.dt.isLeapYear`**](https://df-script.js.org/docs/col.dt.isLeapYear) | Checks if the calendar year of a Datetime value is a leap year (366 days). | `df-script://docs/col.dt.isLeapYear` |
| [**`.dt.isoYear`**](https://df-script.js.org/docs/col.dt.isoYear) | Extracts the ISO 8601 week-numbering year from a Datetime column. | `df-script://docs/col.dt.isoYear` |
| [**`.dt.microsecond`**](https://df-script.js.org/docs/col.dt.microsecond) | Extracts the microsecond component (0-999,000) scaled from Datetime millisecond precision. | `df-script://docs/col.dt.microsecond` |
| [**`.dt.millennium`**](https://df-script.js.org/docs/col.dt.millennium) | Extracts the 1-indexed millennium component index (e.g. 3 for the year 2026) from a Datetime column. | `df-script://docs/col.dt.millennium` |
| [**`.dt.millisecond`**](https://df-script.js.org/docs/col.dt.millisecond) | Extracts the millisecond component (0-999) from a Datetime column. | `df-script://docs/col.dt.millisecond` |
| [**`.dt.minute`**](https://df-script.js.org/docs/col.dt.minute) | Extracts the minute component (0-59) from a Datetime column. | `df-script://docs/col.dt.minute` |
| [**`.dt.month`**](https://df-script.js.org/docs/col.dt.month) | Extracts the calendar month component (1-12) from a Datetime column. | `df-script://docs/col.dt.month` |
| [**`.dt.monthEnd`**](https://df-script.js.org/docs/col.dt.monthEnd) | Returns a Datetime column shifted to the last calendar day of the month at 00:00:00.000 UTC. | `df-script://docs/col.dt.monthEnd` |
| [**`.dt.monthStart`**](https://df-script.js.org/docs/col.dt.monthStart) | Returns a Datetime column shifted to the first calendar day of the month at 00:00:00.000 UTC. | `df-script://docs/col.dt.monthStart` |
| [**`.dt.nanosecond`**](https://df-script.js.org/docs/col.dt.nanosecond) | Extracts the nanosecond component (0-999,000,000) scaled from Datetime millisecond precision. | `df-script://docs/col.dt.nanosecond` |
| [**`.dt.offsetDay`**](https://df-script.js.org/docs/col.dt.offsetDay) | Offsets a Datetime column by N calendar days (numeric constant, column reference, or expression). Reuses $df.duration({ d: n }) and expression addition math under the hood. | `df-script://docs/col.dt.offsetDay` |
| [**`.dt.ordinalDay`**](https://df-script.js.org/docs/col.dt.ordinalDay) | Extracts the day of the year (1-366) from a Datetime column. | `df-script://docs/col.dt.ordinalDay` |
| [**`.dt.quarter`**](https://df-script.js.org/docs/col.dt.quarter) | Extracts the calendar quarter of the year (1-4) from a Datetime column. | `df-script://docs/col.dt.quarter` |
| [**`.dt.replace`**](https://df-script.js.org/docs/col.dt.replace) | Replaces specific date and time components (`year`, `month`, `day`, `hour`, `minute`, `second`, `ms`, `timeZone`) of a Datetime column. Unspecified components are preserved from the original value. When `timeZone` is provided in options, components are interpreted in that timezone. Note: `month` is 1-indexed (1 = January, 12 = December); `day` is 1-indexed (1-31). | `df-script://docs/col.dt.replace` |
| [**`.dt.second`**](https://df-script.js.org/docs/col.dt.second) | Extracts the second component (0-59) from a Datetime column. | `df-script://docs/col.dt.second` |
| [**`.dt.strftime`**](https://df-script.js.org/docs/col.dt.strftime) | Formats Datetime values into custom formatted strings using strftime directive pattern tokens. Automatically applies the column's assigned timezone unless explicitly overridden in options. | `df-script://docs/col.dt.strftime` |
| [**`.dt.time`**](https://df-script.js.org/docs/col.dt.time) | Extracts the time component formatted string (`"HH:MM:SS.mmm"`) from a Datetime column. | `df-script://docs/col.dt.time` |
| [**`.dt.timestamp`**](https://df-script.js.org/docs/col.dt.timestamp) | Returns the epoch duration timestamp offset in the specified time resolution unit. | `df-script://docs/col.dt.timestamp` |
| [**`.dt.totalDays`**](https://df-script.js.org/docs/col.dt.totalDays) | Converts a Duration value (in milliseconds) to total days count. | `df-script://docs/col.dt.totalDays` |
| [**`.dt.totalHours`**](https://df-script.js.org/docs/col.dt.totalHours) | Converts a Duration value (in milliseconds) to total hours count. | `df-script://docs/col.dt.totalHours` |
| [**`.dt.totalMicroseconds`**](https://df-script.js.org/docs/col.dt.totalMicroseconds) | Converts Duration to microsecond count. | `df-script://docs/col.dt.totalMicroseconds` |
| [**`.dt.totalMilliseconds`**](https://df-script.js.org/docs/col.dt.totalMilliseconds) | Converts Duration to millisecond count. | `df-script://docs/col.dt.totalMilliseconds` |
| [**`.dt.totalMinutes`**](https://df-script.js.org/docs/col.dt.totalMinutes) | Converts Duration to floating point minutes. | `df-script://docs/col.dt.totalMinutes` |
| [**`.dt.totalNanoseconds`**](https://df-script.js.org/docs/col.dt.totalNanoseconds) | Converts Duration to nanosecond count. | `df-script://docs/col.dt.totalNanoseconds` |
| [**`.dt.totalSeconds`**](https://df-script.js.org/docs/col.dt.totalSeconds) | Converts Duration to floating point seconds. | `df-script://docs/col.dt.totalSeconds` |
| [**`.dt.utcOffset`**](https://df-script.js.org/docs/col.dt.utcOffset) | Returns the UTC offset of a timezone for a given Datetime value. Supports returning the total offset, the standard (base) offset, or just the daylight saving time component, in multiple output formats. | `df-script://docs/col.dt.utcOffset` |
| [**`.dt.week`**](https://df-script.js.org/docs/col.dt.week) | Extracts the ISO 8601 week number (1-53) from a Datetime column. | `df-script://docs/col.dt.week` |
| [**`.dt.weekday`**](https://df-script.js.org/docs/col.dt.weekday) | Extracts weekday component (1=Monday, 7=Sunday). | `df-script://docs/col.dt.weekday` |
| [**`.dt.year`**](https://df-script.js.org/docs/col.dt.year) | Extracts the year component from a Datetime column. | `df-script://docs/col.dt.year` |

</details>

### Array Namespace (`.arr`)

<details>
<summary><strong>View all <code>.arr</code> methods</strong> (35)</summary>

| Method | Description | MCP |
| :--- | :--- | :--- |
| [**`.arr.agg`**](https://df-script.js.org/docs/col.arr.agg) | Applies an aggregation expression or element-wise calculation over each array cell. | `df-script://docs/col.arr.agg` |
| [**`.arr.all`**](https://df-script.js.org/docs/col.arr.all) | Returns true if all items in nested list cells are truthy. | `df-script://docs/col.arr.all` |
| [**`.arr.any`**](https://df-script.js.org/docs/col.arr.any) | Returns true if any item in nested list cells is truthy. | `df-script://docs/col.arr.any` |
| [**`.arr.argMax`**](https://df-script.js.org/docs/col.arr.argMax) | Finds the index of the maximum value in each array. | `df-script://docs/col.arr.argMax` |
| [**`.arr.argMin`**](https://df-script.js.org/docs/col.arr.argMin) | Finds the index of the minimum value in each array. | `df-script://docs/col.arr.argMin` |
| [**`.arr.contains`**](https://df-script.js.org/docs/col.arr.contains) | Checks if nested lists contain item. | `df-script://docs/col.arr.contains` |
| [**`.arr.containsAll`**](https://df-script.js.org/docs/col.arr.containsAll) | Checks if nested lists contain all elements in items. | `df-script://docs/col.arr.containsAll` |
| [**`.arr.containsAny`**](https://df-script.js.org/docs/col.arr.containsAny) | Checks if nested lists contain any element in items. | `df-script://docs/col.arr.containsAny` |
| [**`.arr.countMatches`**](https://df-script.js.org/docs/col.arr.countMatches) | Counts occurrence frequency of item inside nested lists. | `df-script://docs/col.arr.countMatches` |
| [**`.arr.eval`**](https://df-script.js.org/docs/col.arr.eval) | Evaluates subExpr element-wise across array lists. | `df-script://docs/col.arr.eval` |
| [**`.arr.explode`**](https://df-script.js.org/docs/col.arr.explode) | Expands lists into row-wise elements and produces an index mapping for DataFrame unnesting. | `df-script://docs/col.arr.explode` |
| [**`.arr.filter`**](https://df-script.js.org/docs/col.arr.filter) | Filters elements of list columns matching a boolean sub-expression. | `df-script://docs/col.arr.filter` |
| [**`.arr.first`**](https://df-script.js.org/docs/col.arr.first) | Returns the first element of each list. | `df-script://docs/col.arr.first` |
| [**`.arr.gather`**](https://df-script.js.org/docs/col.arr.gather) | Gathers specific indices from each nested list. | `df-script://docs/col.arr.gather` |
| [**`.arr.gatherEvery`**](https://df-script.js.org/docs/col.arr.gatherEvery) | Gather element slices with custom steps. | `df-script://docs/col.arr.gatherEvery` |
| [**`.arr.get`**](https://df-script.js.org/docs/col.arr.get) | Extracts a single list element by its index position. | `df-script://docs/col.arr.get` |
| [**`.arr.join`**](https://df-script.js.org/docs/col.arr.join) | Joins elements of list columns into a single string column. | `df-script://docs/col.arr.join` |
| [**`.arr.last`**](https://df-script.js.org/docs/col.arr.last) | Returns the last element of each list. | `df-script://docs/col.arr.last` |
| [**`.arr.len`**](https://df-script.js.org/docs/col.arr.len) | Returns the length of each list inside the column cell. | `df-script://docs/col.arr.len` |
| [**`.arr.max`**](https://df-script.js.org/docs/col.arr.max) | Returns the maximum value of elements inside each list. | `df-script://docs/col.arr.max` |
| [**`.arr.mean`**](https://df-script.js.org/docs/col.arr.mean) | Returns average of elements inside each list. | `df-script://docs/col.arr.mean` |
| [**`.arr.median`**](https://df-script.js.org/docs/col.arr.median) | Returns statistical median inside each list. | `df-script://docs/col.arr.median` |
| [**`.arr.min`**](https://df-script.js.org/docs/col.arr.min) | Returns minimum of elements inside each list. | `df-script://docs/col.arr.min` |
| [**`.arr.mode`**](https://df-script.js.org/docs/col.arr.mode) | Returns the mode value inside each list. | `df-script://docs/col.arr.mode` |
| [**`.arr.nUnique`**](https://df-script.js.org/docs/col.arr.nUnique) | Returns the unique count of elements inside each list. | `df-script://docs/col.arr.nUnique` |
| [**`.arr.reverse`**](https://df-script.js.org/docs/col.arr.reverse) | Reverses elements of list columns. | `df-script://docs/col.arr.reverse` |
| [**`.arr.shift`**](https://df-script.js.org/docs/col.arr.shift) | Shifts elements of list columns by N offsets. | `df-script://docs/col.arr.shift` |
| [**`.arr.slice`**](https://df-script.js.org/docs/col.arr.slice) | Slices nested list arrays. | `df-script://docs/col.arr.slice` |
| [**`.arr.sort`**](https://df-script.js.org/docs/col.arr.sort) | Sorts elements inside each list. | `df-script://docs/col.arr.sort` |
| [**`.arr.splice`**](https://df-script.js.org/docs/col.arr.splice) | Splices elements in list cells. | `df-script://docs/col.arr.splice` |
| [**`.arr.std`**](https://df-script.js.org/docs/col.arr.std) | Returns sample standard deviation of elements inside each list. | `df-script://docs/col.arr.std` |
| [**`.arr.sum`**](https://df-script.js.org/docs/col.arr.sum) | Returns sum of elements inside each list. | `df-script://docs/col.arr.sum` |
| [**`.arr.toStruct`**](https://df-script.js.org/docs/col.arr.toStruct) | Converts list column elements to struct columns. | `df-script://docs/col.arr.toStruct` |
| [**`.arr.unique`**](https://df-script.js.org/docs/col.arr.unique) | Returns each list with unique elements only. | `df-script://docs/col.arr.unique` |
| [**`.arr.variance`**](https://df-script.js.org/docs/col.arr.variance) | Returns sample variance of elements inside each list. | `df-script://docs/col.arr.variance` |

</details>

### Struct Namespace (`.struct`)

<details>
<summary><strong>View all <code>.struct</code> methods</strong> (4)</summary>

| Method | Description | MCP |
| :--- | :--- | :--- |
| [**`.struct.field`**](https://df-script.js.org/docs/col.struct.field) | Extracts a sub-field property value from nested objects/struct columns. | `df-script://docs/col.struct.field` |
| [**`.struct.renameFields`**](https://df-script.js.org/docs/col.struct.renameFields) | Renames existing field keys inside structured object columns. | `df-script://docs/col.struct.renameFields` |
| [**`.struct.unnest`**](https://df-script.js.org/docs/col.struct.unnest) | Expands nested struct attributes into distinct columns in the DataFrame schema. | `df-script://docs/col.struct.unnest` |
| [**`.struct.withFields`**](https://df-script.js.org/docs/col.struct.withFields) | Inserts or updates fields inside structured object columns. | `df-script://docs/col.struct.withFields` |

</details>

## Testing

```bash
npm test              # Run all unit tests (source)
npm run test:dist     # Build dist/ and run tests across Node & Bun (ESM/CJS)
npm run test:types    # Run compile-time type tests (*.test-d.ts)
npm run test:browser  # Build and run browser test suite
```

## Dependents

- [**`@df-script/notebook`**](https://www.npmjs.com/package/@df-script/notebook) ([Live Demo](https://df-script.js.org/notebook)) — An in-browser, multi-tab notebook with a 2D grid layout for running and prototyping JavaScript code.

```bash
npm install @df-script/notebook
```

- [**`@df-script/mcp`**](https://www.npmjs.com/package/@df-script/mcp) — Local `stdio` MCP server for running `df-script` queries against local files and searching the API docs.

```bash
npx -y @df-script/mcp
```

## License

`df-script` is open-source software licensed under the [MIT License](LICENSE).
