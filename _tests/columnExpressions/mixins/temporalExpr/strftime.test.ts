import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/strftime.test.ts...");

/** 1. Basic date specifiers (%Y, %y, %m, %d, %e) */
test("1. Basic date specifiers (%Y, %y, %m, %d, %e)", () => {
    const df = $df.dataFrame([
        { ts: new Date("2026-01-05T12:00:00.000Z") },
        { ts: new Date("2026-11-25T12:00:00.000Z") }
    ]);

    const res = df.select([
        $df.col("ts").dt.strftime({ format: "%Y", timeZone: "UTC" }).alias("Y"),
        $df.col("ts").dt.strftime({ format: "%y", timeZone: "UTC" }).alias("y"),
        $df.col("ts").dt.strftime({ format: "%m", timeZone: "UTC" }).alias("m"),
        $df.col("ts").dt.strftime({ format: "%d", timeZone: "UTC" }).alias("d"),
        $df.col("ts").dt.strftime({ format: "%e", timeZone: "UTC" }).alias("e")
    ]).toDicts() as any[];

    if (res[0].Y !== "2026") throw new Error(`%Y failed: ${res[0].Y}`);
    if (res[0].y !== "26") throw new Error(`%y failed: ${res[0].y}`);
    if (res[0].m !== "01") throw new Error(`%m failed: ${res[0].m}`);
    if (res[0].d !== "05") throw new Error(`%d failed: ${res[0].d}`);
    if (res[0].e !== " 5") throw new Error(`%e single-digit failed: '${res[0].e}'`);
    if (res[1].m !== "11") throw new Error(`%m two-digit failed: ${res[1].m}`);
    if (res[1].d !== "25") throw new Error(`%d two-digit failed: ${res[1].d}`);
    if (res[1].e !== "25") throw new Error(`%e two-digit failed: '${res[1].e}'`);
});

/** 2. Day of year (%j) and week numbers (%U, %W, %V) */
test("2. Day of year (%j) and week numbers (%U, %W, %V)", () => {
    const df = $df.dataFrame([
        { ts: new Date("2026-01-05T12:00:00.000Z") } // Monday, Jan 5, 2026 (ISO week 2)
    ]);

    const res = df.select([
        $df.col("ts").dt.strftime({ format: "%j", timeZone: "UTC" }).alias("j"),
        $df.col("ts").dt.strftime({ format: "%U", timeZone: "UTC" }).alias("U"),
        $df.col("ts").dt.strftime({ format: "%W", timeZone: "UTC" }).alias("W"),
        $df.col("ts").dt.strftime({ format: "%V", timeZone: "UTC" }).alias("V")
    ]).toDicts() as any[];

    if (res[0].j !== "005") throw new Error(`%j failed: ${res[0].j}`);
    if (res[0].U !== "%U") throw new Error(`%U passthrough failed: ${res[0].U}`);
    if (res[0].W !== "%W") throw new Error(`%W passthrough failed: ${res[0].W}`);
    if (res[0].V !== "02") throw new Error(`%V failed: ${res[0].V}`);
});

/** 3. ISO week-year boundary (2020-12-31 and 2021-01-01 for %G, %g, %V) */
test("3. ISO week-year boundary (2020-12-31 and 2021-01-01 for %G, %g, %V)", () => {
    const df = $df.dataFrame([
        { ts: new Date("2020-12-31T12:00:00.000Z") }, // Thursday, ISO week 53 of 2020
        { ts: new Date("2021-01-01T12:00:00.000Z") }  // Friday, ISO week 53 of 2020
    ]);

    const res = df.select([
        $df.col("ts").dt.strftime({ format: "%G", timeZone: "UTC" }).alias("G"),
        $df.col("ts").dt.strftime({ format: "%g", timeZone: "UTC" }).alias("g"),
        $df.col("ts").dt.strftime({ format: "%V", timeZone: "UTC" }).alias("V")
    ]).toDicts() as any[];

    if (res[0].G !== "2020") throw new Error(`2020-12-31 %G failed: ${res[0].G}`);
    if (res[0].g !== "%g") throw new Error(`2020-12-31 %g passthrough failed: ${res[0].g}`);
    if (res[0].V !== "53") throw new Error(`2020-12-31 %V failed: ${res[0].V}`);

    if (res[1].G !== "2020") throw new Error(`2021-01-01 %G failed: ${res[1].G}`);
    if (res[1].g !== "%g") throw new Error(`2021-01-01 %g passthrough failed: ${res[1].g}`);
    if (res[1].V !== "53") throw new Error(`2021-01-01 %V failed: ${res[1].V}`);
});

