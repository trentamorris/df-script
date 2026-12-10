# DFScript Backlog & TODO

A prioritized roadmap of upcoming features, improvements, and refactorings.

## 🚀 V1.6.0 Release Scope

### 🗂️ DataFrame & Column Transformations
- [x] **`explode` / `implode`**:
  * [x] **`explode`**: Unnest list-like columns into multiple rows, replicating the input rows for each list element (Polars `.explode()` style).
  * [x] **`implode`**: Group columns or values back into a single list element per group (Polars `.implode()` style).

### 📊 List Column Operations (`.list`)
- [x] **`list.eval()` & `.element`**:
  * Implement element-wise operations on lists/arrays using a sub-expression scope.
  * Replicate Polars `.list.eval()` behavior by exposing `.element` inside the eval blocks to represent the inner elements of each list.

### 🧱 Struct Column Operations (`.struct`)
- [x] **`struct` & `.struct.field()`**:
  * [x] Implement struct data type and `$df.struct(...)` constructor to group multiple columns into a single nested object/struct column.
  * [x] Implement `.struct.field(name)` to extract inner fields from a struct column.

### 📂 File Input/Output (I/O)
- [x] **`read_csv` / `write_csv`**:
  * [x] Implement streaming delimiter-separated parser with automatic schema and type inference.
  * [x] Provide stringifying writers supporting multiple CSV dialects.
- [x] **`read_json` / `write_json`**:
  * [x] Parse standard JSON arrays and newline-delimited JSON (NDJSON) records.


## 🎯 V1.8.0 Release Scope

### 🤝 Advanced Joins
- [x] **Semi-Join & Anti-Join Support**:
  * Add `"semi"` and `"anti"` join options to the `join` method inside `DataFrame.ts`.
  * Ensure they only select columns from the left DataFrame and do not join right-side columns, utilizing the existing hash matching logic.
- [x] **Heterogeneous Key Names (`leftOn` & `rightOn`)**:
  * Allow specifying different join key column names for left vs right DataFrame (`leftOn` and `rightOn` parameters in `JoinOptions`), enabling joins when key column names do not match.
- [x] **Cross Join (`how: "cross"`)**:
  * Implement Cartesian product join between two DataFrames without requiring join key arguments.
- [x] **Join Key Coalescing (`coalesce`)**:
  * Provide option to coalesce nulls across join key columns in outer joins.
- [x] **Row Order Maintenance (`maintain_order`)**:
  * Implement `maintain_order` parameter in `JoinOptions` (`"none"`, `"left"`, `"right"`, `"left_right"`, `"right_left"`) to explicitly control output row ordering across join strategies.
  
### ⏱️ Inexact Asof Join (`df.join_asof`)
- [x] **Asof Join (`df.join_asof(...)`)**:
  * [x] Add `JoinAsofOptions` types interface in `src/dataframe/types.ts`.
  * [x] Add `join_asof` method declaration & signature to `DataFrame.ts` in `src/dataframe/dataframe.ts`.
  * [x] Add `alignAsofIndices` helper function in `src/dataframe/utils.ts` for index matching.
  * [x] Support `on`, `leftOn`, and `rightOn` key parameters.
  * [x] Support `by`, `leftBy`, and `rightBy` grouping/partition parameters.
  * [x] Support matching strategies: `"backward"` (default), `"forward"`, and `"nearest"`.
  * [x] Support `tolerance` threshold filtering (numeric & temporal duration).
  * [x] Support `allow_exact_matches` (boolean flag).
  * [x] Validate sorted key order preconditions and handle edge cases (nulls, out-of-bounds).

### ⏰ Timezone & Temporal Extensions
- [x] **Timezone-Aware Datetime Columns (`.dt.convert_time_zone()`)**:
  * Extend `DatetimeType` to accept an optional `timeZone` metadata parameter (e.g. `Datetime("Europe/London")`).
  * Integrate timezone awareness into formatting (`strftime`) and temporal operations (`.dt.hour()`, `.dt.day()`, `.dt.utc_offset()`, etc.) by leveraging `Intl.DateTimeFormat`.
  * Implement `.dt.convert_time_zone(tz)` to allow converting timezone-aware columns from one timezone to another.
- [x] **Casting Time Units (`.dt.cast_time_unit()`)**:
  * Implement `.dt.cast_time_unit(unit)` to convert/cast between millisecond (`ms`), microsecond (`us`), and nanosecond (`ns`) datetime storage precisions.
- [x] **Replacing time units (`.dt.with_time_unit()`)**:
  * Implement `.dt.with_time_unit(unit)` to set metadata precision (e.g. `"ms"`, `"us"`, `"ns"`) without changing underlying values.
- [x] **Replacing date/datetime components (`.dt.replace()`)**:
  * Implement `.dt.replace(options)` allowing replacement of year, month, day, hour, timeZone, etc. components.
- [x] **Truncating temporal values (`.dt.truncate()`)**:
  * Implement `.dt.truncate(every)` to floor datetimes to interval boundaries.

