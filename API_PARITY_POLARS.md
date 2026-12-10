# API Parity & Cheat Sheet (Polars → df-script)

Single source of truth for **Polars** → **df-script** API parity.

> **Implemented:** 477 | **N/A (✗):** 7 | **Remaining:** 218 (Total: 702)

## Functions

| Status | Polars | df-script | Comments |
| --- | --- | --- | --- |
| [ ] | `polars.align_frames` | — | |
| ✓ | `polars.all` | `$df.all()` / `$df.col(...).all()` | |
| ✓ | `polars.all_horizontal` | `$df.horizontal(<cols>).all()` | |
| ✓ | `polars.any` | `$df.col(...).any()` | |
| ✓ | `polars.any_horizontal` | `$df.horizontal(<cols>).any()` | |
| [ ] | `polars.approx_n_unique` | — | |
| ✓ | `polars.arange` | `$df.seqRange(...)` | |
| ✓ | `polars.arctan2` | `$df.col(...).arctan2(other)` | |
| ✓ | `polars.arctan2d` | `$df.col(...).arctan2(other).degrees()` | |
| [ ] | `polars.arg_sort_by` | — | |
| [ ] | `polars.arg_where` | — | |
| [ ] | `polars.business_day_count` | — | Replicate via `$df.seqRange(start, end, { interval: "1d" })` + `.dt.isBusinessDay().sum()` |
| ✓ | `polars.coalesce` | `$df.coalesce(...)` | |
| [ ] | `polars.collect_all` | — | |
| [ ] | `polars.collect_all_async` | — | |
| ✓ | `polars.concat` | `$df.concat(...)` | |
| [ ] | `polars.concat_arr` | — | |
| [ ] | `polars.concat_list` | — | No separate `List` type (`df-script` uses `Array`) |
| [ ] | `polars.concat_str` | — | Use `$df.col(a).str.concat(b)` for 2-arg concat; no multi-arg separator helper yet |
| ✓ | `polars.corr` | `$df.col(...).corr(other)` | |
| ✓ | `polars.count` | `$df.col(...).count()` | |
| ✓ | `polars.cov` | `$df.col(...).cov(other)` | |
| ✓ | `polars.cum_count` | `$df.col(...).cumCount()` | |
| [ ] | `polars.cum_fold` | — | |
| [ ] | `polars.cum_reduce` | — | |
| ✓ | `polars.cum_sum` | `$df.col(...).cumSum()` | |
| ✓ | `polars.cum_sum_horizontal` | `$df.horizontal(<cols>).arr.cumSum()` | |
| ✓ | `polars.date` | `$df.col(...).dt.date()` | |
| ✓ | `polars.date_diff` | `$df.col(end).sub($df.col(start))` | Returns Duration |
| ✓ | `polars.date_range` | `$df.seqRange(...)` | |
| ✓ | `polars.date_ranges` | `$df.seqRange(...)` | |
| [ ] | `polars.datetime` | — | |
| ✓ | `polars.datetime_range` | `$df.seqRange(...)` | |
| ✓ | `polars.datetime_ranges` | `$df.seqRange(...)` | |
| [ ] | `polars.defer` | — | |
| ✓ | `polars.duration` | `$df.duration(...)` | |
| ✓ | `polars.element` | `$df.element()` | |
| ✓ | `polars.escape_regex` | `$df.col(...).str.escapeRegex()` | |
| ✓ | `polars.exclude` | `$df.exclude(...)` | |
| [ ] | `polars.explain_all` | — | |
| ✓ | `polars.field` | `$df.col(...)` | |
| ✓ | `polars.first` | `$df.col(...).first()` | |
| ✓ | `polars.fold` | Custom accumulator expressions | |
| [ ] | `polars.format` | `$df.col(...).str.format(...)` | |
| [ ] | `polars.from_arrow` | — | |
| [ ] | `polars.from_dataframe` | — | |
| ✓ | `polars.from_dict` | `$df.dataFrame(dict)` | |
| ✓ | `polars.from_dicts` | `$df.dataFrame(dicts)` | |
| ✓ | `polars.from_epoch` | `$df.datetime(epoch)` / `$df.col(...).dt.fromEpoch(...)` | |
| [ ] | `polars.from_numpy` | — | |
| [ ] | `polars.from_pandas` | — | |
| ✓ | `polars.from_records` | `$df.dataFrame(records)` | |
| [ ] | `polars.from_repr` | — | |
| [ ] | `polars.from_torch`| — | |
| ✓ | `polars.head` | `df.head(n)` / `$df.col(...).slice(0, n)` | |
| ✓ | `polars.implode` | `$df.implode(...)` / `$df.col(...).implode()` | |
| ✓ | `polars.int_range` | `$df.seqRange(...)` | |
| ✓ | `polars.int_ranges` | `$df.seqRange(...)` | |
| [ ] | `polars.json_normalize` | — | |
| ✓ | `polars.last` | `$df.col(...).last()` | |
| ✓ | `polars.len` | `df.height` / `$df.col(...).count({ includeNulls: true })` | |
| ✓ | `polars.linear_space` | `$df.seqRange(...)` | |
| ✓ | `polars.linear_spaces` | `$df.seqRange(...)` | |
| ✓ | `polars.list` | `$df.col(...).implode()` / ArrayExpr | |
| ✓ | `polars.lit` | `$df.lit(val)` | |
| ✓ | `polars.map_batches` | `df.select(...)` / `derive(...)` | |
| ✓ | `polars.map_groups` | `df.groupBy(...)...` | |
| ✓ | `polars.max` | `$df.col(...).max()` | |
| ✓ | `polars.max_horizontal` | `$df.horizontal(<cols>).max()` | |
| ✓ | `polars.mean` | `$df.col(...).mean()` | |
| ✓ | `polars.mean_horizontal` | `$df.horizontal(<cols>).mean()` | |
| ✓ | `polars.median` | `$df.col(...).median()` | |
| [ ] | `polars.merge_sorted` | — | |
| ✓ | `polars.min` | `$df.col(...).min()` | |
| ✓ | `polars.min_horizontal` | `$df.horizontal(<cols>).min()` | |
| ✓ | `polars.n_unique` | `$df.col(...).nUnique()` | |
| ✓ | `polars.nth` | `$df.col(...).get(n)` | |
| ✓ | `polars.ones` | `$df.lit(1)` | |
| ✓ | `polars.partition_by` | `df.partitionBy(...)` | |
| ✓ | `polars.quantile` | `$df.col(...).quantile(q)` | |
| [ ] | `polars.read_avro` | — | |
| [ ] | `polars.read_clipboard` | — | |
| ✓ | `polars.read_csv` | `$df.readCsv(...)` | |
| [ ] | `polars.read_csv_batched` | — | |
| [ ] | `polars.read_database` | — | |
| [ ] | `polars.read_database_uri` | — | |
| [ ] | `polars.read_delta` | — | |
| [ ] | `polars.read_excel` | — | |
| [ ] | `polars.read_ipc` | — | |
| [ ] | `polars.read_ipc_schema` | — | |
| [ ] | `polars.read_ipc_stream` | — | |
| ✓ | `polars.read_json` | `$df.readJson(...)` | |
| [ ] | `polars.read_lines` | — | |
| ✓ | `polars.read_ndjson` | `$df.readJson(..., { ndjson: true })` | |
| [ ] | `polars.read_ods` | — | |
| [ ] | `polars.read_parquet` | — | |
| [ ] | `polars.read_parquet_metadata` | — | |
| [ ] | `polars.read_parquet_schema` | — | |
| ✓ | `polars.reduce` | Custom accumulator expressions | |
| ✓ | `polars.repeat` | `$df.lit(val)` / `$df.col(...).repeatBy(n)` | |
| ✓ | `polars.rolling_corr` | `$df.col(...).rolling(w, ...)` | |
| ✓ | `polars.rolling_cov` | `$df.col(...).rolling(w, ...)` | |
| ✓ | `polars.row_index` | `df.withRowIndex()` | |
| [ ] | `polars.scan_arrow_c_stream` | — | |
| [ ] | `polars.scan_csv` | — | |
| [ ] | `polars.scan_delta` | — | |
| [ ] | `polars.scan_iceberg` | — | |
| [ ] | `polars.scan_ipc` | — | |
| [ ] | `polars.scan_lines` | — | |
| [ ] | `polars.scan_ndjson` | — | |
| [ ] | `polars.scan_parquet` | — | |
| [ ] | `polars.scan_pyarrow_dataset` | — | |
| ✓ | `polars.select` | `df.select(...)` | |
| [ ] | `polars.set_random_seed` | — | |
| [ ] | `polars.sql` | — | |
| [ ] | `polars.sql_expr` | — | |
| ✓ | `polars.std` | `$df.col(...).std()` | |
| [ ] | `polars.StringCache` | — | |
| ✓ | `polars.struct` | `$df.struct(...)` | |
| ✓ | `polars.sum` | `$df.col(...).sum()` | |
| ✓ | `polars.sum_horizontal` | `$df.horizontal(<cols>).sum()` | |
| ✓ | `polars.tail` | `df.tail(n)` / `$df.col(...).slice(-n, n)` | |
| ✓ | `polars.time` | `$df.datetime(...)` / `$df.time(...)` | |
| ✓ | `polars.time_range` | `$df.seqRange(...)` | |
| ✓ | `polars.time_ranges` | `$df.seqRange(...)` | |
| ✓ | `polars.union` | `$df.concat([df1, df2])` | Alias for `concat`; `align*` / `horizontal_extend` strategies not yet supported |
| ✓ | `polars.var` | `$df.col(...).variance()` | |
| ✓ | `polars.when` | `$df.when(...).then(...).otherwise(...)` | |
| ✓ | `polars.zeros` | `$df.lit(0)` | |