/** 4. 24-hour vs 12-hour clock (%H, %I, %p) including midnight and noon */
test("4. 24-hour vs 12-hour clock (%H, %I, %p) including midnight and noon", () => {
    const df = $df.dataFrame([
        { ts: new Date("2026-05-25T00:00:00.000Z") }, // midnight -> 12 AM
        { ts: new Date("2026-05-25T12:00:00.000Z") }, // noon -> 12 PM
        { ts: new Date("2026-05-25T15:30:00.000Z") }  // afternoon -> 03 PM
    ]);

    const res = df.select([
        $df.col("ts").dt.strftime({ format: "%H", timeZone: "UTC" }).alias("H"),
        $df.col("ts").dt.strftime({ format: "%I", timeZone: "UTC" }).alias("I"),
        $df.col("ts").dt.strftime({ format: "%p", timeZone: "UTC" }).alias("p")
    ]).toDicts() as any[];

    if (res[0].H !== "00" || res[0].I !== "12" || res[0].p !== "AM") {
        throw new Error(`Midnight 00:00:00 failed: ${JSON.stringify(res[0])}`);
    }
    if (res[1].H !== "12" || res[1].I !== "12" || res[1].p !== "PM") {
        throw new Error(`Noon 12:00:00 failed: ${JSON.stringify(res[1])}`);
    }
    if (res[2].H !== "15" || res[2].I !== "03" || res[2].p !== "PM") {
        throw new Error(`Afternoon 15:30:00 failed: ${JSON.stringify(res[2])}`);
    }
});

/** 5. Minutes, seconds, and subseconds (%M, %S, %ms, %f) */
test("5. Minutes, seconds, and subseconds (%M, %S, %ms, %f)", () => {
    const df = $df.dataFrame([
        { ts: new Date("2026-05-25T00:05:09.042Z") },
        { ts: new Date("2026-05-25T15:30:45.789Z") }
    ]);

    const res = df.select([
        $df.col("ts").dt.strftime({ format: "%M", timeZone: "UTC" }).alias("M"),
        $df.col("ts").dt.strftime({ format: "%S", timeZone: "UTC" }).alias("S"),
        $df.col("ts").dt.strftime({ format: "%ms", timeZone: "UTC" }).alias("ms"),
        $df.col("ts").dt.strftime({ format: "%f", timeZone: "UTC" }).alias("f")
    ]).toDicts() as any[];

    if (res[0].M !== "05") throw new Error(`%M failed: ${res[0].M}`);
    if (res[0].S !== "09") throw new Error(`%S failed: ${res[0].S}`);
    if (res[0].ms !== "042") throw new Error(`%ms failed: ${res[0].ms}`);
    if (res[0].f !== "042000") throw new Error(`%f failed: ${res[0].f}`);

    if (res[1].M !== "30") throw new Error(`%M row 1 failed: ${res[1].M}`);
    if (res[1].S !== "45") throw new Error(`%S row 1 failed: ${res[1].S}`);
    if (res[1].ms !== "789") throw new Error(`%ms row 1 failed: ${res[1].ms}`);
    if (res[1].f !== "789000") throw new Error(`%f row 1 failed: ${res[1].f}`);
});

/** 6. Weekday names and numbers (%a, %A, %u, %w) */
test("6. Weekday names and numbers (%a, %A, %u, %w)", () => {
    const df = $df.dataFrame([
        { ts: new Date("2026-05-24T12:00:00.000Z") }, // Sunday
        { ts: new Date("2026-05-25T12:00:00.000Z") }  // Monday
    ]);

    const res = df.select([
        $df.col("ts").dt.strftime({ format: "%a", timeZone: "UTC", locale: "en-US" }).alias("a"),
        $df.col("ts").dt.strftime({ format: "%A", timeZone: "UTC", locale: "en-US" }).alias("A"),
        $df.col("ts").dt.strftime({ format: "%u", timeZone: "UTC" }).alias("u"),
        $df.col("ts").dt.strftime({ format: "%w", timeZone: "UTC" }).alias("w")
    ]).toDicts() as any[];

    if (res[0].a !== "Sun") throw new Error(`%a Sun failed: ${res[0].a}`);
    if (res[0].A !== "Sunday") throw new Error(`%A Sunday failed: ${res[0].A}`);
    if (res[0].u !== "7") throw new Error(`%u Sun failed: ${res[0].u}`);
    if (res[0].w !== "0") throw new Error(`%w Sun failed: ${res[0].w}`);

    if (res[1].a !== "Mon") throw new Error(`%a Mon failed: ${res[1].a}`);
    if (res[1].A !== "Monday") throw new Error(`%A Monday failed: ${res[1].A}`);
    if (res[1].u !== "1") throw new Error(`%u Mon failed: ${res[1].u}`);
    if (res[1].w !== "1") throw new Error(`%w Mon failed: ${res[1].w}`);
});

