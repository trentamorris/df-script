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

## Dependents

- [**`@df-script/notebook`**](https://www.npmjs.com/package/@df-script/notebook) ([Live Demo](https://df-script.js.org/notebook)) — An in-browser, multi-tab notebook with a 2D grid layout for running and prototyping JavaScript code.

```bash
npm install @df-script/notebook
```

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

**`df-script` changes this equation entirely.** It introduces a ~43 kB, zero-dependency, vectorized, column-oriented DataFrame engine constructed specifically to enable complex chained data transformations directly in the browser with zero network latency and no server maintenance. By avoiding high-level array iterators like `.map()` and `.reduce()` in favor of contiguous columnar loops, `df-script` drastically cuts intermediate object allocations to reduce garbage collection pressure. Every function is backed by a dedicated 1:1 test suite covering extreme edge cases for robustness (`*.test.ts`), compile-time types (`*.test-d.ts`), and performance (`*.bench.ts`), so you never have to hand-roll fragile data logic again.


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
  - Node.js (18+), Bun, Deno, etc.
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


## API Reference

Browse the full, searchable API documentation (300+ operations) at **[df-script.js.org](https://df-script.js.org)**, or use the machine-readable references ([llms-full.txt](https://df-script.js.org/llms-full.txt) / [docs.json](https://df-script.js.org/docs.json)):

| Namespace | Count | Description |
| :--- | :---: | :--- |
| **`$df` Functions** | 16 | DataFrame constructors, expression builders, I/O (`readCsv`, `readJson`), and control flow. |
| **`DataFrame`** | 42 | Selection, filtering, joins, grouping, pivoting, reshaping, and export methods/properties. |
| **`StandardExpr`** | 125 | Math, comparisons, aggregations, rolling windows, EWM, and statistical expressions. |
| **`.str`** | 48 | Regex matching, extraction, casing, encoding, trimming, splitting, and date/number parsing. |
| **`.dt`** | 37 | Date/time component extractors, timezones, business days, strftime, and duration conversions. |
| **`.arr`** | 35 | Nested list aggregations, filtering, sorting, slicing, and element-wise evaluation. |
| **`.struct`** | 4 | Field extraction, renaming, updating, and unnesting. |


---

## License

`df-script` is open-source software licensed under the [MIT License](LICENSE).