## DataFrame

| Status | Polars | df-script | Comments |
| --- | --- | --- | --- |
| [ ] | `/DataFrame/approx_n_unique` | — | |
| ✓ | `/DataFrame/bottom_k` | `$df.dataFrame(...).sort({ by: <col>, descending: false }).head(k)` | |
| ✓ | `/DataFrame/cast` | `$df.dataFrame(...).cast(dtype)` or `$df.dataFrame(...).cast({ col: dtype })` | |
| ✓ | `/DataFrame/clear` | `$df.dataFrame(...).slice(0, 0)` | |
| ✓ | `/DataFrame/clone` | `$df.dataFrame(...).clone()` | |
| ✓ | `/DataFrame/collect_schema` | `$df.dataFrame(...).schema` | |
| ✓ | `/DataFrame/columns` | `$df.dataFrame(...).columns` | |
| [ ] | `/DataFrame/corr` | `df.corr([columns], options)` matrix calculation with subset selection and prepended variable column | |
| ✓ | `/DataFrame/count` | `$df.dataFrame(...).height` [total rows] or `$df.dataFrame(...).select($df.all().count())` [non-null per column] | |
| [ ] | `/DataFrame/describe` | — | |
| [ ] | `/DataFrame/deserialize` | JSON format available via `$df.readJson()`; binary buffer format tracked in Future Scope | |
| ✓ | `/DataFrame/drop` | `$df.dataFrame(...).drop(cols)` | |
| [ ] | `/DataFrame/drop_in_place` | Deferred: requires standalone `Series` type | |
| ✓ | `/DataFrame/drop_nans` | `$df.dataFrame(...).filter($df.all().isNotNan())` | |
| ✓ | `/DataFrame/drop_nulls` | `$df.dataFrame(...).dropNulls(<subset>)` | |
| ✓ | `/DataFrame/dtypes` | `$df.dataFrame(...).dtypes` | |
| ✓ | `/DataFrame/equals` | `$df.dataFrame(...).equals(other, { nullsEqual })` | |
| [ ] | `/DataFrame/estimated_size` | — | |
| ✓ | `/DataFrame/explode` | `$df.dataFrame(...).explode(cols, options?)` | |
| ✓ | `/DataFrame/fill` | `$df.dataFrame(...).fill(target, options?)` | |
| ✓ | `/DataFrame/fill_nan` | `$df.dataFrame(...).fillNan(options?)` | |
| ✓ | `/DataFrame/fill_null` | `$df.dataFrame(...).fillNull(options?)` | |
| ✓ | `/DataFrame/filter` | `$df.dataFrame(...).filter(predicate)` | |
| [ ] | `/DataFrame/flags` | Polars internal engine metadata exposing chunk-level optimization flags like SORTED_ASC / FAST_EXPLODE | |
| [ ] | `/DataFrame/fold` | — | |
| [ ] | `/DataFrame/gather` | — | |
| [ ] | `/DataFrame/gather_every` | — | |
| [ ] | `/DataFrame/get_column` | Deferred: requires standalone `Series` type | |
| ✓ | `/DataFrame/get_column_index` | `$df.dataFrame(...).columns.indexOf(<col>)` | |
| ✓ | `/DataFrame/get_columns` | `$df.dataFrame(...).columns.map(c => $df.dataFrame(...)._columns[c])` / `.toDict()` | |
| [ ] | `/DataFrame/glimpse` | — | |
| [ ] | `/DataFrame/hash_rows` | Deferred: requires standalone `Series` type; internal row hashing used in groupBy/join | |
| ✓ | `/DataFrame/head` | `$df.dataFrame(...).head(n)` | |
| ✓ | `/DataFrame/height` | `$df.dataFrame(...).height` | |
| ✓ | `/DataFrame/hstack` | `$df.concat([df1, df2], { how: "horizontal" })` | |
| ✓ | `/DataFrame/insert_column` | `$df.dataFrame(...).insertColumn(index, name, expr)` | |
| [ ] | `/DataFrame/interpolate` | — | |
| [ ] | `/DataFrame/is_duplicated` | — | |
| ✓ | `/DataFrame/is_empty` | `$df.dataFrame(...).height === 0` | |
| [ ] | `/DataFrame/is_sorted` | — | |
| [ ] | `/DataFrame/is_unique` | — | |
| ✓ | `/DataFrame/item` | `$df.dataFrame(...).item(row?, col?)` | |
| ✓ | `/DataFrame/iter_columns` | `$df.dataFrame(...).iterColumns()` | |
| ✓ | `/DataFrame/iter_rows` | `$df.dataFrame(...).iterRows()` | |
| [ ] | `/DataFrame/iter_slices` | — | |
| ✓ | `/DataFrame/join` | `$df.dataFrame(...).join(other, { on, how, ... })` | |
| ✓ | `/DataFrame/join_asof` | `$df.dataFrame(...).joinAsof(other, { on, by, strategy, ... })` | |
| ✓ | `/DataFrame/join_where` | `$df.dataFrame(...).joinWhere(other, $df.col("a").gt($df.col("b")), { how: "inner" })` | |
| [ ] | `/DataFrame/lazy` | — | |
| ✓ | `/DataFrame/limit` | `$df.dataFrame(...).limit(n)` | |
| [ ] | `/DataFrame/map_columns` | — | |
| [ ] | `/DataFrame/map_rows` | — | |
| [ ] | `/DataFrame/match_to_schema` | — | |
| ✓ | `/DataFrame/max` | `$df.dataFrame(...).select($df.all().max())` | |
| ✓ | `/DataFrame/max_horizontal` | `$df.dataFrame(...).select($df.horizontal(<cols>).max())` | |
| ✓ | `/DataFrame/mean` | `$df.dataFrame(...).select($df.all().mean())` | |
| ✓ | `/DataFrame/mean_horizontal` | `$df.dataFrame(...).select($df.horizontal(<cols>).mean())` | |
| ✓ | `/DataFrame/median` | `$df.dataFrame(...).select($df.all().median())` | |
| ✓ | `/DataFrame/melt` | `$df.dataFrame(...).unpivot(options)` | |
| [ ] | `/DataFrame/merge_sorted` | — | |
| ✓ | `/DataFrame/min` | `$df.dataFrame(...).select($df.all().min())` | |
| ✓ | `/DataFrame/min_horizontal` | `$df.dataFrame(...).select($df.horizontal(<cols>).min())` | |
| [ ] | `/DataFrame/n_chunks` | — | |
| ✓ | `/DataFrame/n_unique` | `$df.dataFrame(...).select($df.all().nUnique())` | |
| ✓ | `/DataFrame/null_count` | `$df.dataFrame(...).select($df.all().nullCount())` | |
| ✓ | `/DataFrame/partition_by` | `$df.dataFrame(...).partitionBy(keys, { asDict? })` | |
| [ ] | `/DataFrame/pipe` | — | |
| ✓ | `/DataFrame/pivot` | `$df.dataFrame(...).pivot(options)` | |
| ✓ | `/DataFrame/product` | `$df.dataFrame(...).select($df.all().product())` | |
| ✓ | `/DataFrame/quantile` | `$df.dataFrame(...).select($df.all().quantile(q))` | |
| [ ] | `/DataFrame/rechunk` | — | |
| ✓ | `/DataFrame/remove` | `$df.dataFrame(...).filter(<predicate>.not())` | |
| ✓ | `/DataFrame/rename` | `$df.dataFrame(...).rename(mapping)` | |
| [ ] | `/DataFrame/replace_column` | Deferred: requires standalone `Series` type; currently `$df.dataFrame(...).withColumns(...)` | |
| ✓ | `/DataFrame/reverse` | `$df.dataFrame(...).reverse()` | |
| [ ] | `/DataFrame/rolling` | — | |
| ✓ | `/DataFrame/row` | `$df.dataFrame(...).row(index)` | |
| ✓ | `/DataFrame/rows` | `$df.dataFrame(...).rows()` | |
| [ ] | `/DataFrame/rows_by_key` | — | |
| [ ] | `/DataFrame/sample` | — | |
| ✓ | `/DataFrame/schema` | `$df.dataFrame(...).schema` | |
| ✓ | `/DataFrame/select` | `$df.dataFrame(...).select(...)` | |
| ✓ | `/DataFrame/select_seq` | `$df.dataFrame(...).select(...)` — in Polars this executes sequentially rather than multi-threaded; in JS/TS the event loop engine is already strictly sequential and deterministic by default | |
| [ ] | `/DataFrame/serialize` | JSON format available via `$df.dataFrame(...).writeJson()`; binary buffer format tracked in Future Scope | |
| [ ] | `/DataFrame/set_sorted` | Future candidate: internal metadata flag asserting pre-sorted column order to bypass sorting checks | |
| ✓ | `/DataFrame/shape` | `$df.dataFrame(...).shape` | |
| ✓ | `/DataFrame/shift` | `$df.dataFrame(...).select($df.all().shift(n, { fillValue }))` | |
| [ ] | `/DataFrame/show` | — | |
| [ ] | `/DataFrame/shrink_to_fit` | N/A in JS: Rust/Arrow uses this to release excess heap `capacity` down to `len`; in JS/V8, array backing stores and memory compaction are handled automatically by the engine GC | |
| ✓ | `/DataFrame/slice` | `$df.dataFrame(...).slice(offset, length?)` | |
| ✓ | `/DataFrame/sort` | `$df.dataFrame(...).sort(options)` | |
| [ ] | `/DataFrame/sql` | Planned as tree-shakeable standalone function or separate subpath plugin `df-script/sql` to avoid bloating the core bundle with SQL parser/grammar overhead. Use a separate parser / plugin for now | |
| ✓ | `/DataFrame/std` | `$df.dataFrame(...).select($df.all().std())` | |
| ✓ | `/DataFrame/sum` | `$df.dataFrame(...).select($df.all().sum())` | |
| ✓ | `/DataFrame/sum_horizontal` | `$df.dataFrame(...).select($df.horizontal(<cols>).sum())` | |
| ✓ | `/DataFrame/tail` | `$df.dataFrame(...).tail(n)` | |
| [ ] | `/DataFrame/to_arrow` | — | |
| ✓ | `/DataFrame/to_dict` | `$df.dataFrame(...).toDict()` | |
| ✓ | `/DataFrame/to_dicts` | `$df.dataFrame(...).toDicts()` | |
| [ ] | `/DataFrame/to_dummies` | — | |
| [ ] | `/DataFrame/to_init_repr` | — | |
| [ ] | `/DataFrame/to_jax` | — | |
| [ ] | `/DataFrame/to_numpy` | — | |
| [ ] | `/DataFrame/to_pandas` | — | |
| [ ] | `/DataFrame/to_series` | Deferred: requires standalone `Series` type | |
| [ ] | `/DataFrame/to_struct` | — | |
| [ ] | `/DataFrame/to_torch` | — | |
| ✓ | `/DataFrame/top_k` | `$df.dataFrame(...).sort({ by: <col>, descending: true }).head(k)` | |
| ✓ | `/DataFrame/transpose` | `$df.dataFrame(...).transpose(options?)` | |
| ✓ | `/DataFrame/unique` | `$df.dataFrame(...).unique(subset?, options?)` | |
| [ ] | `/DataFrame/unnest` | — | |
| ✓ | `/DataFrame/unpivot` | `$df.dataFrame(...).unpivot(options)` | |
| ✓ | `/DataFrame/unstack` | `$df.dataFrame(...).unstack(<cols>, { step, how, fillValues })` | |
| [ ] | `/DataFrame/update` | — | |
| [ ] | `/DataFrame/upsample` | — | |
| ✓ | `/DataFrame/var` | `$df.dataFrame(...).select($df.all().variance())` | |
| ✓ | `/DataFrame/vstack` | `$df.concat([df1, df2], { how: "vertical" })` | |
| ✓ | `/DataFrame/width` | `$df.dataFrame(...).width` | |
| ✓ | `/DataFrame/with_columns` | `$df.dataFrame(...).withColumns(...)` | |
| ✓ | `/DataFrame/with_columns_seq` | `$df.dataFrame(...).withColumns(...)` — deterministic & sequential by default in JS | |
| ✓ | `/DataFrame/with_row_count` | `$df.dataFrame(...).withRowIndex(name?, offset?)` — alias for `with_row_index` | |
| ✓ | `/DataFrame/with_row_index` | `$df.dataFrame(...).withRowIndex(name?, offset?)` | |
| [ ] | `/DataFrame/write_avro` | — | |
| [ ] | `/DataFrame/write_clipboard` | — | |
| ✓ | `/DataFrame/write_csv` | `$df.dataFrame(...).writeCsv(path, options?)` | |
| [ ] | `/DataFrame/write_database` | — | |
| [ ] | `/DataFrame/write_delta` | — | |
| [ ] | `/DataFrame/write_excel` | — | |
| [ ] | `/DataFrame/write_iceberg` | — | |
| [ ] | `/DataFrame/write_ipc` | — | |
| [ ] | `/DataFrame/write_ipc_stream` | — | |
| ✓ | `/DataFrame/write_json` | `$df.dataFrame(...).writeJson(path, options?)` | |
| [ ] | `/DataFrame/write_ndjson` | — | |
| [ ] | `/DataFrame/write_parquet` | — | |