/** 7. Month names (%b, %B) */
test("7. Month names (%b, %B)", () => {
    const df = $df.dataFrame([
        { ts: new Date("2026-01-15T12:00:00.000Z") },
        { ts: new Date("2026-05-25T12:00:00.000Z") }
    ]);

    const res = df.select([
        $df.col("ts").dt.strftime({ format: "%b", timeZone: "UTC", locale: "en-US" }).alias("b"),
        $df.col("ts").dt.strftime({ format: "%B", timeZone: "UTC", locale: "en-US" }).alias("B")
    ]).toDicts() as any[];

    if (res[0].b !== "Jan") throw new Error(`%b Jan failed: ${res[0].b}`);
    if (res[0].B !== "January") throw new Error(`%B January failed: ${res[0].B}`);
    if (res[1].b !== "May") throw new Error(`%b May failed: ${res[1].b}`);
    if (res[1].B !== "May") throw new Error(`%B May failed: ${res[1].B}`);
});

/** 8. Composite formats (%F, %T, %R, %D, %c, %x, %X) */
test("8. Composite formats (%F, %T, %R, %D, %c, %x, %X)", () => {
    const df = $df.dataFrame([
        { ts: new Date("2026-05-25T14:09:05.000Z") }
    ]);

    const res = df.select([
        $df.col("ts").dt.strftime({ format: "%F", timeZone: "UTC" }).alias("F"),
        $df.col("ts").dt.strftime({ format: "%T", timeZone: "UTC" }).alias("T"),
        $df.col("ts").dt.strftime({ format: "%R", timeZone: "UTC" }).alias("R"),
        $df.col("ts").dt.strftime({ format: "%D", timeZone: "UTC" }).alias("D"),
        $df.col("ts").dt.strftime({ format: "%c", timeZone: "UTC", locale: "en-US" }).alias("c"),
        $df.col("ts").dt.strftime({ format: "%x", timeZone: "UTC", locale: "en-US" }).alias("x"),
        $df.col("ts").dt.strftime({ format: "%X", timeZone: "UTC", locale: "en-US" }).alias("X")
    ]).toDicts() as any[];

    if (res[0].F !== "2026-05-25") throw new Error(`%F failed: ${res[0].F}`);
    if (res[0].T !== "14:09:05") throw new Error(`%T failed: ${res[0].T}`);
    if (res[0].R !== "14:09") throw new Error(`%R failed: ${res[0].R}`);
    if (res[0].D !== "05/25/26") throw new Error(`%D failed: ${res[0].D}`);
    if (res[0].c !== "%c") throw new Error(`%c passthrough failed: ${res[0].c}`);
    if (res[0].x !== "%x") throw new Error(`%x passthrough failed: ${res[0].x}`);
    if (res[0].X !== "%X") throw new Error(`%X passthrough failed: ${res[0].X}`);
});

/** 9. Escaped percent (%%) and literal text */
test("9. Escaped percent (%%) and literal text", () => {
    const df = $df.dataFrame([
        { ts: new Date("2026-05-25T14:09:05.000Z") }
    ]);

    const res = df.select(
        $df.col("ts").dt.strftime({ format: "Date: %F (100%% valid)", timeZone: "UTC" }).alias("out")
    ).toDicts() as any[];

    if (res[0].out !== "Date: 2026-05-25 (100% valid)") {
        throw new Error(`Escaped %% and literal text failed: ${res[0].out}`);
    }
});

/** 10. Timezone conversion (UTC, America/New_York, Asia/Tokyo) */
test("10. Timezone conversion (UTC, America/New_York, Asia/Tokyo)", () => {
    const df = $df.dataFrame([
        { ts: new Date("2026-01-15T12:00:00.000Z") }
    ]);

    const res = df.select([
        $df.col("ts").dt.strftime({ format: "%Y-%m-%d %H:%M", timeZone: "UTC" }).alias("utc"),
        $df.col("ts").dt.strftime({ format: "%Y-%m-%d %H:%M", timeZone: "America/New_York" }).alias("ny"),
        $df.col("ts").dt.strftime({ format: "%Y-%m-%d %H:%M", timeZone: "Asia/Tokyo" }).alias("tokyo")
    ]).toDicts() as any[];

    if (res[0].utc !== "2026-01-15 12:00") throw new Error(`UTC failed: ${res[0].utc}`);
    if (res[0].ny !== "2026-01-15 07:00") throw new Error(`America/New_York failed: ${res[0].ny}`);
    if (res[0].tokyo !== "2026-01-15 21:00") throw new Error(`Asia/Tokyo failed: ${res[0].tokyo}`);
});

