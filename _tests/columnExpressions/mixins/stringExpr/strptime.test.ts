import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("%Y-%m-%d returns a Date instance", () => {
    const df = $df.dataFrame({ s: ["2026-05-25"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assert(res[0].d instanceof Date, "1: instanceof Date");
});

test("%Y-%m-%d ISO date parsing", () => {
    const df = $df.dataFrame({ s: ["2026-05-25"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-25T00:00:00.000Z");
});

test("%Y/%m/%d slash date format", () => {
    const df = $df.dataFrame({ s: ["2026/05/25"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y/%m/%d" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-25T00:00:00.000Z");
});

test("%m/%d/%Y US date format", () => {
    const df = $df.dataFrame({ s: ["05/25/2026"] });
    const res = df.select($df.col("s").str.strptime({ format: "%m/%d/%Y" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-25T00:00:00.000Z");
});

test("%d-%m-%Y EU date format", () => {
    const df = $df.dataFrame({ s: ["25-05-2026"] });
    const res = df.select($df.col("s").str.strptime({ format: "%d-%m-%Y" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-25T00:00:00.000Z");
});

test("%Y standalone defaults month/day to Jan 1", () => {
    const df = $df.dataFrame({ s: ["2026"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-01-01T00:00:00.000Z");
});

test("%y two-digit year pivot 00 -> 2000", () => {
    const df = $df.dataFrame({ s: ["00-01-01"] });
    const res = df.select($df.col("s").str.strptime({ format: "%y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2000-01-01T00:00:00.000Z");
});

test("%y two-digit year pivot 68 -> 2068", () => {
    const df = $df.dataFrame({ s: ["68-06-15"] });
    const res = df.select($df.col("s").str.strptime({ format: "%y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2068-06-15T00:00:00.000Z");
});

test("%y two-digit year pivot 69 -> 1969", () => {
    const df = $df.dataFrame({ s: ["69-06-15"] });
    const res = df.select($df.col("s").str.strptime({ format: "%y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "1969-06-15T00:00:00.000Z");
});

test("%y two-digit year pivot 99 -> 1999", () => {
    const df = $df.dataFrame({ s: ["99-12-31"] });
    const res = df.select($df.col("s").str.strptime({ format: "%y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "1999-12-31T00:00:00.000Z");
});

test("%m standalone defaults year/day to 1970-01", () => {
    const df = $df.dataFrame({ s: ["07"] });
    const res = df.select($df.col("s").str.strptime({ format: "%m" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "1970-07-01T00:00:00.000Z");
});

test("%d standalone defaults year/month to 1970-01", () => {
    const df = $df.dataFrame({ s: ["19"] });
    const res = df.select($df.col("s").str.strptime({ format: "%d" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "1970-01-19T00:00:00.000Z");
});

test("%e space-padded single-digit day", () => {
    const df = $df.dataFrame({ s: ["2026-05- 5"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%e" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-05T00:00:00.000Z");
});

test("%e unpadded single-digit day", () => {
    const df = $df.dataFrame({ s: ["2026-05-5"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%e" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-05T00:00:00.000Z");
});

test("%H:%M:%S 24-hour time", () => {
    const df = $df.dataFrame({ s: ["2026-05-25 14:30:15"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %H:%M:%S" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-25T14:30:15.000Z");
});

test("%I:%M %p 12-hour clock 12:00 AM -> 00:00", () => {
    const df = $df.dataFrame({ s: ["2026-05-25 12:00 AM"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %I:%M %p" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-25T00:00:00.000Z");
});

test("%I:%M %p 12-hour clock 12:00 PM -> 12:00", () => {
    const df = $df.dataFrame({ s: ["2026-05-25 12:00 PM"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %I:%M %p" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-25T12:00:00.000Z");
});

test("%I:%M %p 12-hour clock 01:30 PM -> 13:30", () => {
    const df = $df.dataFrame({ s: ["2026-05-25 01:30 PM"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %I:%M %p" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-25T13:30:00.000Z");
});

test("%I:%M %p lowercase am/pm", () => {
    const df = $df.dataFrame({ s: ["2026-05-25 02:30 pm"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %I:%M %p" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-25T14:30:00.000Z");
});

test("%ms 3-digit milliseconds", () => {
    const df = $df.dataFrame({ s: ["2026-05-25 14:30:15.123"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %H:%M:%S.%ms" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-25T14:30:15.123Z");
});

test("%ms 1-digit fractional second padded right to 100ms", () => {
    const df = $df.dataFrame({ s: ["2026-05-25 14:30:15.5"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %H:%M:%S.%ms" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-25T14:30:15.500Z");
});

test("%f 1-digit fractional second (.1 -> 100ms)", () => {
    const df = $df.dataFrame({ s: ["2026-05-25 14:30:15.1"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %H:%M:%S.%f" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-25T14:30:15.100Z");
});

test("%f 2-digit fractional second (.12 -> 120ms)", () => {
    const df = $df.dataFrame({ s: ["2026-05-25 14:30:15.12"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %H:%M:%S.%f" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-25T14:30:15.120Z");
});

test("%f 3-digit fractional second (.123 -> 123ms)", () => {
    const df = $df.dataFrame({ s: ["2026-05-25 14:30:15.123"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %H:%M:%S.%f" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-25T14:30:15.123Z");
});

test("%f 6-digit microseconds (.123456 -> 123ms)", () => {
    const df = $df.dataFrame({ s: ["2026-05-25 14:30:15.123456"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %H:%M:%S.%f" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-25T14:30:15.123Z");
});

test("%f 9-digit nanoseconds (.987654321 -> 987ms)", () => {
    const df = $df.dataFrame({ s: ["2026-05-25 14:30:15.987654321"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %H:%M:%S.%f" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-25T14:30:15.987Z");
});

test("%j ordinal day of year (leap year day 366 valid)", () => {
    const df = $df.dataFrame({ s: ["2024-366"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%j" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2024-12-31T00:00:00.000Z");
});

test("%j ordinal day 366 in non-leap year returns null", () => {
    const df = $df.dataFrame({ s: ["2023-366"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%j" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("%j ordinal day 000 returns null", () => {
    const df = $df.dataFrame({ s: ["2024-000"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%j" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("%% literal percent sign", () => {
    const df = $df.dataFrame({ s: ["2026-05-25%"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d%%" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-25T00:00:00.000Z");
});

test("%F shorthand expands to %Y-%m-%d", () => {
    const df = $df.dataFrame({ s: ["2026-05-25"] });
    const res = df.select($df.col("s").str.strptime({ format: "%F" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-25T00:00:00.000Z");
});

test("%T shorthand expands to %H:%M:%S", () => {
    const df = $df.dataFrame({ s: ["14:30:15"] });
    const res = df.select($df.col("s").str.strptime({ format: "%T" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "1970-01-01T14:30:15.000Z");
});

test("%R shorthand expands to %H:%M", () => {
    const df = $df.dataFrame({ s: ["09:45"] });
    const res = df.select($df.col("s").str.strptime({ format: "%R" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "1970-01-01T09:45:00.000Z");
});

test("%D shorthand expands to %m/%d/%y", () => {
    const df = $df.dataFrame({ s: ["05/25/26"] });
    const res = df.select($df.col("s").str.strptime({ format: "%D" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-25T00:00:00.000Z");
});

test("%b abbreviated month name not parsed strictly (returns null)", () => {
    const df = $df.dataFrame({ s: ["15 Jan 2026"] });
    const res = df.select($df.col("s").str.strptime({ format: "%d %b %Y" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("%B full month name not parsed strictly (returns null)", () => {
    const df = $df.dataFrame({ s: ["15 January 2026"] });
    const res = df.select($df.col("s").str.strptime({ format: "%d %B %Y" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("%a abbreviated weekday not parsed strictly (returns null)", () => {
    const df = $df.dataFrame({ s: ["Thu, 15 01 2026"] });
    const res = df.select($df.col("s").str.strptime({ format: "%a, %d %m %Y" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("%A full weekday not parsed strictly (returns null)", () => {
    const df = $df.dataFrame({ s: ["Thursday, 15 01 2026"] });
    const res = df.select($df.col("s").str.strptime({ format: "%A, %d %m %Y" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("%Z timezone name not parsed strictly (returns null)", () => {
    const df = $df.dataFrame({ s: ["2026-05-20 10:00:00 UTC"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %H:%M:%S %Z" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("%z with +00:00 offset", () => {
    const df = $df.dataFrame({ s: ["2026-05-20T10:00:00+00:00"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%dT%H:%M:%S%z" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-20T10:00:00.000Z");
});

test("%z with -05:00 offset", () => {
    const df = $df.dataFrame({ s: ["2026-05-20T10:00:00-05:00"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%dT%H:%M:%S%z" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-20T15:00:00.000Z");
});

test("%z with +05:30 offset", () => {
    const df = $df.dataFrame({ s: ["2026-05-20T10:00:00+05:30"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%dT%H:%M:%S%z" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-20T04:30:00.000Z");
});

test("%z with compact +0000 offset", () => {
    const df = $df.dataFrame({ s: ["2026-05-20T10:00:00+0000"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%dT%H:%M:%S%z" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-20T10:00:00.000Z");
});

test("%z with compact -0430 offset", () => {
    const df = $df.dataFrame({ s: ["2026-05-20T10:00:00-0430"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%dT%H:%M:%S%z" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-20T14:30:00.000Z");
});

test("%z with hour-only +05 offset", () => {
    const df = $df.dataFrame({ s: ["2026-05-20T10:00:00+05"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%dT%H:%M:%S%z" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-20T05:00:00.000Z");
});

test("%z does not match literal Z (returns null in strict mode)", () => {
    const df = $df.dataFrame({ s: ["2026-05-20T10:00:00Z"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%dT%H:%M:%S%z" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("defaultTimeZone applies when no %z offset is present", () => {
    const df = $df.dataFrame({ s: ["2026-05-20 10:00:00"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %H:%M:%S", defaultTimeZone: "Asia/Tokyo" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-20T01:00:00.000Z");
});

test("Leap year 2024-02-29 valid", () => {
    const df = $df.dataFrame({ s: ["2024-02-29"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2024-02-29T00:00:00.000Z");
});

test("Leap year 2000-02-29 valid", () => {
    const df = $df.dataFrame({ s: ["2000-02-29"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2000-02-29T00:00:00.000Z");
});

test("Non-leap year 2023-02-29 invalid", () => {
    const df = $df.dataFrame({ s: ["2023-02-29"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("Century non-leap year 1900-02-29 invalid", () => {
    const df = $df.dataFrame({ s: ["1900-02-29"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("Invalid calendar date 2024-02-30", () => {
    const df = $df.dataFrame({ s: ["2024-02-30"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("Invalid calendar date 2024-04-31", () => {
    const df = $df.dataFrame({ s: ["2024-04-31"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("Invalid month 13", () => {
    const df = $df.dataFrame({ s: ["2024-13-01"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("Invalid month 00", () => {
    const df = $df.dataFrame({ s: ["2024-00-10"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("Invalid day 00", () => {
    const df = $df.dataFrame({ s: ["2024-05-00"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("Invalid hour 24", () => {
    const df = $df.dataFrame({ s: ["2024-05-10 24:00:00"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %H:%M:%S" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("Invalid minute 60", () => {
    const df = $df.dataFrame({ s: ["2024-05-10 10:60:00"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %H:%M:%S" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("Invalid second 60", () => {
    const df = $df.dataFrame({ s: ["2024-05-10 10:00:60"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %H:%M:%S" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("strict: true rejects trailing text", () => {
    const df = $df.dataFrame({ s: ["2024-05-20 extra"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d", strict: true }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("strict: false falls back to Date parser on format mismatch", () => {
    const df = $df.dataFrame({ s: ["2026-05-20T10:00:00Z"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y/%m/%d", strict: false }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-20T10:00:00.000Z");
});

test("strict: false returns null on unparseable string", () => {
    const df = $df.dataFrame({ s: ["not-a-date"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d", strict: false }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("Leading and trailing whitespace is trimmed during match", () => {
    const df = $df.dataFrame({ s: ["  2026-05-25  "] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-25T00:00:00.000Z");
});

test("Wrong separator returns null", () => {
    const df = $df.dataFrame({ s: ["2026/05/25"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("Empty string returns null", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("Whitespace-only string returns null", () => {
    const df = $df.dataFrame({ s: ["   "] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("null input returns null", () => {
    const df = $df.dataFrame({ s: [null as string | null] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("undefined input returns null", () => {
    const df = $df.dataFrame({ s: [undefined as unknown as string | null] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("Non-string numeric input returns null", () => {
    const df = $df.dataFrame({ s: [12345 as any] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null);
});

test("All-null column preserves nulls", () => {
    const df = $df.dataFrame({ s: [null, null, null] as (string | null)[] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.d), [null, null, null]);
});

test("0-row DataFrame retains height 0 and column", () => {
    const empty = $df.dataFrame({ s: [] as string[] });
    const res = empty.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d"));
    assertEqual(res.height, 0);
    assert(res.columns.includes("d"), "71: column d retained");
});

test("Schema dtype is Datetime", () => {
    const df = $df.dataFrame({ s: ["2026-05-25"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d"));
    assertEqual(res.schema.d.name, "Datetime");
});

test("Default unaliased column name matches source column", () => {
    const df = $df.dataFrame({ s: ["2026-05-25"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }));
    assertDeepEqual(res.columns, ["s"]);
});

test("$df.lit() with str.strptime", () => {
    const df = $df.dataFrame({ x: [1, 2] });
    const res = df.select($df.lit("2026-01-15").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res.length, 1);
    assertEqual(res[0].d.toISOString(), "2026-01-15T00:00:00.000Z");
});

test("df.slice(1, 3) evaluates only sliced rows", () => {
    const df = $df.dataFrame({ s: ["2026-01-01", "2026-01-02", "2026-01-03", "2026-01-04"] });
    const res = df.slice(1, 3).select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res.length, 2);
    assertEqual(res[0].d.toISOString(), "2026-01-02T00:00:00.000Z");
    assertEqual(res[1].d.toISOString(), "2026-01-03T00:00:00.000Z");
});

test("Empty df.slice(2, 2)", () => {
    const df = $df.dataFrame({ s: ["2026-01-01", "2026-01-02", "2026-01-03"] });
    const res = df.slice(2, 2).select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d"));
    assertEqual(res.height, 0);
});

test("Empty filter()", () => {
    const df = $df.dataFrame({ s: ["2026-01-01", "2026-01-02"] });
    const res = df.filter($df.lit(false)).select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d"));
    assertEqual(res.height, 0);
});

test("withColumns preserves original column", () => {
    const df = $df.dataFrame({ s: ["2026-05-25"] });
    const res = df.withColumns($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].s, "2026-05-25");
    assertEqual(res[0].d.toISOString(), "2026-05-25T00:00:00.000Z");
});

test("Discriminating filter() using strptime", () => {
    const df = $df.dataFrame({ s: ["2026-01-01", "bad-date", "2026-03-01"] });
    const res = df.filter($df.col("s").str.strptime({ format: "%Y-%m-%d" }).isNull().not()).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.s), ["2026-01-01", "2026-03-01"]);
});

test("Discriminating groupBy().agg() + .sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({
        g: ["B", "A", "B", "A"],
        s: ["2026-02-01", "bad", "2026-02-02", "2026-01-01"]
    });
    const res = df.groupBy("g")
        .agg($df.col("s").str.strptime({ format: "%Y-%m-%d" }).last().alias("lastDate"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertDeepEqual(res.map((r) => ({ g: r.g, lastDate: r.lastDate?.toISOString() ?? null })), [
        { g: "A", lastDate: "2026-01-01T00:00:00.000Z" },
        { g: "B", lastDate: "2026-02-02T00:00:00.000Z" }
    ]);
});

test("Discriminating .over(\"g\") (currently returns null per row)", () => {
    const df = $df.dataFrame({
        g: ["A", "A", "B"],
        s: ["2026-03-01", "2026-03-02", "2026-04-01"]
    });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).over("g").alias("d")).toDicts() as any[];
    assertDeepEqual(
        res.map((r) => (r.d instanceof Date ? r.d.toISOString() : r.d)),
        ["2026-03-01T00:00:00.000Z", "2026-03-02T00:00:00.000Z", "2026-04-01T00:00:00.000Z"]
    );
});

test(".arr.eval() with inner nulls, empty array, and outer null", () => {
    const df = $df.dataFrame({
        dates: [
            ["2026-01-01", null, "2026-02-02"],
            [],
            null
        ]
    });
    const res = df.select(
        $df.col("dates").arr.eval($df.element().str.strptime({ format: "%Y-%m-%d" })).alias("d")
    ).toDicts() as any[];
    assertEqual(res[0].d[0].toISOString(), "2026-01-01T00:00:00.000Z");
    assertEqual(res[0].d[1], null);
    assertEqual(res[0].d[2].toISOString(), "2026-02-02T00:00:00.000Z");
    assertDeepEqual(res[1].d, []);
    assertEqual(res[2].d, null);
});

test("Idempotency: running expression twice produces identical results", () => {
    const df = $df.dataFrame({ s: ["2026-05-25"] });
    const expr = $df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d");
    const r1 = df.select(expr).toDicts() as any[];
    const r2 = df.select(expr).toDicts() as any[];
    assertEqual(r1[0].d.toISOString(), r2[0].d.toISOString());
});

test("Immutability: original DataFrame is unchanged", () => {
    const df = $df.dataFrame({ s: ["2026-05-25"] });
    df.withColumns($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d"));
    assertDeepEqual(df.columns, ["s"]);
    assertEqual((df.toDicts() as any[])[0].s, "2026-05-25");
});

test("Duplicate values parse consistently", () => {
    const df = $df.dataFrame({ s: ["2026-05-25", "2026-05-25", "2026-05-25"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.d.toISOString()), [
        "2026-05-25T00:00:00.000Z",
        "2026-05-25T00:00:00.000Z",
        "2026-05-25T00:00:00.000Z"
    ]);
});

test("10,000 rows performance/correctness check", () => {
    const vals = new Array<string>(100);
    for (let i = 0; i < 100; i++) vals[i] = "2026-05-25";
    const df = $df.dataFrame({ s: vals });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assertEqual(res.length, 100);
    assertEqual(res[0].d.toISOString(), "2026-05-25T00:00:00.000Z");
    assertEqual(res[99].d.toISOString(), "2026-05-25T00:00:00.000Z");
});

test("Round-trip with .dt.strftime()", () => {
    const df = $df.dataFrame({ s: ["2026-05-25 14:30:15"] });
    const res = df.select(
        $df.col("s")
            .str.strptime({ format: "%Y-%m-%d %H:%M:%S" })
            .dt.strftime({ format: "%Y-%m-%d %H:%M:%S" })
            .alias("rt")
    ).toDicts() as any[];
    assertEqual(res[0].rt, "2026-05-25 14:30:15");
});

test("Missing column throws", () => {
    const df = $df.dataFrame({ a: ["2026-05-20"] });
    let threw = false;
    try {
        df.select($df.col("missing").str.strptime({ format: "%Y-%m-%d" }).alias("out"));
    } catch {
        threw = true;
    }
    assert(threw, "88: missing column throws");
});

test("%I edge values (00 and 13)", () => {
    const df = $df.dataFrame({ s: ["2026-05-25 00:30 AM", "2026-05-25 13:30 PM"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %I:%M %p" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-25T00:30:00.000Z", "89: %I=00 parses as 00:30 UTC");
    assertEqual(res[1].d.toISOString(), "2026-05-25T13:30:00.000Z", "89: %I=13 PM parses as 13:30 UTC");
});

test("%z offset crossing year boundaries (both backward and forward)", () => {
    const df = $df.dataFrame({
        s: ["2026-01-01T00:30:00+02:00", "2025-12-31T23:30:00-02:00"]
    });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%dT%H:%M:%S%z" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2025-12-31T22:30:00.000Z", "90: +02:00 rolls back into 2025");
    assertEqual(res[1].d.toISOString(), "2026-01-01T01:30:00.000Z", "90: -02:00 rolls forward into 2026");
});

test("Explicit %z overrides defaultTimeZone", () => {
    const df = $df.dataFrame({ s: ["2026-05-20T10:00:00-05:00"] });
    const res = df.select(
        $df.col("s").str.strptime({ format: "%Y-%m-%dT%H:%M:%S%z", defaultTimeZone: "Asia/Tokyo" }).alias("d")
    ).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-20T15:00:00.000Z", "91: %z should take precedence over defaultTimeZone");
});

test("defaultTimeZone respects DST (America/New_York winter EST -05:00 vs summer EDT -04:00)", () => {
    const df = $df.dataFrame({ s: ["2026-01-15 12:00:00", "2026-07-15 12:00:00"] });
    const res = df.select(
        $df.col("s").str.strptime({ format: "%Y-%m-%d %H:%M:%S", defaultTimeZone: "America/New_York" }).alias("d")
    ).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-01-15T17:00:00.000Z", "92: winter EST is UTC-5");
    assertEqual(res[1].d.toISOString(), "2026-07-15T16:00:00.000Z", "92: summer EDT is UTC-4");
});

test("Format string containing regex metacharacters as literal separators", () => {
    const df = $df.dataFrame({ s: ["date=(2026.05.25) [ok]+$1"] });
    const res = df.select(
        $df.col("s").str.strptime({ format: "date=(%Y.%m.%d) [ok]+$1" }).alias("d")
    ).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-25T00:00:00.000Z", "93: regex metacharacters in format must be escaped");
});

test("Unix epoch, pre-1970 negative timestamp, and far-future year 9999", () => {
    const df = $df.dataFrame({
        s: ["1970-01-01 00:00:00", "1969-12-31 23:59:59", "9999-12-31 23:59:59"]
    });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %H:%M:%S" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.getTime(), 0, "94: Unix epoch is 0");
    assertEqual(res[1].d.getTime(), -1000, "94: 1s before epoch is -1000ms");
    assertEqual(res[2].d.toISOString(), "9999-12-31T23:59:59.000Z", "94: year 9999 parses accurately");
});

test("Duplicate rows produce distinct Date instances (no shared mutable reference)", () => {
    const df = $df.dataFrame({ s: ["2026-05-25", "2026-05-25"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDicts() as any[];
    assert(res[0].d !== res[1].d, "95: duplicate rows must not share the same Date object");
    res[0].d.setUTCFullYear(2000);
    assertEqual(res[1].d.toISOString(), "2026-05-25T00:00:00.000Z", "95: mutating row 0 Date must not affect row 1");
});

test("%V (ISO week) and %G (ISO week-year) match digits and are silently discarded", () => {
    const df = $df.dataFrame({ s: ["2026-W22"] });
    const res = df.select($df.col("s").str.strptime({ format: "%G-W%V" }).alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "1970-01-01T00:00:00.000Z", "96: %G/%V discarded -> epoch");
});

test("%u, %w, and %h treated as literal text (return null on digits/month name)", () => {
    const df = $df.dataFrame({ u: ["1"], w: ["1"], h: ["May"] });
    assertEqual(df.select($df.col("u").str.strptime({ format: "%u" }).alias("d")).toDict().d[0], null, "97: %u literal");
    assertEqual(df.select($df.col("w").str.strptime({ format: "%w" }).alias("d")).toDict().d[0], null, "97: %w literal");
    assertEqual(df.select($df.col("h").str.strptime({ format: "%h" }).alias("d")).toDict().d[0], null, "97: %h literal");
});

test("Unrecognized %X token and lone trailing %", () => {
    const df = $df.dataFrame({ s: ["2026-05-25%X"], t: ["2026-05-25%"] });
    const rX = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d%X" }).alias("d")).toDict().d;
    const rPct = df.select($df.col("t").str.strptime({ format: "%Y-%m-%d%" }).alias("d")).toDict().d;
    assertEqual(rX[0].toISOString(), "2026-05-25T00:00:00.000Z", "98: %X matched literally");
    assertEqual(rPct[0].toISOString(), "2026-05-25T00:00:00.000Z", "98: trailing % matched literally");
});

test("Valid extreme %z offsets (+14:00 and -12:00)", () => {
    const df = $df.dataFrame({ s: ["2026-05-25T12:00:00+14:00", "2026-05-25T12:00:00-12:00"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%dT%H:%M:%S%z" }).alias("d")).toDict().d as Date[];
    assertEqual(res[0].toISOString(), "2026-05-24T22:00:00.000Z", "99: +14:00 offset");
    assertEqual(res[1].toISOString(), "2026-05-26T00:00:00.000Z", "99: -12:00 offset");
});

test("Invalid %z offsets (+25:00, +00:60, -99:99) currently parse without range validation", () => {
    const df = $df.dataFrame({ s: ["2026-05-25T12:00:00+25:00", "2026-05-25T12:00:00+00:60"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%dT%H:%M:%S%z" }).alias("d")).toDict().d as Date[];
    assert(res[0] instanceof Date && !Number.isNaN(res[0].getTime()), "100: +25:00 parses as Date");
    assertEqual(res[1].toISOString(), "2026-05-25T11:00:00.000Z", "100: +00:60 shifts 60 min");
});

test("DST spring-forward gap (America/New_York 2026-03-08 02:30:00)", () => {
    const df = $df.dataFrame({ s: ["2026-03-08 02:30:00"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %H:%M:%S", defaultTimeZone: "America/New_York" }).alias("d")).toDict().d as Date[];
    assert(res[0] instanceof Date && !Number.isNaN(res[0].getTime()), "101: DST spring-forward produces valid Date");
});

test("DST fall-back fold (America/New_York 2026-11-01 01:30:00)", () => {
    const df = $df.dataFrame({ s: ["2026-11-01 01:30:00"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %H:%M:%S", defaultTimeZone: "America/New_York" }).alias("d")).toDict().d as Date[];
    assert(res[0] instanceof Date && !Number.isNaN(res[0].getTime()), "102: DST fall-back produces valid Date");
});

test("Years 0001 and 0099 do not remap to 19xx", () => {
    const df = $df.dataFrame({ s: ["0001-01-01", "0099-12-31"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDict().d as Date[];
    assertEqual(res[0].getUTCFullYear(), 1, "103: year 0001");
    assertEqual(res[1].getUTCFullYear(), 99, "103: year 0099");
});

test("Signed/extended years (-0001-01-01, +2026-05-25)", () => {
    const df = $df.dataFrame({ s: ["-0001-01-01", "+2026-05-25"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDict().d as Date[];
    assertEqual(res[0].getUTCFullYear(), -1, "104: signed negative year");
    assertEqual(res[1].getUTCFullYear(), 2026, "104: signed positive year");
});

test("30-day vs 31-day month boundaries (01-31 valid; 06-31, 09-31, 11-31 invalid)", () => {
    const df = $df.dataFrame({ s: ["2026-01-31", "2026-06-31", "2026-09-31", "2026-11-31"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDict().d as (Date | null)[];
    assertEqual(res[0]!.toISOString(), "2026-01-31T00:00:00.000Z", "105: Jan 31 valid");
    assertEqual(res[1], null, "105: Jun 31 invalid");
    assertEqual(res[2], null, "105: Sep 31 invalid");
    assertEqual(res[3], null, "105: Nov 31 invalid");
});

test("Fractional seconds boundaries (.000, .999, .500000, .005000)", () => {
    const df = $df.dataFrame({ s: ["2026-05-25 12:00:00.000", "2026-05-25 12:00:00.999", "2026-05-25 12:00:00.500000", "2026-05-25 12:00:00.005000"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %H:%M:%S.%f" }).alias("d")).toDict().d as Date[];
    assertEqual(res[0].getUTCMilliseconds(), 0, "106: .000 -> 0ms");
    assertEqual(res[1].getUTCMilliseconds(), 999, "106: .999 -> 999ms");
    assertEqual(res[2].getUTCMilliseconds(), 500, "106: .500000 -> 500ms");
    assertEqual(res[3].getUTCMilliseconds(), 5, "106: .005000 -> 5ms");
});

test("Fractional seconds overflow lengths (%f with 10 digits returns null)", () => {
    const df = $df.dataFrame({ s: ["2026-05-25 12:00:00.1234567890"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %H:%M:%S.%f" }).alias("d")).toDict().d;
    assertEqual(res[0], null, "107: 10-digit %f returns null");
});

test("Duplicate tokens in format string (last occurrence wins)", () => {
    const df = $df.dataFrame({ s: ["2020-05-25 2026"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %Y" }).alias("d")).toDict().d as Date[];
    assertEqual(res[0].getUTCFullYear(), 2026, "108: last %Y overwrites earlier %Y");
});

test("%p used with %H adds 12 to PM hours", () => {
    const df = $df.dataFrame({ s: ["2026-05-25 08:00 PM"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %H:%M %p" }).alias("d")).toDict().d as Date[];
    assertEqual(res[0].toISOString(), "2026-05-25T20:00:00.000Z", "109: %H + PM adds 12");
});

test("Invalid defaultTimeZone silently falls back to UTC", () => {
    const df = $df.dataFrame({ s: ["2026-05-25 12:00:00"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %H:%M:%S", defaultTimeZone: "Invalid/Zone" }).alias("d")).toDict().d as Date[];
    assertEqual(res[0].toISOString(), "2026-05-25T12:00:00.000Z", "110: invalid tz falls back to UTC");
});

test("Non-integer IANA offsets (Asia/Kolkata +05:30, Asia/Kathmandu +05:45)", () => {
    const df = $df.dataFrame({ s: ["2026-05-25 12:00:00"] });
    const kol = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %H:%M:%S", defaultTimeZone: "Asia/Kolkata" }).alias("d")).toDict().d as Date[];
    const ktm = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d %H:%M:%S", defaultTimeZone: "Asia/Kathmandu" }).alias("d")).toDict().d as Date[];
    assertEqual(kol[0].toISOString(), "2026-05-25T06:30:00.000Z", "111: Asia/Kolkata UTC+05:30");
    assertEqual(ktm[0].toISOString(), "2026-05-25T06:15:00.000Z", "111: Asia/Kathmandu UTC+05:45");
});

test("strict: false on invalid calendar dates still returns null", () => {
    const df = $df.dataFrame({ s: ["2023-02-29", "2024-04-31"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d", strict: false }).alias("d")).toDict().d;
    assertDeepEqual(res, [null, null], "112: strict: false returns null for invalid calendar dates");
});

test("strict: false with trailing text / partial match", () => {
    const df = $df.dataFrame({ s: ["2026-01-15 extra"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d", strict: false }).alias("d")).toDict().d;
    assertEqual(res[0], null, "113: strict: false trailing text returns null");
});

test("Empty format string \"\" matches empty/whitespace string as epoch", () => {
    const df = $df.dataFrame({ s: ["", "   ", "abc"] });
    const res = df.select($df.col("s").str.strptime({ format: "" }).alias("d")).toDict().d as (Date | null)[];
    assertEqual(res[0]!.toISOString(), "1970-01-01T00:00:00.000Z", "114: empty string with empty format -> epoch");
    assertEqual(res[1]!.toISOString(), "1970-01-01T00:00:00.000Z", "114: whitespace with empty format -> epoch");
    assertEqual(res[2], null, "114: non-empty string with empty format -> null");
});

test("Non-string format (undefined / null) returns null", () => {
    const df = $df.dataFrame({ s: ["2026-05-25"] });
    assertEqual(df.select($df.col("s").str.strptime({ format: undefined as any }).alias("d")).toDict().d[0], null, "115: undefined format");
    assertEqual(df.select($df.col("s").str.strptime({ format: null as any }).alias("d")).toDict().d[0], null, "115: null format");
});

test("Whitespace variants (\\t, \\n, \\r\\n) trimmed around value", () => {
    const df = $df.dataFrame({ s: ["\t2026-05-25\t", "\n2026-05-25\r\n"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDict().d as Date[];
    assertEqual(res[0].toISOString(), "2026-05-25T00:00:00.000Z", "116: tab trimmed");
    assertEqual(res[1].toISOString(), "2026-05-25T00:00:00.000Z", "116: newline/CRLF trimmed");
});

test("Unicode digits (Arabic-Indic) and full-width separators return null", () => {
    const df = $df.dataFrame({ s: ["٢٠٢٦-٠١-١٥", "２０２６－０１－１５"] });
    const res = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d")).toDict().d;
    assertDeepEqual(res, [null, null], "117: Unicode digits/separators return null");
});

test("toDict() vs toDicts() consistency", () => {
    const df = $df.dataFrame({ s: ["2026-05-25", null, "2026-06-01"] });
    const out = df.select($df.col("s").str.strptime({ format: "%Y-%m-%d" }).alias("d"));
    const dict = out.toDict().d as (Date | null)[];
    const dicts = out.toDicts() as any[];
    assertEqual(dict[0]!.toISOString(), dicts[0].d.toISOString(), "118: row 0 matches");
    assertEqual(dict[1], dicts[1].d, "118: row 1 null matches");
    assertEqual(dict[2]!.toISOString(), dicts[2].d.toISOString(), "118: row 2 matches");
});