## DataFrame GroupBy

| Status | Polars | df-script | Comments |
| --- | --- | --- | --- |
| ✓ | `/DataFrame/group_by` | `$df.dataFrame(...).groupBy(keys)` | |
| [ ] | `/DataFrame/group_by/__iter__` | — | |
| ✓ | `/DataFrame/group_by/agg` | `$df.dataFrame(...).groupBy(keys).agg(...)` | |
| ✓ | `/DataFrame/group_by/all` | `$df.dataFrame(...).groupBy(keys).all()`   / `.agg($df.all().all())` | |
| ✓ | `/DataFrame/group_by/count` | `$df.dataFrame(...).groupBy(keys).count()` / `.agg($df.all().count())` / `.agg($df.len().alias("count"))` | |
| ✓ | `/DataFrame/group_by/first` | `$df.dataFrame(...).groupBy(keys).first()` / `.agg($df.all().first())` | |
| [ ] | `/DataFrame/group_by/having` | — | |
| ✓ | `/DataFrame/group_by/head` | `$df.dataFrame(...).groupBy(keys).head(n)` | |
| ✓ | `/DataFrame/group_by/last` | `$df.dataFrame(...).groupBy(keys).last()`  / `.agg($df.all().last())` | |
| ✓ | `/DataFrame/group_by/len` | `$df.dataFrame(...).groupBy(keys).len()`   / `.agg($df.len())` | |
| [ ] | `/DataFrame/group_by/map_groups` | — | |
| ✓ | `/DataFrame/group_by/max` | `$df.dataFrame(...).groupBy(keys).max()`   / `.agg($df.all().max())` | |
| ✓ | `/DataFrame/group_by/mean` | `$df.dataFrame(...).groupBy(keys).mean()`  / `.agg($df.all().mean())` | |
| ✓ | `/DataFrame/group_by/median` | `$df.dataFrame(...).groupBy(keys).median()`/ `.agg($df.all().median())` | |
| ✓ | `/DataFrame/group_by/min` | `$df.dataFrame(...).groupBy(keys).min()` / `.agg($df.all().min())` | |
| ✓ | `/DataFrame/group_by/n_unique` | `$df.dataFrame(...).groupBy(keys).nUnique()` / `.agg($df.all().nUnique())` | |
| ✓ | `/DataFrame/group_by/quantile` | `$df.dataFrame(...).groupBy(keys).quantile(q)` / `.agg($df.all().quantile(q))` | |
| ✓ | `/DataFrame/group_by/sum` | `$df.dataFrame(...).groupBy(keys).sum()` / `.agg($df.all().sum())` | |
| ✓ | `/DataFrame/group_by/tail` | `$df.dataFrame(...).groupBy(keys).tail(n)` | |
| ✓ | `/DataFrame/group_by_dynamic` | `$df.dataFrame(...).groupByDynamic(<index_col>, { every, period, ... })` | |