/** 11. DST spring-forward transition in America/New_York */
test("11. DST spring-forward transition in America/New_York", () => {
    // 2026-03-08 02:00 EST -> 03:00 EDT (07:00Z is 03:00 EDT; 06:59Z is 01:59 EST)
    const df = $df.dataFrame([
        { ts: new Date("2026-03-08T06:59:00.000Z") },
        { ts: new Date("2026-03-08T07:00:00.000Z") }
    ]);

    const res = df.select(
        $df.col("ts").dt.strftime({ format: "%Y-%m-%d %H:%M", timeZone: "America/New_York" }).alias("ny")
    ).toDicts() as any[];

    if (res[0].ny !== "2026-03-08 01:59") throw new Error(`DST spring-forward before failed: ${res[0].ny}`);
    if (res[1].ny !== "2026-03-08 03:00") throw new Error(`DST spring-forward after failed: ${res[1].ny}`);
});

/** 12. DST fall-back transition in America/New_York */
test("12. DST fall-back transition in America/New_York", () => {
    // 2026-11-01 02:00 EDT -> 01:00 EST (05:59Z is 01:59 EDT; 06:00Z is 01:00 EST)
    const df = $df.dataFrame([
        { ts: new Date("2026-11-01T05:59:00.000Z") },
        { ts: new Date("2026-11-01T06:00:00.000Z") }
    ]);

    const res = df.select(
        $df.col("ts").dt.strftime({ format: "%Y-%m-%d %H:%M", timeZone: "America/New_York" }).alias("ny")
    ).toDicts() as any[];

    if (res[0].ny !== "2026-11-01 01:59") throw new Error(`DST fall-back before failed: ${res[0].ny}`);
    if (res[1].ny !== "2026-11-01 01:00") throw new Error(`DST fall-back after failed: ${res[1].ny}`);
});

/** 13. Invalid or unsupported timezone fallback to UTC */
test("13. Invalid or unsupported timezone fallback to UTC", () => {
    const df = $df.dataFrame([
        { ts: new Date("2026-05-25T14:30:00.000Z") }
    ]);

    const res = df.select(
        $df.col("ts").dt.strftime({ format: "%Y-%m-%d %H:%M", timeZone: "Invalid/Not_A_Zone" }).alias("out")
    ).toDicts() as any[];

    if (res[0].out !== "2026-05-25 14:30") {
        throw new Error(`Invalid timezone fallback to UTC failed: ${res[0].out}`);
    }
});

/** 14. Locale formatting (en-US, fr-FR, de-DE, ja-JP) */
test("14. Locale formatting (en-US, fr-FR, de-DE, ja-JP)", () => {
    const df = $df.dataFrame([
        { ts: new Date("2026-05-25T12:00:00.000Z") }
    ]);

    const res = df.select([
        $df.col("ts").dt.strftime({ format: "%B", timeZone: "UTC", locale: "en-US" }).alias("en"),
        $df.col("ts").dt.strftime({ format: "%B", timeZone: "UTC", locale: "fr-FR" }).alias("fr"),
        $df.col("ts").dt.strftime({ format: "%B", timeZone: "UTC", locale: "de-DE" }).alias("de"),
        $df.col("ts").dt.strftime({ format: "%B", timeZone: "UTC", locale: "ja-JP" }).alias("ja")
    ]).toDicts() as any[];

    if (res[0].en !== "May") throw new Error(`en-US %B failed: ${res[0].en}`);
    if (res[0].fr.toLowerCase() !== "mai") throw new Error(`fr-FR %B failed: ${res[0].fr}`);
    if (res[0].de.toLowerCase() !== "mai") throw new Error(`de-DE %B failed: ${res[0].de}`);
    if (!res[0].ja.includes("5")) throw new Error(`ja-JP %B failed: ${res[0].ja}`);
});

/** 15. Null values propagation */
test("15. Null values propagation", () => {
    const df = $df.dataFrame([
        { ts: "2026-05-25T10:37:16.123Z" },
        { ts: null }
    ], { ts: $df.Datetime });

    const res = df.select(
        $df.col("ts").dt.strftime({ format: "%Y-%m-%d", timeZone: "UTC" }).alias("out")
    ).toDicts() as any[];

    if (res[0].out !== "2026-05-25") throw new Error(`Valid row failed: ${res[0].out}`);
    if (res[1].out !== null) throw new Error(`Null row should return null, got ${res[1].out}`);
});

