# API Parity & Cheat Sheet (Polars → df-script)

Single source of truth for **Polars** → **df-script** API parity.

> **Implemented:** 448 / 739 (291 remaining)

## Top-Level / Root Functions

| Status | Polars | df-script |
| --- | --- | --- |
| [ ] | `/align_frames` | — |
| [ ] | `/all` | — |
| [x] | `/all_horizontal` | `$df.horizontal(<cols>).all()` |
| [ ] | `/any` | — |
| [x] | `/any_horizontal` | `$df.horizontal(<cols>).any()` |
| [ ] | `/approx_n_unique` | — |
| [ ] | `/arange` | — |
| [ ] | `/arctan2` | — |
| [ ] | `/arctan2d` | — |
| [ ] | `/arg_sort_by` | — |
| [ ] | `/arg_where` | — |
| [ ] | `/business_day_count` | — |
| [x] | `/coalesce` | `$df.coalesce(...)` |
| [ ] | `/collect_all` | — |
| [ ] | `/collect_all_async` | — |
| [ ] | `/concat` | — |
| [ ] | `/concat_arr` | — |
| [ ] | `/concat_list` | — |
| [ ] | `/concat_str` | — |
| [x] | `/corr` | expression)               (`$df.col(...).corr(other)` |
| [ ] | `/corr` | function)                 (`$df.corr(a, b)` |
| [ ] | `/count` | — |
| [ ] | `/cov` | — |
| [ ] | `/cum_count` | — |
| [ ] | `/cum_fold` | — |
| [ ] | `/cum_reduce` | — |
| [ ] | `/cum_sum` | — |
| [x] | `/cum_sum_horizontal` | `$df.horizontal(<cols>).arr.cumSum()` |
| [ ] | `/DataType/to_dtype_expr` | — |
| [ ] | `/DataTypeExpr/arr/inner_dtype` | — |
| [ ] | `/DataTypeExpr/arr/shape` | — |
| [ ] | `/DataTypeExpr/arr/width` | — |
| [ ] | `/DataTypeExpr/list/inner_dtype` | — |
| [ ] | `/DataTypeExpr/struct/field_dtype` | — |
| [ ] | `/DataTypeExpr/struct/field_names` | — |
| [ ] | `/date` | — |
| [ ] | `/date_range` | — |
| [ ] | `/date_ranges` | — |
| [ ] | `/datetime` | — |
| [ ] | `/datetime_range` | — |
| [ ] | `/datetime_ranges` | — |
| [ ] | `/defer` | — |
| [ ] | `/disable_string_cache` | — |
| [ ] | `/dtype_of` | — |
| [ ] | `/duration` | — |
| [ ] | `/element` | — |
| [ ] | `/enable_string_cache` | — |
| [ ] | `/escape_regex` | — |
| [ ] | `/exclude` | — |
| [ ] | `/explain_all` | — |
| [x] | `/field` | `$df.col(...)` |
| [x] | `/first` | `$df.col(...).first()` |
| [x] | `/fold` | Custom accumulator expressions |
| [ ] | `/format` | `$df.col(...).str.format(...)` |
| [ ] | `/from_arrow` | — |
| [ ] | `/from_dataframe` | — |
| [ ] | `/from_dict` | — |
| [ ] | `/from_dicts` | — |
| [x] | `/from_epoch` | `$df.datetime(epoch)` / `$df.col(...).dt.fromEpoch(...)` |
| [ ] | `/from_numpy` | — |
| [ ] | `/from_pandas` | — |
| [ ] | `/from_records` | — |
| [ ] | `/from_repr` | — |
| [ ] | `/get_extension_type` | — |
| [x] | `/groups` | `df.groupBy(...)` |
| [x] | `/head` | `df.head(n)` / `$df.col(...).slice(0, n)` |
| [x] | `/implode` | `$df.implode(...)` / `$df.col(...).implode()` |
| [x] | `/int_range` | `$df.seqRange(...)` |
| [x] | `/int_ranges` | `$df.seqRange(...)` |
| [ ] | `/json_normalize` | — |
| [x] | `/last` | `$df.col(...).last()` |
| [x] | `/len` | `df.height` / `$df.col(...).count({ includeNulls: true })` |
| [x] | `/linear_space` | `$df.seqRange(...)` |
| [x] | `/linear_spaces` | `$df.seqRange(...)` |
| [x] | `/list` | `$df.col(...).implode()` / ArrayExpr |
| [ ] | `/lit` | — |
| [x] | `/map_batches` | `df.select(...)` / `derive(...)` |
| [x] | `/map_groups` | `df.groupBy(...)...` |
| [x] | `/max` | `$df.col(...).max()` |
| [x] | `/max_horizontal` | `$df.horizontal(<cols>).max()` |
| [x] | `/mean` | `$df.col(...).mean()` |
| [x] | `/mean_horizontal` | `$df.horizontal(<cols>).mean()` |
| [x] | `/median` | `$df.col(...).median()` |
| [ ] | `/merge_sorted` | — |
| [x] | `/min` | `$df.col(...).min()` |
| [x] | `/min_horizontal` | `$df.horizontal(<cols>).min()` |
| [x] | `/n_unique` | `$df.col(...).nUnique()` |
| [x] | `/nth` | `$df.col(...).get(n)` |
| [x] | `/ones` | `$df.lit(1)` |
| [ ] | `/partition_by` | — |
| [x] | `/quantile` | `$df.col(...).quantile(q)` |
| [ ] | `/read_avro` | — |
| [ ] | `/read_clipboard` | — |
| [ ] | `/read_csv` | — |
| [ ] | `/read_csv_batched` | — |
| [ ] | `/read_database` | — |
| [ ] | `/read_database_uri` | — |
| [ ] | `/read_delta` | — |
| [ ] | `/read_excel` | — |
| [ ] | `/read_ipc` | — |
| [ ] | `/read_ipc_schema` | — |
| [ ] | `/read_ipc_stream` | — |
| [ ] | `/read_json` | — |
| [ ] | `/read_lines` | — |
| [ ] | `/read_ndjson` | — |
| [ ] | `/read_ods` | — |
| [ ] | `/read_parquet` | — |
| [ ] | `/read_parquet_metadata` | — |
| [ ] | `/read_parquet_schema` | — |
| [x] | `/reduce` | Custom accumulator expressions |
| [ ] | `/register_extension_type` | — |
| [x] | `/repeat` | `$df.lit(val)` / `$df.col(...).repeatBy(n)` |
| [x] | `/rolling_corr` | `$df.col(...).rolling(w, ...)` |
| [x] | `/rolling_cov` | `$df.col(...).rolling(w, ...)` |
| [x] | `/row_index` | `df.withRowIndex()` |
| [ ] | `/scan_arrow_c_stream` | — |
| [ ] | `/scan_csv` | — |
| [ ] | `/scan_delta` | — |
| [ ] | `/scan_iceberg` | — |
| [ ] | `/scan_ipc` | — |
| [ ] | `/scan_lines` | — |
| [ ] | `/scan_ndjson` | — |
| [ ] | `/scan_parquet` | — |
| [ ] | `/scan_pyarrow_dataset` | — |
| [ ] | `/ScanCastOptions` | — |
| [ ] | `/self_dtype` | — |
| [x] | `/select` | `df.select(...)` |
| [ ] | `/set_random_seed` | — |
| [ ] | `/sql` | — |
| [ ] | `/sql_expr` | — |
| [x] | `/std` | `$df.col(...).std()` |
| [ ] | `/StringCache` | — |
| [x] | `/struct` | `$df.struct(...)` |
| [x] | `/sum` | `$df.col(...).sum()` |
| [x] | `/sum_horizontal` | `$df.horizontal(<cols>).sum()` |
| [x] | `/tail` | `df.tail(n)` / `$df.col(...).slice(-n, n)` |
| [x] | `/time` | `$df.datetime(...)` / `$df.time(...)` |
| [x] | `/time_range` | `$df.seqRange(...)` |
| [x] | `/time_ranges` | `$df.seqRange(...)` |
| [ ] | `/union` | — |
| [ ] | `/unregister_extension_type` | — |
| [ ] | `/using_string_cache` | — |
| [x] | `/var` | `$df.col(...).variance()` |
| [ ] | `/when` | — |
| [x] | `/zeros` | `$df.lit(0)` |

## DataFrame

| Status | Polars | df-script |
| --- | --- | --- |
| [ ] | `/DataFrame/__array__` | — |
| [ ] | `/DataFrame/__arrow_c_stream__` | — |
| [ ] | `/DataFrame/__dataframe__` | — |
| [ ] | `/DataFrame/__getitem__` | Deferred: requires standalone `Series` type |
| [ ] | `/DataFrame/__setitem__` | Deferred: requires standalone `Series` type |
| [ ] | `/DataFrame/approx_n_unique` | — |
| [x] | `/DataFrame/bottom_k` | `$df.dataFrame(...).sort({ by: <col>, descending: false }).head(k)` |
| [x] | `/DataFrame/cast` | `$df.dataFrame(...).cast(dtype)` or `$df.dataFrame(...).cast({ col: dtype })` |
| [x] | `/DataFrame/clear` | `$df.dataFrame(...).slice(0, 0)` |
| [x] | `/DataFrame/clone` | `$df.dataFrame(...).clone()` |
| [x] | `/DataFrame/collect_schema` | `$df.dataFrame(...).schema` |
| [x] | `/DataFrame/columns` | `$df.dataFrame(...).columns` |
| [ ] | `/DataFrame/corr` | `df.corr([columns], options)` matrix calculation with subset selection and prepended variable column |
| [x] | `/DataFrame/count` | `$df.dataFrame(...).height` [total rows] or `$df.dataFrame(...).select($df.all().count())` [non-null per column] |
| [ ] | `/DataFrame/describe` | — |
| [ ] | `/DataFrame/deserialize` | JSON format available via `$df.readJson()`; binary buffer format tracked in Future Scope |
| [x] | `/DataFrame/drop` | `$df.dataFrame(...).drop(cols)` |
| [ ] | `/DataFrame/drop_in_place` | Deferred: requires standalone `Series` type |
| [x] | `/DataFrame/drop_nans` | `$df.dataFrame(...).filter($df.all().isNotNan())` |
| [x] | `/DataFrame/drop_nulls` | `$df.dataFrame(...).dropNulls(<subset>)` |
| [x] | `/DataFrame/dtypes` | `$df.dataFrame(...).dtypes` |
| [x] | `/DataFrame/equals` | `$df.dataFrame(...).equals(other, { nullsEqual })` |
| [ ] | `/DataFrame/estimated_size` | — |
| [x] | `/DataFrame/explode` | `$df.dataFrame(...).explode(cols, options?)` |
| [x] | `/DataFrame/fill` | `$df.dataFrame(...).fill(target, options?)` |
| [x] | `/DataFrame/fill_nan` | `$df.dataFrame(...).fillNan(options?)` |
| [x] | `/DataFrame/fill_null` | `$df.dataFrame(...).fillNull(options?)` |
| [x] | `/DataFrame/filter` | `$df.dataFrame(...).filter(predicate)` |
| [ ] | `/DataFrame/flags` | Polars internal engine metadata exposing chunk-level optimization flags like SORTED_ASC / FAST_EXPLODE |
| [ ] | `/DataFrame/fold` | — |
| [ ] | `/DataFrame/gather` | — |
| [ ] | `/DataFrame/gather_every` | — |
| [ ] | `/DataFrame/get_column` | Deferred: requires standalone `Series` type |
| [x] | `/DataFrame/get_column_index` | `$df.dataFrame(...).columns.indexOf(<col>)` |
| [x] | `/DataFrame/get_columns` | `$df.dataFrame(...).columns.map(c => $df.dataFrame(...)._columns[c])` / `.toDict()` |
| [ ] | `/DataFrame/glimpse` | — |
| [ ] | `/DataFrame/hash_rows` | Deferred: requires standalone `Series` type; internal row hashing used in groupBy/join |
| [x] | `/DataFrame/head` | `$df.dataFrame(...).head(n)` |
| [x] | `/DataFrame/height` | `$df.dataFrame(...).height` |
| [x] | `/DataFrame/hstack` | `$df.concat([df1, df2], { how: "horizontal" })` |
| [x] | `/DataFrame/insert_column` | `$df.dataFrame(...).insertColumn(index, name, expr)` |
| [ ] | `/DataFrame/interpolate` | — |
| [ ] | `/DataFrame/is_duplicated` | — |
| [x] | `/DataFrame/is_empty` | `$df.dataFrame(...).height === 0` |
| [ ] | `/DataFrame/is_sorted` | — |
| [ ] | `/DataFrame/is_unique` | — |
| [x] | `/DataFrame/item` | `$df.dataFrame(...).item(row?, col?)` |
| [x] | `/DataFrame/iter_columns` | `$df.dataFrame(...).iterColumns()` |
| [x] | `/DataFrame/iter_rows` | `$df.dataFrame(...).iterRows()` |
| [ ] | `/DataFrame/iter_slices` | — |
| [x] | `/DataFrame/join` | `$df.dataFrame(...).join(other, { on, how, ... })` |
| [x] | `/DataFrame/join_asof` | `$df.dataFrame(...).joinAsof(other, { on, by, strategy, ... })` |
| [x] | `/DataFrame/join_where` | `$df.dataFrame(...).joinWhere(other, $df.col("a").gt($df.col("b")), { how: "inner" })` |
| [ ] | `/DataFrame/lazy` | — |
| [x] | `/DataFrame/limit` | `$df.dataFrame(...).limit(n)` |
| [ ] | `/DataFrame/map_columns` | — |
| [ ] | `/DataFrame/map_rows` | — |
| [ ] | `/DataFrame/match_to_schema` | — |
| [x] | `/DataFrame/max` | `$df.dataFrame(...).select($df.all().max())` |
| [x] | `/DataFrame/max_horizontal` | `$df.dataFrame(...).select($df.horizontal(<cols>).max())` |
| [x] | `/DataFrame/mean` | `$df.dataFrame(...).select($df.all().mean())` |
| [x] | `/DataFrame/mean_horizontal` | `$df.dataFrame(...).select($df.horizontal(<cols>).mean())` |
| [x] | `/DataFrame/median` | `$df.dataFrame(...).select($df.all().median())` |
| [x] | `/DataFrame/melt` | `$df.dataFrame(...).unpivot(options)` |
| [ ] | `/DataFrame/merge_sorted` | — |
| [x] | `/DataFrame/min` | `$df.dataFrame(...).select($df.all().min())` |
| [x] | `/DataFrame/min_horizontal` | `$df.dataFrame(...).select($df.horizontal(<cols>).min())` |
| [ ] | `/DataFrame/n_chunks` | — |
| [x] | `/DataFrame/n_unique` | `$df.dataFrame(...).select($df.all().nUnique())` |
| [x] | `/DataFrame/null_count` | `$df.dataFrame(...).select($df.all().nullCount())` |
| [x] | `/DataFrame/partition_by` | `$df.dataFrame(...).partitionBy(keys, { asDict? })` |
| [ ] | `/DataFrame/pipe` | — |
| [x] | `/DataFrame/pivot` | `$df.dataFrame(...).pivot(options)` |
| [x] | `/DataFrame/product` | `$df.dataFrame(...).select($df.all().product())` |
| [x] | `/DataFrame/quantile` | `$df.dataFrame(...).select($df.all().quantile(q))` |
| [ ] | `/DataFrame/rechunk` | — |
| [x] | `/DataFrame/remove` | `$df.dataFrame(...).filter(<predicate>.not())` |
| [x] | `/DataFrame/rename` | `$df.dataFrame(...).rename(mapping)` |
| [ ] | `/DataFrame/replace_column` | Deferred: requires standalone `Series` type; currently `$df.dataFrame(...).withColumns(...)` |
| [x] | `/DataFrame/reverse` | `$df.dataFrame(...).reverse()` |
| [ ] | `/DataFrame/rolling` | — |
| [x] | `/DataFrame/row` | `$df.dataFrame(...).row(index)` |
| [x] | `/DataFrame/rows` | `$df.dataFrame(...).rows()` |
| [ ] | `/DataFrame/rows_by_key` | — |
| [ ] | `/DataFrame/sample` | — |
| [x] | `/DataFrame/schema` | `$df.dataFrame(...).schema` |
| [x] | `/DataFrame/select` | `$df.dataFrame(...).select(...)` |
| [x] | `/DataFrame/select_seq` | `$df.dataFrame(...).select(...)` — in Polars this executes sequentially rather than multi-threaded; in JS/TS the event loop engine is already strictly sequential and deterministic by default |
| [ ] | `/DataFrame/serialize` | JSON format available via `$df.dataFrame(...).writeJson()`; binary buffer format tracked in Future Scope |
| [ ] | `/DataFrame/set_sorted` | Future candidate: internal metadata flag asserting pre-sorted column order to bypass sorting checks |
| [x] | `/DataFrame/shape` | `$df.dataFrame(...).shape` |
| [x] | `/DataFrame/shift` | `$df.dataFrame(...).select($df.all().shift(n, { fillValue }))` |
| [ ] | `/DataFrame/show` | — |
| [ ] | `/DataFrame/shrink_to_fit` | N/A in JS: Rust/Arrow uses this to release excess heap `capacity` down to `len`; in JS/V8, array backing stores and memory compaction are handled automatically by the engine GC |
| [x] | `/DataFrame/slice` | `$df.dataFrame(...).slice(offset, length?)` |
| [x] | `/DataFrame/sort` | `$df.dataFrame(...).sort(options)` |
| [ ] | `/DataFrame/sql` | Planned as tree-shakeable standalone function or separate subpath plugin `df-script/sql` to avoid bloating the core bundle with SQL parser/grammar overhead. Use a separate parser / plugin for now |
| [x] | `/DataFrame/std` | `$df.dataFrame(...).select($df.all().std())` |
| [x] | `/DataFrame/sum` | `$df.dataFrame(...).select($df.all().sum())` |
| [x] | `/DataFrame/sum_horizontal` | `$df.dataFrame(...).select($df.horizontal(<cols>).sum())` |
| [x] | `/DataFrame/tail` | `$df.dataFrame(...).tail(n)` |
| [ ] | `/DataFrame/to_arrow` | — |
| [x] | `/DataFrame/to_dict` | `$df.dataFrame(...).toDict()` |
| [x] | `/DataFrame/to_dicts` | `$df.dataFrame(...).toDicts()` |
| [ ] | `/DataFrame/to_dummies` | — |
| [ ] | `/DataFrame/to_init_repr` | — |
| [ ] | `/DataFrame/to_jax` | — |
| [ ] | `/DataFrame/to_numpy` | — |
| [ ] | `/DataFrame/to_pandas` | — |
| [ ] | `/DataFrame/to_series` | Deferred: requires standalone `Series` type |
| [ ] | `/DataFrame/to_struct` | — |
| [ ] | `/DataFrame/to_torch` | — |
| [x] | `/DataFrame/top_k` | `$df.dataFrame(...).sort({ by: <col>, descending: true }).head(k)` |
| [x] | `/DataFrame/transpose` | `$df.dataFrame(...).transpose(options?)` |
| [x] | `/DataFrame/unique` | `$df.dataFrame(...).unique(subset?, options?)` |
| [ ] | `/DataFrame/unnest` | — |
| [x] | `/DataFrame/unpivot` | `$df.dataFrame(...).unpivot(options)` |
| [x] | `/DataFrame/unstack` | `$df.dataFrame(...).unstack(<cols>, { step, how, fillValues })` |
| [ ] | `/DataFrame/update` | — |
| [ ] | `/DataFrame/upsample` | — |
| [x] | `/DataFrame/var` | `$df.dataFrame(...).select($df.all().variance())` |
| [x] | `/DataFrame/vstack` | `$df.concat([df1, df2], { how: "vertical" })` |
| [x] | `/DataFrame/width` | `$df.dataFrame(...).width` |
| [x] | `/DataFrame/with_columns` | `$df.dataFrame(...).withColumns(...)` |
| [x] | `/DataFrame/with_columns_seq` | `$df.dataFrame(...).withColumns(...)` — deterministic & sequential by default in JS |
| [x] | `/DataFrame/with_row_count` | `$df.dataFrame(...).withRowIndex(name?, offset?)` — alias for `with_row_index` |
| [x] | `/DataFrame/with_row_index` | `$df.dataFrame(...).withRowIndex(name?, offset?)` |
| [ ] | `/DataFrame/write_avro` | — |
| [ ] | `/DataFrame/write_clipboard` | — |
| [x] | `/DataFrame/write_csv` | `$df.dataFrame(...).writeCsv(path, options?)` |
| [ ] | `/DataFrame/write_database` | — |
| [ ] | `/DataFrame/write_delta` | — |
| [ ] | `/DataFrame/write_excel` | — |
| [ ] | `/DataFrame/write_iceberg` | — |
| [ ] | `/DataFrame/write_ipc` | — |
| [ ] | `/DataFrame/write_ipc_stream` | — |
| [x] | `/DataFrame/write_json` | `$df.dataFrame(...).writeJson(path, options?)` |
| [ ] | `/DataFrame/write_ndjson` | — |
| [ ] | `/DataFrame/write_parquet` | — |

## DataFrame GroupBy

| Status | Polars | df-script |
| --- | --- | --- |
| [x] | `/DataFrame/group_by` | `$df.dataFrame(...).groupBy(keys)` |
| [ ] | `/DataFrame/group_by/__iter__` | — |
| [x] | `/DataFrame/group_by/agg` | `$df.dataFrame(...).groupBy(keys).agg(...)` |
| [x] | `/DataFrame/group_by/all` | `$df.dataFrame(...).groupBy(keys).all()`   / `.agg($df.all().all())` |
| [x] | `/DataFrame/group_by/count` | `$df.dataFrame(...).groupBy(keys).count()` / `.agg($df.all().count())` / `.agg($df.len().alias("count"))` |
| [x] | `/DataFrame/group_by/first` | `$df.dataFrame(...).groupBy(keys).first()` / `.agg($df.all().first())` |
| [ ] | `/DataFrame/group_by/having` | — |
| [x] | `/DataFrame/group_by/head` | `$df.dataFrame(...).groupBy(keys).head(n)` |
| [x] | `/DataFrame/group_by/last` | `$df.dataFrame(...).groupBy(keys).last()`  / `.agg($df.all().last())` |
| [x] | `/DataFrame/group_by/len` | `$df.dataFrame(...).groupBy(keys).len()`   / `.agg($df.len())` |
| [ ] | `/DataFrame/group_by/map_groups` | — |
| [x] | `/DataFrame/group_by/max` | `$df.dataFrame(...).groupBy(keys).max()`   / `.agg($df.all().max())` |
| [x] | `/DataFrame/group_by/mean` | `$df.dataFrame(...).groupBy(keys).mean()`  / `.agg($df.all().mean())` |
| [x] | `/DataFrame/group_by/median` | `$df.dataFrame(...).groupBy(keys).median()`/ `.agg($df.all().median())` |
| [x] | `/DataFrame/group_by/min` | `$df.dataFrame(...).groupBy(keys).min()` / `.agg($df.all().min())` |
| [x] | `/DataFrame/group_by/n_unique` | `$df.dataFrame(...).groupBy(keys).nUnique()` / `.agg($df.all().nUnique())` |
| [x] | `/DataFrame/group_by/quantile` | `$df.dataFrame(...).groupBy(keys).quantile(q)` / `.agg($df.all().quantile(q))` |
| [x] | `/DataFrame/group_by/sum` | `$df.dataFrame(...).groupBy(keys).sum()` / `.agg($df.all().sum())` |
| [x] | `/DataFrame/group_by/tail` | `$df.dataFrame(...).groupBy(keys).tail(n)` |
| [x] | `/DataFrame/group_by_dynamic` | `$df.dataFrame(...).groupByDynamic(<index_col>, { every, period, ... })` |

## Expressions (Core)

| Status | Polars | df-script |
| --- | --- | --- |
| [x] | `/Expr/abs` | `.abs()` |
| [x] | `/Expr/add` | `.add()` |
| [ ] | `/Expr/agg_groups` | — |
| [x] | `/Expr/alias` | `.alias(name)` |
| [x] | `/Expr/all` | `.all()` |
| [x] | `/Expr/and_` | `.and()` |
| [x] | `/Expr/any` | `.any()` |
| [ ] | `/Expr/append` | — |
| [ ] | `/Expr/approx_n_unique` | — |
| [x] | `/Expr/arccos` | `.arccos()` |
| [x] | `/Expr/arccosh` | `.arccosh()` |
| [x] | `/Expr/arcsin` | `.arcsin()` |
| [x] | `/Expr/arcsinh` | `.arcsinh()` |
| [x] | `/Expr/arctan` | `.arctan()` |
| [x] | `/Expr/arctanh` | `.arctanh()` |
| [x] | `/Expr/arg_max` | `.argMax()` |
| [x] | `/Expr/arg_min` | `.argMin()` |
| [ ] | `/Expr/arg_sort` | — |
| [ ] | `/Expr/arg_true` | — |
| [ ] | `/Expr/arg_unique` | — |
| [x] | `/Expr/backward_fill` | `.fillNull({ strategy: "backward" })` |
| [ ] | `/Expr/bin/contains` | — |
| [ ] | `/Expr/bin/decode` | — |
| [ ] | `/Expr/bin/encode` | — |
| [ ] | `/Expr/bin/ends_with` | — |
| [ ] | `/Expr/bin/get` | — |
| [ ] | `/Expr/bin/head` | — |
| [ ] | `/Expr/bin/reinterpret` | — |
| [ ] | `/Expr/bin/size` | — |
| [ ] | `/Expr/bin/slice` | — |
| [ ] | `/Expr/bin/starts_with` | — |
| [ ] | `/Expr/bin/tail` | — |
| [x] | `/Expr/bitwise_and` | `.bitwiseAnd()` |
| [ ] | `/Expr/bitwise_count_ones` | — |
| [ ] | `/Expr/bitwise_count_zeros` | — |
| [ ] | `/Expr/bitwise_leading_ones` | — |
| [ ] | `/Expr/bitwise_leading_zeros` | — |
| [x] | `/Expr/bitwise_or` | `.bitwiseOr()` |
| [ ] | `/Expr/bitwise_trailing_ones` | — |
| [ ] | `/Expr/bitwise_trailing_zeros` | — |
| [x] | `/Expr/bitwise_xor` | `.bitwiseXor()` |
| [x] | `/Expr/bottom_k` | `.sort({ descending: false }).slice(0, k)` |
| [x] | `/Expr/bottom_k_by` | `.sortBy(by, { descending: false }).slice(0, k)` |
| [x] | `/Expr/cast` | `.cast(dataType, options?)` |
| [ ] | `/Expr/cat/ends_with` | — |
| [ ] | `/Expr/cat/get_categories` | — |
| [ ] | `/Expr/cat/len_bytes` | — |
| [ ] | `/Expr/cat/len_chars` | — |
| [ ] | `/Expr/cat/physical` | — |
| [ ] | `/Expr/cat/starts_with` | — |
| [ ] | `/Expr/cat/to` | — |
| [x] | `/Expr/cbrt` | `.cbrt()` |
| [x] | `/Expr/ceil` | `.ceil()` |
| [x] | `/Expr/clip` | `.clip(lower?, upper?)` |
| [x] | `/Expr/cos` | `.cos()` |
| [x] | `/Expr/cosh` | `.cosh()` |
| [x] | `/Expr/cot` | `.cot()` |
| [x] | `/Expr/count` | `.count()` |
| [x] | `/Expr/cum_count` | `.cumCount()` |
| [x] | `/Expr/cum_max` | `.cumMax()` |
| [x] | `/Expr/cum_min` | `.cumMin()` |
| [x] | `/Expr/cum_prod` | `.cumProd()` |
| [x] | `/Expr/cum_sum` | `.cumSum()` |
| [ ] | `/Expr/cumulative_eval` | — |
| [ ] | `/Expr/cut` | — |
| [x] | `/Expr/degrees` | `.degrees()` |
| [ ] | `/Expr/deserialize` | — |
| [x] | `/Expr/diff` | `.sub($df.col(...).lag(n))` |
| [x] | `/Expr/dot` | `.dot(other)` |
| [x] | `/Expr/drop_nans` | `.filter($df.col(...).isNotNan())` |
| [x] | `/Expr/drop_nulls` | `.filter($df.col(...).isNotNull())` |
| [x] | `/Expr/entropy` | `.entropy()` |
| [x] | `/Expr/eq` | `.eq(other)` |
| [x] | `/Expr/eq_missing` | `.eqMissing(other)` |
| [x] | `/Expr/ewm_kurt` | `.ewmKurt(options)` |
| [x] | `/Expr/ewm_mean` | `.ewmMean(options)` |
| [x] | `/Expr/ewm_mean_by` | `.ewmMean({ by, halfLife, ... })` |
| [x] | `/Expr/ewm_skew` | `.ewmSkew(options)` |
| [x] | `/Expr/ewm_std` | `.ewmStd(options)` |
| [x] | `/Expr/ewm_sum` | `.ewmSum(options)` |
| [x] | `/Expr/ewm_sum_by` | `.ewmSum({ by, halfLife, ... })` |
| [x] | `/Expr/ewm_var` | `.ewmVar(options)` |
| [x] | `/Expr/exclude` | `$df.exclude(...)` |
| [x] | `/Expr/exp` | `.exp()` |
| [ ] | `/Expr/explode` | — |
| [ ] | `/Expr/ext/storage` | — |
| [ ] | `/Expr/ext/to` | — |
| [ ] | `/Expr/extend_constant` | — |
| [x] | `/Expr/fill_nan` | `.fillNan(optionsOrValue)` |
| [x] | `/Expr/fill_null` | `.fillNull(optionsOrValue)` |
| [x] | `/Expr/filter` | `.filter(predicate)` |
| [x] | `/Expr/first` | `.first()` |
| [ ] | `/Expr/flatten` | — |
| [x] | `/Expr/floor` | `.floor()` |
| [x] | `/Expr/floordiv` | `.floordiv(other)` |
| [x] | `/Expr/forward_fill` | `.fillNull({ strategy: "forward" })` |
| [ ] | `/Expr/from_json` | — |
| [ ] | `/Expr/gather` | — |
| [ ] | `/Expr/gather_every` | — |
| [x] | `/Expr/ge` | `.ge(other)` |
| [ ] | `/Expr/get` | — |
| [x] | `/Expr/gt` | `.gt(other)` |
| [x] | `/Expr/has_nulls` | `.hasNulls()` |
| [ ] | `/Expr/hash` | — |
| [x] | `/Expr/head` | `.slice(0, n)` |
| [ ] | `/Expr/hist` | — |
| [x] | `/Expr/implode` | `.implode()` |
| [ ] | `/Expr/index_of` | — |
| [ ] | `/Expr/inspect` | — |
| [ ] | `/Expr/interpolate` | — |
| [ ] | `/Expr/interpolate_by` | — |
| [x] | `/Expr/is_between` | `.between(lower, upper, closed?)` |
| [x] | `/Expr/is_close` | `.isClose(other, options?)` |
| [x] | `/Expr/is_duplicated` | `.isDuplicated()` |
| [ ] | `/Expr/is_empty` | — |
| [x] | `/Expr/is_finite` | `.isFinite()` |
| [x] | `/Expr/is_first_distinct` | `.isNDistinct(0)` |
| [x] | `/Expr/is_in` | `.isIn(values)` |
| [x] | `/Expr/is_infinite` | `.isInfinite()` |
| [x] | `/Expr/is_last_distinct` | `.isNDistinct(-1)` |
| [x] | `/Expr/is_nan` | `.isNan()` |
| [x] | `/Expr/is_not_nan` | `.isNotNan()` |
| [x] | `/Expr/is_not_null` | `.isNotNull()` |
| [x] | `/Expr/is_null` | `.isNull()` |
| [x] | `/Expr/is_unique` | `.isUnique()` |
| [ ] | `/Expr/item` | — |
| [x] | `/Expr/kurtosis` | `.kurtosis()` |
| [x] | `/Expr/last` | `.last()` |
| [x] | `/Expr/le` | `.le(other)` |
| [x] | `/Expr/len` | `.count()` |
| [x] | `/Expr/lt` | `.lt(other)` |
| [x] | `/Expr/limit` | `.slice(0, n)` |
| [x] | `/Expr/log` | `.log(base?)` |
| [x] | `/Expr/log10` | `.log(10)` |
| [x] | `/Expr/log1p` | `.log1p()` |
| [ ] | `/Expr/lower_bound` | — |
| [ ] | `/Expr/map_batches` | — |
| [ ] | `/Expr/map_elements` | — |
| [x] | `/Expr/max` | `.max()` |
| [x] | `/Expr/max_by` | `.maxBy(by)` |
| [x] | `/Expr/mean` | `.mean()` |
| [x] | `/Expr/median` | `.median()` |
| [ ] | `/Expr/meta/as_expression` | — |
| [ ] | `/Expr/meta/eq` | — |
| [ ] | `/Expr/meta/has_multiple_outputs` | — |
| [ ] | `/Expr/meta/is_column` | — |
| [ ] | `/Expr/meta/is_column_selection` | — |
| [ ] | `/Expr/meta/is_literal` | — |
| [ ] | `/Expr/meta/is_regex_projection` | — |
| [ ] | `/Expr/meta/ne` | — |
| [ ] | `/Expr/meta/output_name` | — |
| [ ] | `/Expr/meta/pop` | — |
| [ ] | `/Expr/meta/root_names` | — |
| [ ] | `/Expr/meta/serialize` | — |
| [ ] | `/Expr/meta/show_graph` | — |
| [ ] | `/Expr/meta/tree_format` | — |
| [ ] | `/Expr/meta/undo_aliases` | — |
| [ ] | `/Expr/meta/write_json` | — |
| [x] | `/Expr/min` | `.min()` |
| [x] | `/Expr/min_by` | `.minBy(by)` |
| [x] | `/Expr/mod` | `.mod(other)` |
| [x] | `/Expr/mode` | `.mode()` |
| [x] | `/Expr/mul` | `.mul(other)` |
| [x] | `/Expr/n_unique` | `.nUnique()` |
| [ ] | `/Expr/name/keep` | — |
| [ ] | `/Expr/name/map` | — |
| [ ] | `/Expr/name/map_fields` | — |
| [ ] | `/Expr/name/prefix` | — |
| [ ] | `/Expr/name/prefix_fields` | — |
| [ ] | `/Expr/name/replace` | — |
| [ ] | `/Expr/name/suffix` | — |
| [ ] | `/Expr/name/suffix_fields` | — |
| [ ] | `/Expr/name/to_lowercase` | — |
| [ ] | `/Expr/name/to_uppercase` | — |
| [x] | `/Expr/nan_max` | `.nanMax()` |
| [x] | `/Expr/nan_min` | `.nanMin()` |
| [x] | `/Expr/ne` | `.ne(other)` |
| [x] | `/Expr/ne_missing` | `.neMissing(other)` |
| [x] | `/Expr/neg` | `.negate()` |
| [x] | `/Expr/not_` | `.not()` |
| [x] | `/Expr/null_count` | `.nullCount()` |
| [x] | `/Expr/or_` | `.or()` |
| [x] | `/Expr/over` | `.over(partitionBy)` |
| [x] | `/Expr/pct_change` | `.sub($df.col(...).lag(n)).div($df.col(...).lag(n))` |
| [x] | `/Expr/peak_max` | `.eq($df.col(...).cumMax())` |
| [x] | `/Expr/peak_min` | `.eq($df.col(...).cumMin())` |
| [ ] | `/Expr/pipe` | — |
| [x] | `/Expr/pow` | `.pow(exponent)` |
| [x] | `/Expr/product` | `.product()` |
| [ ] | `/Expr/qcut` | — |
| [x] | `/Expr/quantile` | `.quantile(q, options?)` |
| [x] | `/Expr/radians` | `.radians()` |
| [x] | `/Expr/rank` | `.rank(options?)` |
| [ ] | `/Expr/rechunk` | — |
| [ ] | `/Expr/reinterpret` | — |
| [ ] | `/Expr/repeat_by` | — |
| [ ] | `/Expr/replace` | — |
| [ ] | `/Expr/replace_strict` | — |
| [ ] | `/Expr/reshape` | — |
| [x] | `/Expr/reverse` | `.reverse()` |
| [ ] | `/Expr/rle` | — |
| [x] | `/Expr/rle_id` | `.ne($df.col(...).lag(1)).cumSum()` |
| [x] | `/Expr/rolling` | `.rolling(w, exprOrFn)` |
| [ ] | `/Expr/rolling_kurtosis` | — |
| [ ] | `/Expr/rolling_map` | — |
| [x] | `/Expr/rolling_max` | `.rollingMax(w, options?)` |
| [ ] | `/Expr/rolling_max_by` | — |
| [x] | `/Expr/rolling_mean` | `.rollingMean(w, options?)` |
| [ ] | `/Expr/rolling_mean_by` | — |
| [x] | `/Expr/rolling_median` | `.rollingMedian(w, options?)` |
| [ ] | `/Expr/rolling_median_by` | — |
| [x] | `/Expr/rolling_min` | `.rollingMin(w, options?)` |
| [ ] | `/Expr/rolling_min_by` | — |
| [x] | `/Expr/rolling_quantile` | `.rollingQuantile(w, q, options?)` |
| [ ] | `/Expr/rolling_quantile_by` | — |
| [x] | `/Expr/rolling_rank` | `.rollingRank(w, options?)` |
| [ ] | `/Expr/rolling_rank_by` | — |
| [ ] | `/Expr/rolling_skew` | — |
| [x] | `/Expr/rolling_std` | `.rollingStd(w, options?)` |
| [ ] | `/Expr/rolling_std_by` | — |
| [x] | `/Expr/rolling_sum` | `.rollingSum(w, options?)` |
| [ ] | `/Expr/rolling_sum_by` | — |
| [ ] | `/Expr/rolling_var` | — |
| [ ] | `/Expr/rolling_var_by` | — |
| [x] | `/Expr/round` | `.round(decimals?)` |
| [x] | `/Expr/round_sig_figs` | `.roundSigFigs(digits)` |
| [ ] | `/Expr/sample` | — |
| [ ] | `/Expr/search_sorted` | — |
| [ ] | `/Expr/set_sorted` | — |
| [x] | `/Expr/shift` | `.shift(n, { fillValue })` |
| [ ] | `/Expr/shrink_dtype` | — |
| [ ] | `/Expr/shuffle` | — |
| [x] | `/Expr/sign` | `.sign()` |
| [x] | `/Expr/sin` | `.sin()` |
| [x] | `/Expr/sinh` | `.sinh()` |
| [x] | `/Expr/skew` | `.skew()` |
| [x] | `/Expr/slice` | `.slice(offset, length?)` |
| [x] | `/Expr/sort` | `.sort(options?)` |
| [x] | `/Expr/sort_by` | `.sortBy(by, options?)` |
| [x] | `/Expr/sqrt` | `.sqrt()` |
| [x] | `/Expr/std` | `.std()` |
| [x] | `/Expr/sub` | `.sub(other)` |
| [x] | `/Expr/sum` | `.sum()` |
| [x] | `/Expr/tail` | `.slice(-n, n)` |
| [x] | `/Expr/tan` | `.tan()` |
| [x] | `/Expr/tanh` | `.tanh()` |
| [ ] | `/Expr/to_physical` | — |
| [x] | `/Expr/top_k` | `.sort({ descending: true }).slice(0, k)` |
| [x] | `/Expr/top_k_by` | `.sortBy(by, { descending: true }).slice(0, k)` |
| [x] | `/Expr/truediv` | `.div()` |
| [x] | `/Expr/truncate` | `.trunc()` |
| [ ] | `/Expr/unique` | — |
| [ ] | `/Expr/unique_counts` | — |
| [ ] | `/Expr/upper_bound` | — |
| [ ] | `/Expr/value_counts` | — |
| [x] | `/Expr/var` | `.variance()` |
| [ ] | `/Expr/where` | — |
| [x] | `/Expr/xor` | `.xor(other)` |

## Expressions — Array / List (.arr / .list)

| Status | Polars | df-script |
| --- | --- | --- |
| [x] | `/Expr/arr/agg` | `.arr.agg(expr)` |
| [x] | `/Expr/arr/all` | `.arr.all()` |
| [x] | `/Expr/arr/any` | `.arr.any()` |
| [x] | `/Expr/arr/arg_max` | `.arr.argMax()` |
| [x] | `/Expr/arr/arg_min` | `.arr.argMin()` |
| [x] | `/Expr/arr/contains` | `.arr.contains(item)` |
| [x] | `/Expr/arr/count_matches` | `.arr.countMatches(item, options?)` |
| [ ] | `/Expr/arr/dot` | — |
| [x] | `/Expr/arr/eval` | `.arr.eval(expr)` |
| [x] | `/Expr/arr/explode` | `.arr.explode(options?)` |
| [x] | `/Expr/arr/first` | `.arr.first(nullOnOob?)` |
| [x] | `/Expr/arr/get` | `.arr.get(index, nullOnOob?)` |
| [x] | `/Expr/arr/join` | `.arr.join(separator?, options?)` |
| [x] | `/Expr/arr/last` | `.arr.last(nullOnOob?)` |
| [x] | `/Expr/arr/len` | `.arr.len()` / `.arr.lengths()` |
| [x] | `/Expr/arr/max` | `.arr.max()` |
| [x] | `/Expr/arr/mean` | `.arr.mean()` |
| [x] | `/Expr/arr/median` | `.arr.median()` |
| [x] | `/Expr/arr/min` | `.arr.min()` |
| [x] | `/Expr/arr/n_unique` | `.arr.nUnique(options?)` |
| [x] | `/Expr/arr/reverse` | `.arr.reverse()` |
| [x] | `/Expr/arr/shift` | `.arr.shift(n?, options?)` |
| [x] | `/Expr/arr/sort` | `.arr.sort(options?)` |
| [x] | `/Expr/arr/std` | `.arr.std()` |
| [x] | `/Expr/arr/sum` | `.arr.sum()` |
| [ ] | `/Expr/arr/to_list` | — |
| [x] | `/Expr/arr/to_struct` | `.arr.toStruct(options?)` |
| [x] | `/Expr/arr/unique` | `.arr.unique(options?)` |
| [x] | `/Expr/arr/var` | `.arr.variance()` |
| [x] | `/Expr/list/__getitem__` | `.arr.get(index)` |
| [x] | `/Expr/list/agg` | `.arr.agg(expr)` |
| [x] | `/Expr/list/all` | `.arr.all()` |
| [x] | `/Expr/list/any` | `.arr.any()` |
| [x] | `/Expr/list/arg_max` | `.arr.argMax()` |
| [x] | `/Expr/list/arg_min` | `.arr.argMin()` |
| [ ] | `/Expr/list/concat` | — |
| [x] | `/Expr/list/contains` | `.arr.contains(item)` |
| [x] | `/Expr/list/count_matches` | `.arr.countMatches(item, options?)` |
| [ ] | `/Expr/list/diff` | — |
| [x] | `/Expr/list/drop_nulls` | `.arr.eval($df.element().filter($df.element().isNotNull()))` |
| [x] | `/Expr/list/eval` | `.arr.eval(expr)` |
| [x] | `/Expr/list/explode` | `.arr.explode(options?)` |
| [x] | `/Expr/list/filter` | `.arr.filter(expr)` |
| [x] | `/Expr/list/first` | `.arr.first(nullOnOob?)` |
| [x] | `/Expr/list/gather` | `.arr.gather(indices, nullOnOob?)` |
| [x] | `/Expr/list/gather_every` | `.arr.gatherEvery(options?)` |
| [x] | `/Expr/list/get` | `.arr.get(index, nullOnOob?)` |
| [x] | `/Expr/list/head` | `.arr.slice(0, n)` |
| [ ] | `/Expr/list/item` | — |
| [x] | `/Expr/list/join` | `.arr.join(separator?, options?)` |
| [x] | `/Expr/list/last` | `.arr.last(nullOnOob?)` |
| [x] | `/Expr/list/len` | `.arr.len()` / `.arr.lengths()` |
| [x] | `/Expr/list/max` | `.arr.max()` |
| [x] | `/Expr/list/mean` | `.arr.mean()` |
| [x] | `/Expr/list/median` | `.arr.median()` |
| [x] | `/Expr/list/min` | `.arr.min()` |
| [x] | `/Expr/list/n_unique` | `.arr.nUnique(options?)` |
| [x] | `/Expr/list/reverse` | `.arr.reverse()` |
| [ ] | `/Expr/list/sample` | — |
| [ ] | `/Expr/list/set_difference` | — |
| [ ] | `/Expr/list/set_intersection` | — |
| [ ] | `/Expr/list/set_symmetric_difference` | — |
| [ ] | `/Expr/list/set_union` | — |
| [x] | `/Expr/list/shift` | `.arr.shift(n?, options?)` |
| [x] | `/Expr/list/slice` | `.arr.slice(start?, end?)` |
| [x] | `/Expr/list/sort` | `.arr.sort(options?)` |
| [x] | `/Expr/list/std` | `.arr.std()` |
| [x] | `/Expr/list/sum` | `.arr.sum()` |
| [x] | `/Expr/list/tail` | `.arr.slice(-n)` |
| [ ] | `/Expr/list/to_array` | — |
| [x] | `/Expr/list/to_struct` | `.arr.toStruct(options?)` |
| [x] | `/Expr/list/unique` | `.arr.unique(options?)` |
| [x] | `/Expr/list/var` | `.arr.variance()` |

## Expressions — Datetime (.dt)

| Status | Polars | df-script |
| --- | --- | --- |
| [x] | `/Expr/dt/add_business_days` | `.dt.offsetDay(n, { excludeWeekdays: [0, 6], holidays, roll })` |
| [x] | `/Expr/dt/base_utc_offset` | `.dt.utcOffset(tz, { type: "base" })` |
| [x] | `/Expr/dt/cast_time_unit` | `.dt.castTimeUnit(unit)` |
| [x] | `/Expr/dt/century` | `.dt.century(timeZone?)` |
| [ ] | `/Expr/dt/combine` | — |
| [x] | `/Expr/dt/convert_time_zone` | `.dt.convertTimeZone(timeZone)` |
| [x] | `/Expr/dt/date` | `.dt.date()` |
| [x] | `/Expr/dt/datetime` | `.dt.strftime("%Y-%m-%d %H:%M:%S")` |
| [x] | `/Expr/dt/day` | `.dt.day(timeZone?)` |
| [x] | `/Expr/dt/days_in_month` | `.dt.daysInMonth(timeZone?)` |
| [x] | `/Expr/dt/dst_offset` | `.dt.utcOffset(tz, { type: "daylightSavingTime" })` |
| [x] | `/Expr/dt/epoch` | `.dt.epoch(unit?)` |
| [x] | `/Expr/dt/hour` | `.dt.hour(timeZone?)` |
| [x] | `/Expr/dt/is_business_day` | `.dt.isBusinessDay(options?)` |
| [x] | `/Expr/dt/is_leap_year` | `.dt.isLeapYear(timeZone?)` |
| [x] | `/Expr/dt/iso_year` | `.dt.isoYear(timeZone?)` |
| [x] | `/Expr/dt/microsecond` | `.dt.microsecond(timeZone?)` |
| [x] | `/Expr/dt/millennium` | `.dt.millennium(timeZone?)` |
| [x] | `/Expr/dt/millisecond` | `.dt.millisecond(timeZone?)` |
| [x] | `/Expr/dt/minute` | `.dt.minute(timeZone?)` |
| [x] | `/Expr/dt/month` | `.dt.month(timeZone?)` |
| [x] | `/Expr/dt/month_end` | `.dt.monthEnd()` |
| [x] | `/Expr/dt/month_start` | `.dt.monthStart()` |
| [x] | `/Expr/dt/nanosecond` | `.dt.nanosecond(timeZone?)` |
| [x] | `/Expr/dt/offset` | `.dt.utcOffset(tz, { type: "total" })` |
| [ ] | `/Expr/dt/offset_by` | — |
| [x] | `/Expr/dt/ordinal_day` | `.dt.ordinalDay(timeZone?)` |
| [x] | `/Expr/dt/quarter` | `.dt.quarter(timeZone?)` |
| [x] | `/Expr/dt/replace` | `.dt.replace(options)` |
| [x] | `/Expr/dt/replace_time_zone` | `.dt.replace({ timeZone })` |
| [ ] | `/Expr/dt/round` | — |
| [x] | `/Expr/dt/second` | `.dt.second()` |
| [x] | `/Expr/dt/strftime` | `.dt.strftime(format)` |
| [x] | `/Expr/dt/time` | `.dt.time()` |
| [x] | `/Expr/dt/timestamp` | `.dt.timestamp(unit?)` |
| [x] | `/Expr/dt/to_string` | `.dt.strftime(format)` |
| [x] | `/Expr/dt/total_days` | `.dt.totalDays()` |
| [x] | `/Expr/dt/total_hours` | `.dt.totalHours()` |
| [x] | `/Expr/dt/total_microseconds` | `.dt.totalMicroseconds()` |
| [x] | `/Expr/dt/total_milliseconds` | `.dt.totalMilliseconds()` |
| [x] | `/Expr/dt/total_minutes` | `.dt.totalMinutes()` |
| [x] | `/Expr/dt/total_nanoseconds` | `.dt.totalNanoseconds()` |
| [x] | `/Expr/dt/total_seconds` | `.dt.totalSeconds()` |
| [ ] | `/Expr/dt/truncate` | — |
| [x] | `/Expr/dt/week` | `.dt.week(timeZone?)` |
| [x] | `/Expr/dt/weekday` | `.dt.weekday(timeZone?)` |
| [x] | `/Expr/dt/with_time_unit` | `.dt.castTimeUnit(unit)` |
| [x] | `/Expr/dt/year` | `.dt.year(timeZone?)` |

## Expressions — String (.str)

| Status | Polars | df-script |
| --- | --- | --- |
| [x] | `/Expr/str/concat` | `.str.concat(other)` |
| [x] | `/Expr/str/contains` | `.str.contains(pattern)` |
| [x] | `/Expr/str/contains_any` | `.str.containsAny(patterns)` |
| [x] | `/Expr/str/count_matches` | `.str.countMatches(pattern)` |
| [x] | `/Expr/str/decode` | `.str.decode(encoding?)` |
| [x] | `/Expr/str/encode` | `.str.encode(encoding?)` |
| [x] | `/Expr/str/ends_with` | `.str.endsWith(suffix)` |
| [x] | `/Expr/str/escape_regex` | `.str.escapeRegex()` |
| [x] | `/Expr/str/explode` | `.str.explode()` |
| [x] | `/Expr/str/extract` | `.str.extract(pattern, groupIndex?)` |
| [x] | `/Expr/str/extract_all` | `.str.extractAll(pattern)` |
| [x] | `/Expr/str/extract_groups` | `.str.extractGroups(pattern)` |
| [x] | `/Expr/str/extract_many` | `.str.extractMany(patterns)` |
| [x] | `/Expr/str/find` | `.str.find(pattern)` |
| [x] | `/Expr/str/find_many` | `.str.findMany(patterns)` |
| [x] | `/Expr/str/head` | `.str.head(n)` |
| [x] | `/Expr/str/join` | `.str.join(separator?)` |
| [x] | `/Expr/str/json_decode` | `.str.jsonDecode()` |
| [x] | `/Expr/str/json_path_match` | `.str.jsonPathMatch(jsonPath)` |
| [x] | `/Expr/str/len_bytes` | `.str.lenBytes()` |
| [x] | `/Expr/str/len_chars` | `.str.lenChars()` / `.str.len()` |
| [x] | `/Expr/str/normalize` | `.str.normalize(form?)` |
| [x] | `/Expr/str/pad_end` | `.str.padEnd(width, fill?)` / `.str.rpad()` |
| [x] | `/Expr/str/pad_start` | `.str.padStart(width, fill?)` / `.str.lpad()` |
| [x] | `/Expr/str/replace` | `.str.replace(pattern, value)` |
| [x] | `/Expr/str/replace_all` | `.str.replaceAll(pattern, value)` |
| [x] | `/Expr/str/replace_many` | `.str.replaceMany(patterns, replacements)` |
| [x] | `/Expr/str/reverse` | `.str.reverse()` |
| [x] | `/Expr/str/slice` | `.str.slice(start, length?)` |
| [x] | `/Expr/str/split` | `.str.split(delim, options?)` |
| [x] | `/Expr/str/split_exact` | `.str.split(delim, { exact: true, limit: n })` |
| [x] | `/Expr/str/splitn` | `.str.split(delim, { limit: n })` |
| [x] | `/Expr/str/starts_with` | `.str.startsWith(prefix)` |
| [x] | `/Expr/str/strip_chars` | `.str.stripChars(characters?)` / `.str.trim()` |
| [x] | `/Expr/str/strip_chars_end` | `.str.stripCharsEnd(characters?)` / `.str.trimEnd()` |
| [x] | `/Expr/str/strip_chars_start` | `.str.stripCharsStart(characters?)` / `.str.trimStart()` |
| [x] | `/Expr/str/strip_prefix` | `.str.stripPrefix(prefix)` |
| [x] | `/Expr/str/strip_suffix` | `.str.stripSuffix(suffix)` |
| [x] | `/Expr/str/strptime` | `.str.strptime(dtype, options?)` |
| [x] | `/Expr/str/tail` | `.str.tail(n)` |
| [x] | `/Expr/str/to_date` | `.str.toDate(options?)` |
| [x] | `/Expr/str/to_datetime` | `.str.toDatetime(options?)` |
| [x] | `/Expr/str/to_decimal` | `.str.toDecimal(options?)` |
| [x] | `/Expr/str/to_integer` | `.str.toInteger(options?)` |
| [x] | `/Expr/str/to_lowercase` | `.str.toLowerCase()` / `.str.lower()` |
| [x] | `/Expr/str/to_time` | `.str.toTime(options?)` |
| [x] | `/Expr/str/to_titlecase` | `.str.toTitleCase()` |
| [x] | `/Expr/str/to_uppercase` | `.str.toUpperCase()` / `.str.upper()` |
| [x] | `/Expr/str/zfill` | `.str.zfill(width)` |

## Expressions — Struct (.struct)

| Status | Polars | df-script |
| --- | --- | --- |
| [x] | `/Expr/struct/__getitem__` | `.struct[fieldName]` / `.struct.field(name)` |
| [ ] | `/Expr/struct/drop` | — |
| [x] | `/Expr/struct/field` | `.struct.field(name)` |
| [ ] | `/Expr/struct/json_encode` | — |
| [x] | `/Expr/struct/rename_fields` | `.struct.renameFields(mapping)` |
| [x] | `/Expr/struct/unnest` | `.struct.unnest()` |
| [x] | `/Expr/struct/with_fields` | `.struct.withFields(fields)` |