## Expressions (Core)

| Status | Polars | df-script | Comments |
| --- | --- | --- | --- |
| ✓ | `/Expr/abs` | `.abs()` | |
| ✓ | `/Expr/add` | `.add()` | |
| [ ] | `/Expr/agg_groups` | — | |
| ✓ | `/Expr/alias` | `.alias(name)` | |
| ✓ | `/Expr/all` | `.all()` | |
| ✓ | `/Expr/and_` | `.and()` | |
| ✓ | `/Expr/any` | `.any()` | |
| [ ] | `/Expr/append` | — | |
| [ ] | `/Expr/approx_n_unique` | — | |
| ✓ | `/Expr/arccos` | `.arccos()` | |
| ✓ | `/Expr/arccosh` | `.arccosh()` | |
| ✓ | `/Expr/arcsin` | `.arcsin()` | |
| ✓ | `/Expr/arcsinh` | `.arcsinh()` | |
| ✓ | `/Expr/arctan` | `.arctan()` | |
| ✓ | `/Expr/arctanh` | `.arctanh()` | |
| ✓ | `/Expr/arg_max` | `.argMax()` | |
| ✓ | `/Expr/arg_min` | `.argMin()` | |
| [ ] | `/Expr/arg_sort` | — | |
| [ ] | `/Expr/arg_true` | — | |
| [ ] | `/Expr/arg_unique` | — | |
| ✓ | `/Expr/backward_fill` | `.fillNull({ strategy: "backward" })` | |
| [ ] | `/Expr/bin/contains` | — | |
| [ ] | `/Expr/bin/decode` | — | |
| [ ] | `/Expr/bin/encode` | — | |
| [ ] | `/Expr/bin/ends_with` | — | |
| [ ] | `/Expr/bin/get` | — | |
| [ ] | `/Expr/bin/head` | — | |
| [ ] | `/Expr/bin/reinterpret` | — | |
| [ ] | `/Expr/bin/size` | — | |
| [ ] | `/Expr/bin/slice` | — | |
| [ ] | `/Expr/bin/starts_with` | — | |
| [ ] | `/Expr/bin/tail` | — | |
| ✓ | `/Expr/bitwise_and` | `.bitwiseAnd()` | |
| [ ] | `/Expr/bitwise_count_ones` | — | |
| [ ] | `/Expr/bitwise_count_zeros` | — | |
| [ ] | `/Expr/bitwise_leading_ones` | — | |
| [ ] | `/Expr/bitwise_leading_zeros` | — | |
| ✓ | `/Expr/bitwise_or` | `.bitwiseOr()` | |
| [ ] | `/Expr/bitwise_trailing_ones` | — | |
| [ ] | `/Expr/bitwise_trailing_zeros` | — | |
| ✓ | `/Expr/bitwise_xor` | `.bitwiseXor()` | |
| ✓ | `/Expr/bottom_k` | `.sort({ descending: false }).slice(0, k)` | |
| ✓ | `/Expr/bottom_k_by` | `.sortBy(by, { descending: false }).slice(0, k)` | |
| ✓ | `/Expr/cast` | `.cast(dataType, options?)` | |
| ✗ | `/Expr/cat/ends_with` | — | No Categorical dtype; use `.str.*` on `Utf8` columns |
| ✗ | `/Expr/cat/get_categories` | — | No Categorical dtype; use `.str.*` on `Utf8` columns |
| ✗ | `/Expr/cat/len_bytes` | — | No Categorical dtype; use `.str.*` on `Utf8` columns |
| ✗ | `/Expr/cat/len_chars` | — | No Categorical dtype; use `.str.*` on `Utf8` columns |
| ✗ | `/Expr/cat/physical` | — | No Categorical dtype; use `.str.*` on `Utf8` columns |
| ✗ | `/Expr/cat/starts_with` | — | No Categorical dtype; use `.str.*` on `Utf8` columns |
| ✗ | `/Expr/cat/to` | — | No Categorical dtype; use `.str.*` on `Utf8` columns |
| ✓ | `/Expr/cbrt` | `.cbrt()` | |
| ✓ | `/Expr/ceil` | `.ceil()` | |
| ✓ | `/Expr/clip` | `.clip(lower?, upper?)` | |
| ✓ | `/Expr/cos` | `.cos()` | |
| ✓ | `/Expr/cosh` | `.cosh()` | |
| ✓ | `/Expr/cot` | `.cot()` | |
| ✓ | `/Expr/count` | `.count()` | |
| ✓ | `/Expr/cum_count` | `.cumCount()` | |
| ✓ | `/Expr/cum_max` | `.cumMax()` | |
| ✓ | `/Expr/cum_min` | `.cumMin()` | |
| ✓ | `/Expr/cum_prod` | `.cumProd()` | |
| ✓ | `/Expr/cum_sum` | `.cumSum()` | |
| [ ] | `/Expr/cumulative_eval` | — | |
| [ ] | `/Expr/cut` | — | |
| ✓ | `/Expr/degrees` | `.degrees()` | |
| [ ] | `/Expr/deserialize` | — | |
| ✓ | `/Expr/diff` | `.sub($df.col(...).lag(n))` | |
| ✓ | `/Expr/dot` | `.dot(other)` | |
| ✓ | `/Expr/drop_nans` | `.filter($df.col(...).isNotNan())` | |
| ✓ | `/Expr/drop_nulls` | `.filter($df.col(...).isNotNull())` | |
| ✓ | `/Expr/entropy` | `.entropy()` | |
| ✓ | `/Expr/eq` | `.eq(other)` | |
| ✓ | `/Expr/eq_missing` | `.eqMissing(other)` | |
| ✓ | `/Expr/ewm_kurt` | `.ewmKurt(options)` | |
| ✓ | `/Expr/ewm_mean` | `.ewmMean(options)` | |
| ✓ | `/Expr/ewm_mean_by` | `.ewmMean({ by, halfLife, ... })` | |
| ✓ | `/Expr/ewm_skew` | `.ewmSkew(options)` | |
| ✓ | `/Expr/ewm_std` | `.ewmStd(options)` | |
| ✓ | `/Expr/ewm_sum` | `.ewmSum(options)` | |
| ✓ | `/Expr/ewm_sum_by` | `.ewmSum({ by, halfLife, ... })` | |
| ✓ | `/Expr/ewm_var` | `.ewmVar(options)` | |
| ✓ | `/Expr/exclude` | `$df.exclude(...)` | |
| ✓ | `/Expr/exp` | `.exp()` | |
| [ ] | `/Expr/explode` | — | |
| [ ] | `/Expr/ext/storage` | — | |
| [ ] | `/Expr/ext/to` | — | |
| [ ] | `/Expr/extend_constant` | — | |
| ✓ | `/Expr/fill_nan` | `.fillNan(optionsOrValue)` | |
| ✓ | `/Expr/fill_null` | `.fillNull(optionsOrValue)` | |
| ✓ | `/Expr/filter` | `.filter(predicate)` | |
| ✓ | `/Expr/first` | `.first()` | |
| [ ] | `/Expr/flatten` | — | |
| ✓ | `/Expr/floor` | `.floor()` | |
| ✓ | `/Expr/floordiv` | `.floordiv(other)` | |
| ✓ | `/Expr/forward_fill` | `.fillNull({ strategy: "forward" })` | |
| [ ] | `/Expr/from_json` | — | |
| [ ] | `/Expr/gather` | — | |
| [ ] | `/Expr/gather_every` | — | |
| ✓ | `/Expr/ge` | `.ge(other)` | |
| [ ] | `/Expr/get` | — | |
| ✓ | `/Expr/gt` | `.gt(other)` | |
| ✓ | `/Expr/has_nulls` | `.hasNulls()` | |
| [ ] | `/Expr/hash` | — | |
| ✓ | `/Expr/head` | `.slice(0, n)` | |
| [ ] | `/Expr/hist` | — | |
| ✓ | `/Expr/implode` | `.implode()` | |
| [ ] | `/Expr/index_of` | — | |
| [ ] | `/Expr/inspect` | — | |
| [ ] | `/Expr/interpolate` | — | |
| [ ] | `/Expr/interpolate_by` | — | |
| ✓ | `/Expr/is_between` | `.between(lower, upper, closed?)` | |
| ✓ | `/Expr/is_close` | `.isClose(other, options?)` | |
| ✓ | `/Expr/is_duplicated` | `.isDuplicated()` | |
| [ ] | `/Expr/is_empty` | — | |
| ✓ | `/Expr/is_finite` | `.isFinite()` | |
| ✓ | `/Expr/is_first_distinct` | `.isNDistinct(0)` | |
| ✓ | `/Expr/is_in` | `.isIn(values)` | |
| ✓ | `/Expr/is_infinite` | `.isInfinite()` | |
| ✓ | `/Expr/is_last_distinct` | `.isNDistinct(-1)` | |
| ✓ | `/Expr/is_nan` | `.isNan()` | |
| ✓ | `/Expr/is_not_nan` | `.isNotNan()` | |
| ✓ | `/Expr/is_not_null` | `.isNotNull()` | |
| ✓ | `/Expr/is_null` | `.isNull()` | |
| ✓ | `/Expr/is_unique` | `.isUnique()` | |
| [ ] | `/Expr/item` | — | |
| ✓ | `/Expr/kurtosis` | `.kurtosis()` | |
| ✓ | `/Expr/last` | `.last()` | |
| ✓ | `/Expr/le` | `.le(other)` | |
| ✓ | `/Expr/len` | `.count()` | |
| ✓ | `/Expr/lt` | `.lt(other)` | |
| ✓ | `/Expr/limit` | `.slice(0, n)` | |
| ✓ | `/Expr/log` | `.log(base?)` | |
| ✓ | `/Expr/log10` | `.log(10)` | |
| ✓ | `/Expr/log1p` | `.log1p()` | |
| [ ] | `/Expr/lower_bound` | — | |
| [ ] | `/Expr/map_batches` | — | |
| [ ] | `/Expr/map_elements` | — | |
| ✓ | `/Expr/max` | `.max()` | |
| ✓ | `/Expr/max_by` | `.maxBy(by)` | |
| ✓ | `/Expr/mean` | `.mean()` | |
| ✓ | `/Expr/median` | `.median()` | |
| ✓ | `/Expr/min` | `.min()` | |
| ✓ | `/Expr/min_by` | `.minBy(by)` | |
| ✓ | `/Expr/mod` | `.mod(other)` | |
| ✓ | `/Expr/mode` | `.mode()` | |
| ✓ | `/Expr/mul` | `.mul(other)` | |
| ✓ | `/Expr/n_unique` | `.nUnique()` | |
| [ ] | `/Expr/name/keep` | — | |
| [ ] | `/Expr/name/map` | — | |
| [ ] | `/Expr/name/map_fields` | — | |
| [ ] | `/Expr/name/prefix` | — | |
| [ ] | `/Expr/name/prefix_fields` | — | |
| [ ] | `/Expr/name/replace` | — | |
| [ ] | `/Expr/name/suffix` | — | |
| [ ] | `/Expr/name/suffix_fields` | — | |
| [ ] | `/Expr/name/to_lowercase` | — | |
| [ ] | `/Expr/name/to_uppercase` | — | |
| ✓ | `/Expr/nan_max` | `.nanMax()` | |
| ✓ | `/Expr/nan_min` | `.nanMin()` | |
| ✓ | `/Expr/ne` | `.ne(other)` | |
| ✓ | `/Expr/ne_missing` | `.neMissing(other)` | |
| ✓ | `/Expr/neg` | `.negate()` | |
| ✓ | `/Expr/not_` | `.not()` | |
| ✓ | `/Expr/null_count` | `.nullCount()` | |
| ✓ | `/Expr/or_` | `.or()` | |
| ✓ | `/Expr/over` | `.over(partitionBy)` | |
| ✓ | `/Expr/pct_change` | `.sub($df.col(...).lag(n)).div($df.col(...).lag(n))` | |
| ✓ | `/Expr/peak_max` | `.eq($df.col(...).cumMax())` | |
| ✓ | `/Expr/peak_min` | `.eq($df.col(...).cumMin())` | |
| [ ] | `/Expr/pipe` | — | |
| ✓ | `/Expr/pow` | `.pow(exponent)` | |
| ✓ | `/Expr/product` | `.product()` | |
| [ ] | `/Expr/qcut` | — | |
| ✓ | `/Expr/quantile` | `.quantile(q, options?)` | |
| ✓ | `/Expr/radians` | `.radians()` | |
| ✓ | `/Expr/rank` | `.rank(options?)` | |
| [ ] | `/Expr/rechunk` | — | |
| [ ] | `/Expr/reinterpret` | — | |
| [ ] | `/Expr/repeat_by` | — | |
| [ ] | `/Expr/replace` | — | |
| [ ] | `/Expr/replace_strict` | — | |
| [ ] | `/Expr/reshape` | — | |
| ✓ | `/Expr/reverse` | `.reverse()` | |
| [ ] | `/Expr/rle` | — | |
| ✓ | `/Expr/rle_id` | `.ne($df.col(...).lag(1)).cumSum()` | |
| ✓ | `/Expr/rolling` | `.rolling(w, exprOrFn)` | |
| [ ] | `/Expr/rolling_kurtosis` | — | |
| [ ] | `/Expr/rolling_map` | — | |
| ✓ | `/Expr/rolling_max` | `.rollingMax(w, options?)` | |
| [ ] | `/Expr/rolling_max_by` | — | |
| ✓ | `/Expr/rolling_mean` | `.rollingMean(w, options?)` | |
| [ ] | `/Expr/rolling_mean_by` | — | |
| ✓ | `/Expr/rolling_median` | `.rollingMedian(w, options?)` | |
| [ ] | `/Expr/rolling_median_by` | — | |
| ✓ | `/Expr/rolling_min` | `.rollingMin(w, options?)` | |
| [ ] | `/Expr/rolling_min_by` | — | |
| ✓ | `/Expr/rolling_quantile` | `.rollingQuantile(w, q, options?)` | |
| [ ] | `/Expr/rolling_quantile_by` | — | |
| ✓ | `/Expr/rolling_rank` | `.rollingRank(w, options?)` | |
| [ ] | `/Expr/rolling_rank_by` | — | |
| [ ] | `/Expr/rolling_skew` | — | |
| ✓ | `/Expr/rolling_std` | `.rollingStd(w, options?)` | |
| [ ] | `/Expr/rolling_std_by` | — | |
| ✓ | `/Expr/rolling_sum` | `.rollingSum(w, options?)` | |
| [ ] | `/Expr/rolling_sum_by` | — | |
| [ ] | `/Expr/rolling_var` | — | |
| [ ] | `/Expr/rolling_var_by` | — | |
| ✓ | `/Expr/round` | `.round(decimals?)` | |
| ✓ | `/Expr/round_sig_figs` | `.roundSigFigs(digits)` | |
| [ ] | `/Expr/sample` | — | |
| [ ] | `/Expr/search_sorted` | — | |
| [ ] | `/Expr/set_sorted` | — | |
| ✓ | `/Expr/shift` | `.shift(n, { fillValue })` | |
| [ ] | `/Expr/shrink_dtype` | — | |
| [ ] | `/Expr/shuffle` | — | |
| ✓ | `/Expr/sign` | `.sign()` | |
| ✓ | `/Expr/sin` | `.sin()` | |
| ✓ | `/Expr/sinh` | `.sinh()` | |
| ✓ | `/Expr/skew` | `.skew()` | |
| ✓ | `/Expr/slice` | `.slice(offset, length?)` | |
| ✓ | `/Expr/sort` | `.sort(options?)` | |
| ✓ | `/Expr/sort_by` | `.sortBy(by, options?)` | |
| ✓ | `/Expr/sqrt` | `.sqrt()` | |
| ✓ | `/Expr/std` | `.std()` | |
| ✓ | `/Expr/sub` | `.sub(other)` | |
| ✓ | `/Expr/sum` | `.sum()` | |
| ✓ | `/Expr/tail` | `.slice(-n, n)` | |
| ✓ | `/Expr/tan` | `.tan()` | |
| ✓ | `/Expr/tanh` | `.tanh()` | |
| [ ] | `/Expr/to_physical` | — | |
| ✓ | `/Expr/top_k` | `.sort({ descending: true }).slice(0, k)` | |
| ✓ | `/Expr/top_k_by` | `.sortBy(by, { descending: true }).slice(0, k)` | |
| ✓ | `/Expr/truediv` | `.div()` | |
| ✓ | `/Expr/truncate` | `.trunc()` | |
| [ ] | `/Expr/unique` | — | |
| [ ] | `/Expr/unique_counts` | — | |
| [ ] | `/Expr/upper_bound` | — | |
| [ ] | `/Expr/value_counts` | — | |
| ✓ | `/Expr/var` | `.variance()` | |
| [ ] | `/Expr/where` | — | |
| ✓ | `/Expr/xor` | `.xor(other)` | |

