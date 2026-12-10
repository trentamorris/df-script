# API Parity & Cheat Sheet (pandas → df-script)

Quick-reference mapping from **pandas** to **df-script**.

## DataFrame Inspection & Metadata

| pandas | df-script |
| --- | --- |
| `df.columns` | `df.columns` |
| `df.dtypes` | `df.dtypes` |
| `len(df)` / `df.shape[0]` | `df.height` |
| `df.shape[1]` | `df.width` |
| `df.head(n)` | `df.head(n)` |
| `df.tail(n)` | `df.tail(n)` |
| `df.iloc[start:end]` | `df.slice(start, length)` |
| `df.copy()` | `df.clone()` |
| `df.equals(other)` | `df.equals(other, { nullsEqual })` |

## Selection & Filtering

| pandas | df-script |
| --- | --- |
| `df[['a', 'b']]` | `df.select('a', 'b')` |
| `df.drop(columns=['a'])` | `df.drop('a')` |
| `df[df['a'] > 0]` / `df.query('a > 0')` | `df.filter($df.col('a').gt(0))` |
| `df.select_dtypes(include=...)` | `df.select($df.col(DataType))` |
| `df.filter(regex=...)` | `df.select($df.col(/pattern/))` |

## Missing Data & Cleaning

| pandas | df-script |
| --- | --- |
| `df.dropna()` | `df.dropNulls()` |
| `df.dropna(subset=['a'])` | `df.dropNulls(['a'])` |
| `df.fillna(val)` | `df.fillNull({ value: val })` |
| `df.ffill()` / `df.bfill()` | `df.fillNull({ strategy: 'forward' })` / `'backward'` |
| `df['a'].isna()` | `$df.col('a').isNull()` |
| `df['a'].notna()` | `$df.col('a').isNotNull()` |

## Sorting & Grouping

| pandas | df-script |
| --- | --- |
| `df.sort_values('a', ascending=False)` | `df.sort({ by: 'a', descending: true })` |
| `df.nlargest(k, 'a')` | `df.sort({ by: 'a', descending: true }).head(k)` |
| `df.nsmallest(k, 'a')` | `df.sort({ by: 'a', descending: false }).head(k)` |
| `df.groupby('k').agg(...)` | `df.groupBy('k').agg(...)` |
| `df.groupby('k').size()` / `.count()` | `df.groupBy('k').len()` / `.count()` |
| `df.groupby('k').sum()` / `.mean()` | `df.groupBy('k').sum()` / `.mean()` |

## Joins & Reshaping

| pandas | df-script |
| --- | --- |
| `df.merge(other, on='k', how='inner')` | `df.join(other, { on: 'k', how: 'inner' })` |
| `df.merge(other, left_on='a', right_on='b')` | `df.join(other, { leftOn: 'a', rightOn: 'b' })` |
| `pd.merge_asof(df, other, on='t')` | `df.joinAsof(other, { on: 't' })` |
| `df.explode('a')` | `df.explode('a')` |
| `df.reset_index()` | `df.withRowIndex()` |

## Column & String / Datetime Operations

| pandas | df-script |
| --- | --- |
| `df['a'].astype(...)` | `df.cast({ a: dtype })` |
| `df['s'].str.lower()` / `.upper()` | `$df.col('s').str.toLowerCase()` / `.toUpperCase()` |
| `df['s'].str.strip()` | `$df.col('s').str.stripChars()` |
| `df['s'].str.contains(pat)` | `$df.col('s').str.contains(pat)` |
| `df['s'].str.replace(pat, repl)` | `$df.col('s').str.replace(pat, repl)` |
| `df['s'].str.split(delim)` | `$df.col('s').str.split(delim)` |
| `pd.to_datetime(df['s'])` | `$df.col('s').str.toDatetime()` |
| `df['dt'].dt.tz_convert(tz)` | `$df.col('dt').dt.convertTimeZone(tz)` |
| `df['dt'].dt.floor(freq)` | `$df.col('dt').dt.truncate(every)` |
| `df['a'].rolling(w).mean()` | `$df.col('a').rolling(w, ...)` |