### ⏱️ Dedicated Duration Data Type & `.dt` Expressions
- [x] **`DurationType` & `.dt` Duration Methods**:
  * [x] Core `DurationType` and `Duration` export in `src/datatypes/types.ts` with time unit precision metadata (`timeUnit: "ms" | "us" | "ns"`).
  * [x] **`$df.duration(...)` Expression Constructor**: Implement `$df.duration({ days, hours, minutes, seconds, milliseconds, weeks, timeUnit })` matching `polars.duration()`.
  * [x] **Date & Duration Arithmetic & `.dt` Duration Methods**: Support arithmetic between Date/Datetime/Time/Duration columns and duration unit conversion methods (`.dt.total_hours()`, `.dt.total_days()`, etc.).

### 📋 DataFrame Copying (`df.clone()`)
- [x] **DataFrame Copying (`df.clone()`)**:
  * Implement explicit deep copy of a `DataFrame` instance, copying all underlying column arrays and schema metadata.

### 📦 Build & Tree-Shaking (ESM Support)
- [x] **Dual CommonJS & ES Module (ESM) Build**:
  * Configure the build script to output both CommonJS (`dist/index.js`) and ESM (`dist/index.mjs`) bundles.
  * Update `package.json` with `"exports"` map supporting both `"require"` and `"import"` to enable tree-shaking for modern bundlers (Vite/Webpack).

### 🛠️ Refactoring & Infrastructure
- [x] **Standardize Exception Assertions**:
  * Centralize check-and-throw assertion helper functions and ensure all inline exceptions throw specialized classes from `src/exceptions/`.

---

## ⌛ V1.9.0 Release Scope

### ⚙️ Schema Engine & Expression Type Inference
- [x] **Post-Operation Schema Type Deduction**:
  * [x] Implement central post-operation type inference to automatically deduce target schema DataTypes for chained binary operations (`Datetime - Datetime => Duration`, `Datetime + Duration => Datetime`) without requiring explicit `.cast()` calls.

### 📊 Statistical Aggregations
- [x] **Mathematical & Distribution Statistics**:
  * [x] Implement **Shannon Entropy** (`.entropy()`) to compute the information density of a column.
  * [x] Implement **Skewness** (`.skew()`) to measure the asymmetry of numeric columns.
  * [x] Implement **Kurtosis** (`.kurtosis()`) to measure the peakedness/tailedness of distributions.
  * [x] Implement **Product** (`.product()`) to compute the multiplicative product of elements in a group.
  * [x] Implement **Variance** (`.variance()`) to compute sample variance.
  * [x] Implement **Min By / Max By** (`.min_by()`, `.max_by()`) to find target column value corresponding to min/max in by column.
  * [x] Implement **NaN Max / NaN Min** (`.nan_max()`, `.nan_min()`) to compute max and min taking floating-point `NaN` propagation into account.
  * [x] Implement **Arg Min / Arg Max** (`.arg_min()`, `.arg_max()`) to find 0-indexed position of min/max values.
  * [x] Implement **Array Arg Min / Arg Max** (`.arr.arg_min()`, `.arr.arg_max()`) for list cell min/max index lookup.
  * [x] Implement **Array Aggregation** (`.arr.agg()`) to apply expressions over list elements.
  * [x] Implement **Bitwise Aggregations** (`.bitwise_and()`, `.bitwise_or()`, `.bitwise_xor()`) across group elements.

### 🔤 String Column Expressions (`.str`)
- [x] **Unimplemented String Expressions**:
  * [x] **`contains_any`**: Check if string contains any pattern from a collection.
  * [x] **`count_matches`**: Count total occurrences of regex or sub-string pattern matches.
  * [x] **`decode` / `encode`**: Binary encoding/decoding (Hex, Base64, etc.).
  * [x] **`escape_regex`**: Escape literal characters for safe regex usage.
  * [x] **`extract_all` / `extract_groups` / `extract_many`**: Advanced multi-match and structured group extractions.
  * [x] **`find` / `find_many`**: Find pattern match indices within string elements.
  * [x] **`join`**: Join list of string elements using a delimiter.
  * [x] **`json_decode`**: Parse JSON strings into objects or arrays using `safeJsonParse`.
  * [x] **`json_path_match`**: Extract fields using JSONPath syntax.
  * [x] **`normalize`**: Unicode normalization (NFC, NFD, NFKC, NFKD).
  * [x] **`replace_many`**: Batch replace multiple string patterns simultaneously.
  * [x] **`split` (unified `split_exact` & `split_n`)**: Consolidated split options (`limit`, `exact`, `strict`) into unified `.str.split()` method.

---


## 🚀 v2.0.0 Release Scope

### 🏷️ Idiomatic `camelCase` API Standardization
- [x] **Complete `camelCase` API & File Structure Standardization**:
  * [x] **DataFrame & Expression Methods**: Standardized all method signatures to idiomatic `camelCase`.
  * [x] **Source File Names**: Standardized module filenames to `camelCase`.
  * [x] **Options & Configuration Parameters**: Converted all option parameter interfaces to `camelCase`.