## Expressions — Array / List (.arr / .list)

| Status | Polars | df-script | Comments |
| --- | --- | --- | --- |
| ✓ | `/Expr/arr/agg` | `.arr.agg(expr)` | |
| ✓ | `/Expr/arr/all` | `.arr.all()` | |
| ✓ | `/Expr/arr/any` | `.arr.any()` | |
| ✓ | `/Expr/arr/arg_max` | `.arr.argMax()` | |
| ✓ | `/Expr/arr/arg_min` | `.arr.argMin()` | |
| ✓ | `/Expr/arr/contains` | `.arr.contains(item)` | |
| ✓ | `/Expr/arr/count_matches` | `.arr.countMatches(item, options?)` | |
| [ ] | `/Expr/arr/dot` | — | |
| ✓ | `/Expr/arr/eval` | `.arr.eval(expr)` | |
| ✓ | `/Expr/arr/explode` | `.arr.explode(options?)` | |
| ✓ | `/Expr/arr/first` | `.arr.first(nullOnOob?)` | |
| ✓ | `/Expr/arr/get` | `.arr.get(index, nullOnOob?)` | |
| ✓ | `/Expr/arr/join` | `.arr.join(separator?, options?)` | |
| ✓ | `/Expr/arr/last` | `.arr.last(nullOnOob?)` | |
| ✓ | `/Expr/arr/len` | `.arr.len()` / `.arr.lengths()` | |
| ✓ | `/Expr/arr/max` | `.arr.max()` | |
| ✓ | `/Expr/arr/mean` | `.arr.mean()` | |
| ✓ | `/Expr/arr/median` | `.arr.median()` | |
| ✓ | `/Expr/arr/min` | `.arr.min()` | |
| ✓ | `/Expr/arr/n_unique` | `.arr.nUnique(options?)` | |
| ✓ | `/Expr/arr/reverse` | `.arr.reverse()` | |
| ✓ | `/Expr/arr/shift` | `.arr.shift(n?, options?)` | |
| ✓ | `/Expr/arr/sort` | `.arr.sort(options?)` | |
| ✓ | `/Expr/arr/std` | `.arr.std()` | |
| ✓ | `/Expr/arr/sum` | `.arr.sum()` | |
| [ ] | `/Expr/arr/to_list` | — | |
| ✓ | `/Expr/arr/to_struct` | `.arr.toStruct(options?)` | |
| ✓ | `/Expr/arr/unique` | `.arr.unique(options?)` | |
| ✓ | `/Expr/arr/var` | `.arr.variance()` | |
| ✓ | `/Expr/list/__getitem__` | `.arr.get(index)` | |
| ✓ | `/Expr/list/agg` | `.arr.agg(expr)` | |
| ✓ | `/Expr/list/all` | `.arr.all()` | |
| ✓ | `/Expr/list/any` | `.arr.any()` | |
| ✓ | `/Expr/list/arg_max` | `.arr.argMax()` | |
| ✓ | `/Expr/list/arg_min` | `.arr.argMin()` | |
| [ ] | `/Expr/list/concat` | — | |
| ✓ | `/Expr/list/contains` | `.arr.contains(item)` | |
| ✓ | `/Expr/list/count_matches` | `.arr.countMatches(item, options?)` | |
| [ ] | `/Expr/list/diff` | — | |
| ✓ | `/Expr/list/drop_nulls` | `.arr.eval($df.element().filter($df.element().isNotNull()))` | |
| ✓ | `/Expr/list/eval` | `.arr.eval(expr)` | |
| ✓ | `/Expr/list/explode` | `.arr.explode(options?)` | |
| ✓ | `/Expr/list/filter` | `.arr.filter(expr)` | |
| ✓ | `/Expr/list/first` | `.arr.first(nullOnOob?)` | |
| ✓ | `/Expr/list/gather` | `.arr.gather(indices, nullOnOob?)` | |
| ✓ | `/Expr/list/gather_every` | `.arr.gatherEvery(options?)` | |
| ✓ | `/Expr/list/get` | `.arr.get(index, nullOnOob?)` | |
| ✓ | `/Expr/list/head` | `.arr.slice(0, n)` | |
| [ ] | `/Expr/list/item` | — | |
| ✓ | `/Expr/list/join` | `.arr.join(separator?, options?)` | |
| ✓ | `/Expr/list/last` | `.arr.last(nullOnOob?)` | |
| ✓ | `/Expr/list/len` | `.arr.len()` / `.arr.lengths()` | |
| ✓ | `/Expr/list/max` | `.arr.max()` | |
| ✓ | `/Expr/list/mean` | `.arr.mean()` | |
| ✓ | `/Expr/list/median` | `.arr.median()` | |
| ✓ | `/Expr/list/min` | `.arr.min()` | |
| ✓ | `/Expr/list/n_unique` | `.arr.nUnique(options?)` | |
| ✓ | `/Expr/list/reverse` | `.arr.reverse()` | |
| [ ] | `/Expr/list/sample` | — | |
| [ ] | `/Expr/list/set_difference` | — | |
| [ ] | `/Expr/list/set_intersection` | — | |
| [ ] | `/Expr/list/set_symmetric_difference` | — | |
| [ ] | `/Expr/list/set_union` | — | |
| ✓ | `/Expr/list/shift` | `.arr.shift(n?, options?)` | |
| ✓ | `/Expr/list/slice` | `.arr.slice(start?, end?)` | |
| ✓ | `/Expr/list/sort` | `.arr.sort(options?)` | |
| ✓ | `/Expr/list/std` | `.arr.std()` | |
| ✓ | `/Expr/list/sum` | `.arr.sum()` | |
| ✓ | `/Expr/list/tail` | `.arr.slice(-n)` | |
| [ ] | `/Expr/list/to_array` | — | |
| ✓ | `/Expr/list/to_struct` | `.arr.toStruct(options?)` | |
| ✓ | `/Expr/list/unique` | `.arr.unique(options?)` | |
| ✓ | `/Expr/list/var` | `.arr.variance()` | |