/** 16. Invalid Date returns null */
test("16. Invalid Date returns null", () => {
    const df = $df.dataFrame({
        ts: [new Date("invalid")]
    });

    const res = df.select(
        $df.col("ts").dt.strftime({ format: "%Y-%m-%d", timeZone: "UTC" }).alias("out")
    ).toDicts() as any[];

    if (res[0].out !== null) throw new Error(`Invalid Date should return null, got ${res[0].out}`);
});

/** 17. Non-Date values return null */
test("17. Non-Date values return null", () => {
    const df = $df.dataFrame({
        ts: ["not-a-date", "", false, true, {}] as any[]
    });

    const res = df.select(
        $df.col("ts").dt.strftime({ format: "%Y-%m-%d", timeZone: "UTC" }).alias("out")
    ).toDicts() as any[];

    for (let i = 0; i < res.length; i++) {
        if (res[i].out !== null) {
            throw new Error(`Non-Date value at row ${i} should return null, got ${res[i].out}`);
        }
    }
});

/** 18. Unix epoch 0 (1970-01-01T00:00:00.000Z) */
test("18. Unix epoch 0 (1970-01-01T00:00:00.000Z)", () => {
    const df = $df.dataFrame({
        ts: [new Date(0)]
    });

    const res = df.select(
        $df.col("ts").dt.strftime({ format: "%Y-%m-%d %H:%M:%S.%ms", timeZone: "UTC" }).alias("out")
    ).toDicts() as any[];

    if (res[0].out !== "1970-01-01 00:00:00.000") {
        throw new Error(`Unix epoch 0 failed: ${res[0].out}`);
    }
});

/** 19. Pre-1970 negative timestamp dates */
test("19. Pre-1970 negative timestamp dates", () => {
    const df = $df.dataFrame({
        ts: [new Date("1965-07-04T08:30:00.000Z")]
    });

    const res = df.select(
        $df.col("ts").dt.strftime({ format: "%Y-%m-%d %H:%M:%S", timeZone: "UTC" }).alias("out")
    ).toDicts() as any[];

    if (res[0].out !== "1965-07-04 08:30:00") {
        throw new Error(`Pre-1970 date failed: ${res[0].out}`);
    }
});

/** 20. Leap year 2024-02-29 */
test("20. Leap year 2024-02-29", () => {
    const df = $df.dataFrame({
        ts: [new Date("2024-02-29T23:59:59.000Z")]
    });

    const res = df.select(
        $df.col("ts").dt.strftime({ format: "%Y-%m-%d %H:%M:%S (%j)", timeZone: "UTC" }).alias("out")
    ).toDicts() as any[];

    if (res[0].out !== "2024-02-29 23:59:59 (060)") {
        throw new Error(`Leap year 2024-02-29 failed: ${res[0].out}`);
    }
});

/** 21. Century boundary (1999-12-31T23:59:59.999Z to 2000-01-01T00:00:00.000Z) */
test("21. Century boundary (1999-12-31T23:59:59.999Z to 2000-01-01T00:00:00.000Z)", () => {
    const df = $df.dataFrame({
        ts: [
            new Date("1999-12-31T23:59:59.999Z"),
            new Date("2000-01-01T00:00:00.000Z")
        ]
    });

    const res = df.select(
        $df.col("ts").dt.strftime({ format: "%Y-%m-%d %H:%M:%S.%ms", timeZone: "UTC" }).alias("out")
    ).toDicts() as any[];

    if (res[0].out !== "1999-12-31 23:59:59.999") {
        throw new Error(`Century boundary 1999 failed: ${res[0].out}`);
    }
    if (res[1].out !== "2000-01-01 00:00:00.000") {
        throw new Error(`Century boundary 2000 failed: ${res[1].out}`);
    }
});

/** 22. Empty DataFrame */
test("22. Empty DataFrame", () => {
    const emptyDf = $df.dataFrame({ ts: [] as Date[] });
    const emptyRes = emptyDf.select($df.col("ts").dt.strftime({ format: "%Y-%m-%d" }).alias("out"));
    if (emptyRes.height !== 0) throw new Error("Empty DataFrame should have height 0");
});

/** 23. arr.eval() with valid dates */
test("23. arr.eval() with valid dates", () => {
    const listDf = $df.dataFrame({
        dates: [[new Date("2026-05-25T00:00:00Z"), new Date("2026-05-26T00:00:00Z")]]
    });

    const listRes = listDf.select(
        $df.col("dates").arr.eval($df.element().dt.strftime({ format: "%Y-%m-%d", timeZone: "UTC" })).alias("fmt")
    ).toDicts() as any[];

    if (listRes[0].fmt[0] !== "2026-05-25" || listRes[0].fmt[1] !== "2026-05-26") {
        throw new Error(`arr.eval() valid dates failed: ${JSON.stringify(listRes)}`);
    }
});