### 📚 Modular Documentation Infrastructure
- [x] **Centralized Example Reuse (`doc-examples.ts`)**:
  * [x] Extracted repetitive ASCII JSDoc input tables into root `doc-examples.ts` with `<!-- doc:KEY -->` tags, significantly reducing source file lengths while dynamically hydrating `docs.json`.

### 🧪 Test Suite Architecture & 1:1 Directory Mirroring
- [x] **Align `_tests/` Directory Structure Directly with `src/`**:
  * Organize test files to mirror the `src/` hierarchy 1:1, enabling granular, atomic test execution alongside the global `npm test` runner.

### 🌐 ES2020 Standard Target & Environment Compatibility
- [x] **Verified ES2020 Baseline Compatibility Across All Runtimes**:
  * Emitted bundles target `es2020` without polyfill overhead, supporting Node.js 14+, modern browsers (Chrome 80+, Safari 13.1+, Firefox 74+, Edge 80+), Bun, Deno, and Edge Workers.
  * Preserved `@note` JSDoc annotations for environment-specific APIs (such as filesystem access in `df.writeCsv` and `df.writeJson`).
- [x] **Generalized Distinct Matching (`isNDistinct`)**:
  * Added `$df.col().isNDistinct(index, nullOnOob)` to `ComparisonExpr` supporting positive & negative index positions (e.g. 0 for first distinct, -1 for last distinct), out-of-bounds handling, and Kleene null propagation.

### 🏛️ Unified Root Column Expression Architecture
- [x] **Consolidate Root Mixins into Single `StandardExpr` / `ColumnExpr`**:
  * Merge arbitrary root mixins (`ArithmeticExpr`, `ComparisonExpr`, `AggregationExpr`, `LogicalExpr`, `ManipulationExpr`, `WindowExpr`) directly into `StandardExpr` / `ColumnExpr`.
  * Maintain clean, dedicated namespace mixins only for explicit sub-namespaces (`.arr`, `.bin`, `.dt`, `.str`, `.struct`).
  * Eliminate cross-mixin TypeScript friction, prototype casting, and circular module dependencies for root column methods.
- [x] **Decompose Column Expression Mixin Test Suites into 1:1 Atomic Test Files**:
  * Mirrored `_tests/dataframe` structure across `ArrayExpr`, `StandardExpr`, `StringExpr`, `StructExpr`, and `TemporalExpr`.

### 🗂️ Recommended DataFrame Operations
- [x] **Dynamic Time-Series Grouping (`df.groupByDynamic()`)**:
  * [x] Implement `.groupByDynamic(index_column, { every, period, offset, label, closed, includeBoundaries, by, startBy, checkSorted })` for time-series windowing (tumbling, sliding, and rolling temporal aggregation buckets).
- [x] **Temporal Duration Construction & Parsing (`$df.duration()`, `utils/duration.ts`)**:
  * [x] Multi-token compound string parsing (`"1d 12h 30m"`, `"-1h 30m"`, scientific notation `"1.5e3ms"`, micro-sign `"µs"` / `"μs"`).

### 🔢 Expressions & Transformations Missing Matrix
- [x] **Select Columns by DataType (`$df.col(DataType)` / `pl.col(pl.Float64)`)**:
  * [x] Allow passing `DataType` instances (or constructors) directly into `col()` (e.g. `$df.col(DataTypeRegistry.Float64)`, `$df.col(DataTypeRegistry.Numeric)`).
  * [x] Expand the column selector engine in `select()` and `with_columns()` to match and expand all DataFrame columns possessing the matching datatype, applying expressions uniformly across all matching columns.
- [x] **Datatype & Pattern Selectors (`$df.col(DataType)` / `$df.col(RegExp)` / `cs.*`)**:
  * [x] Allow selecting columns dynamically by concrete/abstract data types (`$df.Numeric`, `$df.Temporal`, `$df.Float64`, `$df.Struct`, `$df.Array`) in `select()` and `with_columns()`.
  * [x] Allow selecting columns dynamically by RegExp patterns (`df.select(/^prefix_/)`, `$df.col(/_suffix$/)`) with full transformation expression support.


## 🔮 Future / Backlog Scope

### 🏹 Interoperability & High-Precision Storage
- [ ] **Centralized Exception Factories (`src/exceptions/utils.ts`)**:
  * Consolidate repetitive inline error constructions across column expressions into dedicated factory helpers to eliminate duplicate string literal allocations and standardize diagnostic error messages.
- [ ] **Generative Property-Based & Chaos Fuzzing Suite (`npm run test:fuzz`)**:
  * Implement zero-dependency seeded PRNG (`fuzzHelper.ts` powered by `mulberry32`) to generate random shapes, nested schemas, pathological strings, extreme dates, NaNs, and infinities, verifying algebraic/mathematical properties via an isolated `npm run test:fuzz` script for nightly/extended regression testing.
- [ ] **Apache Arrow & IPC Interoperability**:
  * Provide lightweight serialization adapters for Apache Arrow IPC memory format, facilitating zero-copy data exchange with Python Polars, PyArrow, and browser WebAssembly runtimes.

### 🐻 Complete Polars Functionality Parity & Migration Backlog

Moved to [API_PARITY_POLARS.md](./API_PARITY_POLARS.md) as the single source of truth.