## Expressions — Datetime (.dt)

| Status | Polars | df-script | Comments |
| --- | --- | --- | --- |
| ✓ | `/Expr/dt/add_business_days` | `.dt.offsetDay(n, { excludeWeekdays: [0, 6], holidays, roll })` | |
| ✓ | `/Expr/dt/base_utc_offset` | `.dt.utcOffset(tz, { type: "base" })` | |
| ✓ | `/Expr/dt/cast_time_unit` | `.dt.castTimeUnit(unit)` | |
| ✓ | `/Expr/dt/century` | `.dt.century(timeZone?)` | |
| [ ] | `/Expr/dt/combine` | — | |
| ✓ | `/Expr/dt/convert_time_zone` | `.dt.convertTimeZone(timeZone)` | |
| ✓ | `/Expr/dt/date` | `.dt.date()` | |
| ✓ | `/Expr/dt/datetime` | `.dt.strftime("%Y-%m-%d %H:%M:%S")` | |
| ✓ | `/Expr/dt/day` | `.dt.day(timeZone?)` | |
| ✓ | `/Expr/dt/days_in_month` | `.dt.daysInMonth(timeZone?)` | |
| ✓ | `/Expr/dt/dst_offset` | `.dt.utcOffset(tz, { type: "daylightSavingTime" })` | |
| ✓ | `/Expr/dt/epoch` | `.dt.epoch(unit?)` | |
| ✓ | `/Expr/dt/hour` | `.dt.hour(timeZone?)` | |
| ✓ | `/Expr/dt/is_business_day` | `.dt.isBusinessDay(options?)` | |
| ✓ | `/Expr/dt/is_leap_year` | `.dt.isLeapYear(timeZone?)` | |
| ✓ | `/Expr/dt/iso_year` | `.dt.isoYear(timeZone?)` | |
| ✓ | `/Expr/dt/microsecond` | `.dt.microsecond(timeZone?)` | |
| ✓ | `/Expr/dt/millennium` | `.dt.millennium(timeZone?)` | |
| ✓ | `/Expr/dt/millisecond` | `.dt.millisecond(timeZone?)` | |
| ✓ | `/Expr/dt/minute` | `.dt.minute(timeZone?)` | |
| ✓ | `/Expr/dt/month` | `.dt.month(timeZone?)` | |
| ✓ | `/Expr/dt/month_end` | `.dt.monthEnd()` | |
| ✓ | `/Expr/dt/month_start` | `.dt.monthStart()` | |
| ✓ | `/Expr/dt/nanosecond` | `.dt.nanosecond(timeZone?)` | |
| ✓ | `/Expr/dt/offset` | `.dt.utcOffset(tz, { type: "total" })` | |
| [ ] | `/Expr/dt/offset_by` | — | |
| ✓ | `/Expr/dt/ordinal_day` | `.dt.ordinalDay(timeZone?)` | |
| ✓ | `/Expr/dt/quarter` | `.dt.quarter(timeZone?)` | |
| ✓ | `/Expr/dt/replace` | `.dt.replace(options)` | |
| ✓ | `/Expr/dt/replace_time_zone` | `.dt.replace({ timeZone })` | |
| [ ] | `/Expr/dt/round` | — | |
| ✓ | `/Expr/dt/second` | `.dt.second()` | |
| ✓ | `/Expr/dt/strftime` | `.dt.strftime(format)` | |
| ✓ | `/Expr/dt/time` | `.dt.time()` | |
| ✓ | `/Expr/dt/timestamp` | `.dt.timestamp(unit?)` | |
| ✓ | `/Expr/dt/to_string` | `.dt.strftime(format)` | |
| ✓ | `/Expr/dt/total_days` | `.dt.totalDays()` | |
| ✓ | `/Expr/dt/total_hours` | `.dt.totalHours()` | |
| ✓ | `/Expr/dt/total_microseconds` | `.dt.totalMicroseconds()` | |
| ✓ | `/Expr/dt/total_milliseconds` | `.dt.totalMilliseconds()` | |
| ✓ | `/Expr/dt/total_minutes` | `.dt.totalMinutes()` | |
| ✓ | `/Expr/dt/total_nanoseconds` | `.dt.totalNanoseconds()` | |
| ✓ | `/Expr/dt/total_seconds` | `.dt.totalSeconds()` | |
| [ ] | `/Expr/dt/truncate` | — | |
| ✓ | `/Expr/dt/week` | `.dt.week(timeZone?)` | |
| ✓ | `/Expr/dt/weekday` | `.dt.weekday(timeZone?)` | |
| ✓ | `/Expr/dt/with_time_unit` | `.dt.castTimeUnit(unit)` | |
| ✓ | `/Expr/dt/year` | `.dt.year(timeZone?)` | |