/** 24. arr.eval() with null elements, empty array [], and null array cell */
test("24. arr.eval() with null elements, empty array [], and null array cell", () => {
    const listDf = $df.dataFrame({
        dates: [
            [new Date("2026-05-25T00:00:00Z"), null],
            [],
            null
        ] as any[]
    });

    const listRes = listDf.select(
        $df.col("dates").arr.eval($df.element().dt.strftime({ format: "%Y-%m-%d", timeZone: "UTC" })).alias("fmt")
    ).toDicts() as any[];

    if (listRes[0].fmt[0] !== "2026-05-25" || listRes[0].fmt[1] !== null) {
        throw new Error(`arr.eval() null element failed: ${JSON.stringify(listRes[0])}`);
    }
    if (!Array.isArray(listRes[1].fmt) || listRes[1].fmt.length !== 0) {
        throw new Error(`arr.eval() empty array failed: ${JSON.stringify(listRes[1])}`);
    }
    if (listRes[2].fmt !== null) {
        throw new Error(`arr.eval() null array cell failed: ${JSON.stringify(listRes[2])}`);
    }
});

/** 25. Window .over("g") */
test("25. Window .over(\"g\")", () => {
    const grpDf = $df.dataFrame({
        g: ["a", "a", "b"],
        ts: [
            new Date("2026-01-01T00:00:00Z"),
            new Date("2026-01-02T00:00:00Z"),
            new Date("2026-01-03T00:00:00Z")
        ]
    });

    const grpRes = grpDf.select(
        $df.col("ts").dt.strftime({ format: "%Y-%m-%d", timeZone: "UTC" }).over("g").alias("fmt")
    ).toDicts() as any[];

    if (grpRes[0].fmt !== "2026-01-01" || grpRes[1].fmt !== "2026-01-02" || grpRes[2].fmt !== "2026-01-03") {
        throw new Error(`.over("g") strftime failed: ${JSON.stringify(grpRes)}`);
    }
});