## Expressions — String (.str)

| Status | Polars | df-script | Comments |
| --- | --- | --- | --- |
| ✓ | `/Expr/str/concat` | `.str.concat(other)` | |
| ✓ | `/Expr/str/contains` | `.str.contains(pattern)` | |
| ✓ | `/Expr/str/contains_any` | `.str.containsAny(patterns)` | |
| ✓ | `/Expr/str/count_matches` | `.str.countMatches(pattern)` | |
| ✓ | `/Expr/str/decode` | `.str.decode(encoding?)` | |
| ✓ | `/Expr/str/encode` | `.str.encode(encoding?)` | |
| ✓ | `/Expr/str/ends_with` | `.str.endsWith(suffix)` | |
| ✓ | `/Expr/str/escape_regex` | `.str.escapeRegex()` | |
| ✓ | `/Expr/str/explode` | `.str.explode()` | |
| ✓ | `/Expr/str/extract` | `.str.extract(pattern, groupIndex?)` | |
| ✓ | `/Expr/str/extract_all` | `.str.extractAll(pattern)` | |
| ✓ | `/Expr/str/extract_groups` | `.str.extractGroups(pattern)` | |
| ✓ | `/Expr/str/extract_many` | `.str.extractMany(patterns)` | |
| ✓ | `/Expr/str/find` | `.str.find(pattern)` | |
| ✓ | `/Expr/str/find_many` | `.str.findMany(patterns)` | |
| ✓ | `/Expr/str/head` | `.str.slice(0, n)` | |
| ✓ | `/Expr/str/join` | `.str.join(separator?)` | |
| ✓ | `/Expr/str/json_decode` | `.str.jsonDecode()` | |
| ✓ | `/Expr/str/json_path_match` | `.str.jsonPathMatch(jsonPath)` | |
| ✓ | `/Expr/str/len_bytes` | `.str.lenBytes()` | |
| ✓ | `/Expr/str/len_chars` | `.str.lenChars()` / `.str.len()` | |
| ✓ | `/Expr/str/normalize` | `.str.normalize(form?)` | |
| ✓ | `/Expr/str/pad_end` | `.str.padEnd(width, fill?)` / `.str.rpad()` | |
| ✓ | `/Expr/str/pad_start` | `.str.padStart(width, fill?)` / `.str.lpad()` | |
| ✓ | `/Expr/str/replace` | `.str.replace(pattern, value)` | |
| ✓ | `/Expr/str/replace_all` | `.str.replaceAll(pattern, value)` | |
| ✓ | `/Expr/str/replace_many` | `.str.replaceMany(patterns, replacements)` | |
| ✓ | `/Expr/str/reverse` | `.str.reverse()` | |
| ✓ | `/Expr/str/slice` | `.str.slice(start, length?)` | |
| ✓ | `/Expr/str/split` | `.str.split(delim, options?)` | |
| ✓ | `/Expr/str/split_exact` | `.str.split(delim, { exact: true, limit: n })` | |
| ✓ | `/Expr/str/splitn` | `.str.split(delim, { limit: n })` | |
| ✓ | `/Expr/str/starts_with` | `.str.startsWith(prefix)` | |
| ✓ | `/Expr/str/strip_chars` | `.str.stripChars(characters?)` / `.str.trim()` | |
| ✓ | `/Expr/str/strip_chars_end` | `.str.stripCharsEnd(characters?)` / `.str.trimEnd()` | |
| ✓ | `/Expr/str/strip_chars_start` | `.str.stripCharsStart(characters?)` / `.str.trimStart()` | |
| ✓ | `/Expr/str/strip_prefix` | `.str.stripPrefix(prefix)` | |
| ✓ | `/Expr/str/strip_suffix` | `.str.stripSuffix(suffix)` | |
| ✓ | `/Expr/str/strptime` | `.str.strptime(dtype, options?)` | |
| ✓ | `/Expr/str/tail` | `.str.slice(-n)` | |
| ✓ | `/Expr/str/to_date` | `.str.toDate(options?)` | |
| ✓ | `/Expr/str/to_datetime` | `.str.toDatetime(options?)` | |
| ✓ | `/Expr/str/to_decimal` | `.str.toDecimal(options?)` | |
| ✓ | `/Expr/str/to_integer` | `.str.toInteger(options?)` | |
| ✓ | `/Expr/str/to_lowercase` | `.str.toLowerCase()` / `.str.lower()` | |
| ✓ | `/Expr/str/to_time` | `.str.toTime(options?)` | |
| ✓ | `/Expr/str/to_titlecase` | `.str.toTitleCase()` | |
| ✓ | `/Expr/str/to_uppercase` | `.str.toUpperCase()` / `.str.upper()` | |
| ✓ | `/Expr/str/zfill` | `.str.zfill(width)` | |

## Expressions — Struct (.struct)

| Status | Polars | df-script | Comments |
| --- | --- | --- | --- |
| ✓ | `/Expr/struct/__getitem__` | `.struct[fieldName]` / `.struct.field(name)` | |
| [ ] | `/Expr/struct/drop` | — | |
| ✓ | `/Expr/struct/field` | `.struct.field(name)` | |
| [ ] | `/Expr/struct/json_encode` | — | |
| ✓ | `/Expr/struct/rename_fields` | `.struct.renameFields(mapping)` | |
| ✓ | `/Expr/struct/unnest` | `.struct.unnest()` | |
| ✓ | `/Expr/struct/with_fields` | `.struct.withFields(fields)` | |