/** 26. Missing column throws */
test("26. Missing column throws", () => {
    const df = $df.dataFrame({
        ts: [new Date("2026-01-01T00:00:00Z")]
    });

    let threw = false;
    try {
        df.select($df.col("nonexistent").dt.strftime({ format: "%Y-%m-%d" }));
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("Missing column should throw");
});

/** 27. Percent escaping (%%Y, %%%Y, %%%%) */
test("27. Percent escaping (%%Y, %%%Y, %%%%)", () => {
    const df = $df.dataFrame({
        ts: [new Date("2026-05-15T12:00:00.000Z")]
    });

    const res = df.select([
        $df.col("ts").dt.strftime({ format: "%%Y", timeZone: "UTC" }).alias("a"),
        $df.col("ts").dt.strftime({ format: "%%%Y", timeZone: "UTC" }).alias("b"),
        $df.col("ts").dt.strftime({ format: "%%%%", timeZone: "UTC" }).alias("c")
    ]).toDicts() as any[];

    if (res[0].a !== "%Y") throw new Error(`%%Y failed: ${res[0].a}`);
    if (res[0].b !== "%2026") throw new Error(`%%%Y failed: ${res[0].b}`);
    if (res[0].c !== "%%") throw new Error(`%%%% failed: ${res[0].c}`);
});

/** 28. Empty format string and trailing lone % */
test("28. Empty format string and trailing lone %", () => {
    const df = $df.dataFrame({
        ts: [new Date("2026-05-15T12:00:00.000Z"), null] as (Date | null)[]
    });

    const res = df.select([
        $df.col("ts").dt.strftime({ format: "", timeZone: "UTC" }).alias("empty"),
        $df.col("ts").dt.strftime({ format: "2026%", timeZone: "UTC" }).alias("trail"),
        $df.col("ts").dt.strftime({ format: "%", timeZone: "UTC" }).alias("lone")
    ]).toDicts() as any[];

    if (res[0].empty !== "") throw new Error(`Empty format on valid date failed: ${JSON.stringify(res[0].empty)}`);
    if (res[1].empty !== null) throw new Error(`Empty format on null failed: ${JSON.stringify(res[1].empty)}`);
    if (res[0].trail !== "2026%") throw new Error(`Trailing lone % failed: ${res[0].trail}`);
    if (res[0].lone !== "%") throw new Error(`Lone % failed: ${res[0].lone}`);
});

/** 29. Adjacent specifiers with no delimiters (%Y%m%d%H%M%S) */
test("29. Adjacent specifiers with no delimiters (%Y%m%d%H%M%S)", () => {
    const df = $df.dataFrame({
        ts: [new Date("2026-01-05T08:09:07.000Z")]
    });

    const res = df.select(
        $df.col("ts").dt.strftime({ format: "%Y%m%d%H%M%S", timeZone: "UTC" }).alias("out")
    ).toDicts() as any[];

    if (res[0].out !== "20260105080907") {
        throw new Error(`Adjacent specifiers failed: ${res[0].out}`);
    }
});

/** 30. Token prefix collision (%ms vs %m%S) */
test("30. Token prefix collision (%ms vs %m%S)", () => {
    const df = $df.dataFrame({
        ts: [new Date("2026-03-15T10:20:45.123Z")]
    });

    const res = df.select([
        $df.col("ts").dt.strftime({ format: "%ms", timeZone: "UTC" }).alias("ms"),
        $df.col("ts").dt.strftime({ format: "%m%S", timeZone: "UTC" }).alias("mS")
    ]).toDicts() as any[];

    if (res[0].ms !== "123") throw new Error(`%ms failed: ${res[0].ms}`);
    if (res[0].mS !== "0345") throw new Error(`%m%S failed: ${res[0].mS}`);
});

/** 31. Date/year rollover across timezones (2026-01-01T01:00:00Z in America/New_York) */
test("31. Date/year rollover across timezones (2026-01-01T01:00:00Z in America/New_York)", () => {
    const df = $df.dataFrame({
        ts: [new Date("2026-01-01T01:00:00.000Z")]
    });

    const res = df.select(
        $df.col("ts").dt.strftime({ format: "%Y-%m-%d %H:%M", timeZone: "America/New_York" }).alias("out")
    ).toDicts() as any[];

    if (res[0].out !== "2025-12-31 20:00") {
        throw new Error(`Timezone year rollover failed: ${res[0].out}`);
    }
});

/** 32. Non-whole-hour timezone offsets (Asia/Kolkata UTC+05:30, Asia/Kathmandu UTC+05:45) */
test("32. Non-whole-hour timezone offsets (Asia/Kolkata UTC+05:30, Asia/Kathmandu UTC+05:45)", () => {
    const df = $df.dataFrame({
        ts: [new Date("2026-06-15T10:00:00.000Z")]
    });

    const res = df.select([
        $df.col("ts").dt.strftime({ format: "%H:%M", timeZone: "Asia/Kolkata" }).alias("kolkata"),
        $df.col("ts").dt.strftime({ format: "%H:%M", timeZone: "Asia/Kathmandu" }).alias("kathmandu")
    ]).toDicts() as any[];

    if (res[0].kolkata !== "15:30") throw new Error(`Asia/Kolkata failed: ${res[0].kolkata}`);
    if (res[0].kathmandu !== "15:45") throw new Error(`Asia/Kathmandu failed: ${res[0].kathmandu}`);
});

/** 33. Invalid locale fallback */
test("33. Invalid locale fallback", () => {
    const df = $df.dataFrame({
        ts: [new Date("2026-01-05T12:00:00.000Z")]
    });

    const res = df.select([
        $df.col("ts").dt.strftime({ format: "%Y-%m-%d %B", timeZone: "UTC", locale: "invalid_locale_!!!" }).alias("bad"),
        $df.col("ts").dt.strftime({ format: "%Y-%m-%d %B", timeZone: "UTC", locale: "" }).alias("empty")
    ]).toDicts() as any[];

    if (!res[0].bad.startsWith("2026-01-05 ")) throw new Error(`Invalid locale fallback failed: ${res[0].bad}`);
    if (!res[0].empty.startsWith("2026-01-05 ")) throw new Error(`Empty locale fallback failed: ${res[0].empty}`);
});

/** 34. Timezone specifiers (%z, %Z) */
test("34. Timezone specifiers (%z, %Z)", () => {
    const df = $df.dataFrame({
        ts: [new Date("2026-01-15T12:00:00.000Z")]
    });

    const res = df.select([
        $df.col("ts").dt.strftime({ format: "%z", timeZone: "UTC" }).alias("zUtc"),
        $df.col("ts").dt.strftime({ format: "%Z", timeZone: "UTC" }).alias("ZUtc"),
        $df.col("ts").dt.strftime({ format: "%z", timeZone: "Asia/Kolkata" }).alias("zKol")
    ]).toDicts() as any[];

    if (res[0].zUtc !== "+0000") throw new Error(`%z UTC failed: ${res[0].zUtc}`);
    if (res[0].ZUtc !== "UTC") throw new Error(`%Z UTC failed: ${res[0].ZUtc}`);
    if (res[0].zKol !== "+0530") throw new Error(`%z Asia/Kolkata failed: ${res[0].zKol}`);
});

/** 35. ISO week-year forward rollover (2025-12-29 -> %G = "2026", %V = "01") */
test("35. ISO week-year forward rollover (2025-12-29 -> %G = \"2026\", %V = \"01\")", () => {
    const df = $df.dataFrame({
        ts: [new Date("2025-12-29T12:00:00.000Z")]
    });

    const res = df.select([
        $df.col("ts").dt.strftime({ format: "%G", timeZone: "UTC" }).alias("G"),
        $df.col("ts").dt.strftime({ format: "%V", timeZone: "UTC" }).alias("V")
    ]).toDicts() as any[];

    if (res[0].G !== "2026") throw new Error(`ISO week-year %G forward rollover failed: ${res[0].G}`);
    if (res[0].V !== "01") throw new Error(`ISO week %V forward rollover failed: ${res[0].V}`);
});

/** 36. Day 365 vs 366 (%j on 2024-12-31 vs 2026-12-31) */
test("36. Day 365 vs 366 (%j on 2024-12-31 vs 2026-12-31)", () => {
    const df = $df.dataFrame({
        ts: [
            new Date("2024-12-31T12:00:00.000Z"),
            new Date("2026-12-31T12:00:00.000Z")
        ]
    });

    const res = df.select(
        $df.col("ts").dt.strftime({ format: "%j", timeZone: "UTC" }).alias("j")
    ).toDicts() as any[];

    if (res[0].j !== "366") throw new Error(`Leap year day 366 failed: ${res[0].j}`);
    if (res[1].j !== "365") throw new Error(`Non-leap year day 365 failed: ${res[1].j}`);
});

/** 37. Sub-4-digit year (0050-01-01T00:00:00Z -> %Y = "0050", %y = "50") */
test("37. Sub-4-digit year (0050-01-01T00:00:00Z -> %Y = \"0050\", %y = \"50\")", () => {
    const df = $df.dataFrame({
        ts: [new Date("0050-01-01T00:00:00.000Z")]
    });

    const res = df.select([
        $df.col("ts").dt.strftime({ format: "%Y", timeZone: "UTC" }).alias("Y"),
        $df.col("ts").dt.strftime({ format: "%y", timeZone: "UTC" }).alias("y")
    ]).toDicts() as any[];

    if (res[0].Y !== "0050") throw new Error(`Sub-4-digit %Y failed: ${res[0].Y}`);
    if (res[0].y !== "50") throw new Error(`Sub-4-digit %y failed: ${res[0].y}`);
});

/** 38. Subsecond 0 and single-digit ms (.000Z and .007Z) */
test("38. Subsecond 0 and single-digit ms (.000Z and .007Z)", () => {
    const df = $df.dataFrame({
        ts: [
            new Date("2026-05-15T12:00:00.000Z"),
            new Date("2026-05-15T12:00:00.007Z")
        ]
    });

    const res = df.select([
        $df.col("ts").dt.strftime({ format: "%ms", timeZone: "UTC" }).alias("ms"),
        $df.col("ts").dt.strftime({ format: "%f", timeZone: "UTC" }).alias("f")
    ]).toDicts() as any[];

    if (res[0].ms !== "000") throw new Error(`Subsecond 0 %ms failed: ${res[0].ms}`);
    if (res[0].f !== "000000") throw new Error(`Subsecond 0 %f failed: ${res[0].f}`);
    if (res[1].ms !== "007") throw new Error(`Single-digit %ms failed: ${res[1].ms}`);
    if (res[1].f !== "007000") throw new Error(`Single-digit %f failed: ${res[1].f}`);
});

/** 39. All-null column */
test("39. All-null column", () => {
    const allNullDf = $df.dataFrame({
        ts: [null, null] as (Date | null)[]
    });

    const allNullRes = allNullDf.select(
        $df.col("ts").dt.strftime({ format: "%Y-%m-%d", timeZone: "UTC" }).alias("out")
    ).toDicts() as any[];

    if (allNullRes[0].out !== null || allNullRes[1].out !== null) {
        throw new Error(`All-null column failed: ${JSON.stringify(allNullRes)}`);
    }
});

/** 40. Undefined values */
test("40. Undefined values", () => {
    const undefDf = $df.dataFrame({
        ts: [new Date("2026-05-15T12:00:00.000Z"), undefined] as (Date | undefined)[]
    });

    const undefRes = undefDf.select(
        $df.col("ts").dt.strftime({ format: "%Y-%m-%d", timeZone: "UTC" }).alias("out")
    ).toDicts() as any[];

    if (undefRes[0].out !== "2026-05-15" || undefRes[1].out !== null) {
        throw new Error(`Undefined value failed: ${JSON.stringify(undefRes)}`);
    }
});
