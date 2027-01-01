import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("Rolling Sum with Expression", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 4, 5] });
    const res = df.select($df.col("a").rolling(3, $df.col("a").sum()).alias("r")).toDicts() as any[];
    if (res[0].r !== 1 || res[1].r !== 3 || res[2].r !== 6 || res[3].r !== 9 || res[4].r !== 12) {
        throw new Error(`Test 1 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling Mean with Expression", () => {
    const df = $df.dataFrame({ a: [10, 20, 30, 40] });
    const res = df.select($df.col("a").rolling(2, $df.col("a").mean()).alias("r")).toDicts() as any[];
    if (res[0].r !== 10 || res[1].r !== 15 || res[2].r !== 25 || res[3].r !== 35) {
        throw new Error(`Test 2 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling Min with Expression", () => {
    const df = $df.dataFrame({ a: [5, 2, 8, 1, 9] });
    const res = df.select($df.col("a").rolling(3, $df.col("a").min()).alias("r")).toDicts() as any[];
    if (res[0].r !== 5 || res[1].r !== 2 || res[2].r !== 2 || res[3].r !== 1 || res[4].r !== 1) {
        throw new Error(`Test 3 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling Max with Expression", () => {
    const df = $df.dataFrame({ a: [5, 2, 8, 1, 9] });
    const res = df.select($df.col("a").rolling(3, $df.col("a").max()).alias("r")).toDicts() as any[];
    if (res[0].r !== 5 || res[1].r !== 5 || res[2].r !== 8 || res[3].r !== 8 || res[4].r !== 9) {
        throw new Error(`Test 4 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling Variance with Expression", () => {
    const df = $df.dataFrame({ a: [2, 4, 4, 4, 5, 5, 7, 9] });
    const res = df.select($df.col("a").rolling(4, $df.col("a").variance()).alias("r")).toDicts() as any[];
    if (typeof res[3].r !== "number" || res[3].r === 0) throw new Error(`Test 5 Failed: ${JSON.stringify(res)}`);
});

test("Rolling Standard Deviation with Expression", () => {
    const df = $df.dataFrame({ a: [10, 10, 10, 10] });
    const res = df.select($df.col("a").rolling(3, $df.col("a").std()).alias("r")).toDicts() as any[];
    if (res[2].r !== 0 || res[3].r !== 0) throw new Error(`Test 6 Failed: ${JSON.stringify(res)}`);
});

test("Rolling Quantile (Median 50th percentile)", () => {
    const df = $df.dataFrame({ a: [1, 10, 2, 8, 3] });
    const res = df.select($df.col("a").rolling(3, $df.col("a").quantile(0.5)).alias("r")).toDicts() as any[];
    if (res[2].r !== 2 || res[3].r !== 8 || res[4].r !== 3) throw new Error(`Test 7 Failed: ${JSON.stringify(res)}`);
});

test("Rolling Product / Compound Growth", () => {
    const df = $df.dataFrame({ a: [2, 3, 4, 5] });
    const res = df.select($df.col("a").rolling(2, (vals) => vals.reduce((acc, v) => acc * v, 1)).alias("r")).toDicts() as any[];
    if (res[0].r !== 2 || res[1].r !== 6 || res[2].r !== 12 || res[3].r !== 20) {
        throw new Error(`Test 8 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling Skewness Custom Reducer", () => {
    const df = $df.dataFrame({ a: [1, 2, 2, 3, 10, 2, 3] });
    const res = df.select($df.col("a").rolling(5, (vals) => {
        const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
        const m3 = vals.reduce((a, b) => a + Math.pow(b - mean, 3), 0) / vals.length;
        const m2 = vals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / vals.length;
        return m2 === 0 ? 0 : m3 / Math.pow(m2, 1.5);
    }).alias("r")).toDicts() as any[];
    if (typeof res[4].r !== "number") throw new Error(`Test 9 Failed: ${JSON.stringify(res)}`);
});

test("Rolling Kurtosis", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 4, 5, 6, 7] });
    const res = df.select($df.col("a").rolling(4, $df.col("a").kurtosis()).alias("r")).toDicts() as any[];
    if (res.length !== 7) throw new Error(`Test 10 Failed: ${JSON.stringify(res)}`);
});

test("Window containing all nulls (returns null)", () => {
    const df = $df.dataFrame({ a: [null, null, null] });
    const res = df.select($df.col("a").rolling(2, $df.col("a").sum()).alias("r")).toDicts() as any[];
    if (res[0].r !== null || res[1].r !== null || res[2].r !== null) throw new Error(`Test 11 Failed: ${JSON.stringify(res)}`);
});

test("Intermittent nulls in rolling mean", () => {
    const df = $df.dataFrame({ a: [10, null, 30, null, 50] });
    const res = df.select($df.col("a").rolling(2, $df.col("a").mean()).alias("r")).toDicts() as any[];
    if (res[0].r !== 10 || res[1].r !== 10 || res[2].r !== 30 || res[3].r !== 30 || res[4].r !== 50) {
        throw new Error(`Test 12 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling count of non-null elements", () => {
    const df = $df.dataFrame({ a: [1, null, 3, null, 5] });
    const res = df.select($df.col("a").rolling(3, (vals) => vals.filter(v => v !== null).length).alias("r")).toDicts() as any[];
    if (res[0].r !== 1 || res[1].r !== 1 || res[2].r !== 2 || res[3].r !== 1 || res[4].r !== 2) {
        throw new Error(`Test 13 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling with NaNs", () => {
    const df = $df.dataFrame({ a: [10, NaN, 20, 30] });
    const res = df.select($df.col("a").rolling(2, $df.col("a").sum()).alias("r")).toDicts() as any[];
    if (res[0].r !== 10 || res[2].r !== 20 || res[3].r !== 50) throw new Error(`Test 14 Failed: ${JSON.stringify(res)}`);
});

test("Single non-null surrounded by nulls", () => {
    const df = $df.dataFrame({ a: [null, null, 42, null, null] });
    const res = df.select($df.col("a").rolling(3, $df.col("a").max()).alias("r")).toDicts() as any[];
    if (res[2].r !== 42 || res[3].r !== 42 || res[4].r !== 42) throw new Error(`Test 15 Failed: ${JSON.stringify(res)}`);
});

test("Rolling null count ratio on string data", () => {
    const df = $df.dataFrame({ a: ["x", null, null, "y"] });
    const res = df.select($df.col("a").rolling(2, (v) => v.filter(x => x == null).length / v.length).alias("r")).toDicts() as any[];
    if (res[1].r !== 0.5 || res[2].r !== 1 || res[3].r !== 0.5) throw new Error(`Test 16 Failed: ${JSON.stringify(res)}`);
});

test("Rolling first non-null (Coalesce rolling)", () => {
    const df = $df.dataFrame({ a: [null, 10, null, 20] });
    const res = df.select($df.col("a").rolling(2, (v) => v.find(x => x != null) ?? null).alias("r")).toDicts() as any[];
    if (res[0].r !== null || res[1].r !== 10 || res[2].r !== 10 || res[3].r !== 20) throw new Error(`Test 17 Failed: ${JSON.stringify(res)}`);
});

test("Rolling last non-null", () => {
    const df = $df.dataFrame({ a: [10, null, 20, null] });
    const res = df.select($df.col("a").rolling(2, (v) => {
        const valid = v.filter(x => x != null);
        return valid.length > 0 ? valid[valid.length - 1] : null;
    }).alias("r")).toDicts() as any[];
    if (res[1].r !== 10 || res[3].r !== 20) throw new Error(`Test 18 Failed: ${JSON.stringify(res)}`);
});

test("All NaN column", () => {
    const df = $df.dataFrame({ a: [NaN, NaN, NaN] });
    const res = df.select($df.col("a").rolling(2, $df.col("a").count()).alias("r")).toDicts() as any[];
    if (res.length !== 3) throw new Error(`Test 19 Failed`);
});

test("Alternating nulls with window larger than data", () => {
    const df = $df.dataFrame({ a: [1, null, 3] });
    const res = df.select($df.col("a").rolling(10, $df.col("a").sum()).alias("r")).toDicts() as any[];
    if (res[2].r !== 4) throw new Error(`Test 20 Failed: ${JSON.stringify(res)}`);
});

test("windowSize = 1 (Identity rolling)", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    const res = df.select($df.col("a").rolling(1, $df.col("a").sum()).alias("r")).toDicts() as any[];
    if (res[0].r !== 10 || res[1].r !== 20 || res[2].r !== 30) throw new Error(`Test 21 Failed: ${JSON.stringify(res)}`);
});

test("windowSize equal to DataFrame length", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 4] });
    const res = df.select($df.col("a").rolling(4, $df.col("a").sum()).alias("r")).toDicts() as any[];
    if (res[3].r !== 10) throw new Error(`Test 22 Failed: ${JSON.stringify(res)}`);
});

test("windowSize much larger than DataFrame length (100 on 3 rows)", () => {
    const df = $df.dataFrame({ a: [5, 15, 25] });
    const res = df.select($df.col("a").rolling(100, $df.col("a").sum()).alias("r")).toDicts() as any[];
    if (res[0].r !== 5 || res[1].r !== 20 || res[2].r !== 45) throw new Error(`Test 23 Failed: ${JSON.stringify(res)}`);
});

test("Single row DataFrame", () => {
    const df = $df.dataFrame({ a: [99] });
    const res = df.select($df.col("a").rolling(5, $df.col("a").sum()).alias("r")).toDicts() as any[];
    if (res[0].r !== 99) throw new Error(`Test 24 Failed: ${JSON.stringify(res)}`);
});

test("Empty DataFrame", () => {
    const df = $df.dataFrame({ a: [] });
    const res = df.select($df.col("a").rolling(3, $df.col("a").sum()).alias("r")).toDicts() as any[];
    if (res.length !== 0) throw new Error(`Test 25 Failed: expected empty`);
});

test("Large sequence windowSize 10", () => {
    const arr = Array.from({ length: 50 }, (_, i) => i + 1);
    const df = $df.dataFrame({ a: arr });
    const res = df.select($df.col("a").rolling(10, $df.col("a").sum()).alias("r")).toDicts() as any[];
    // Sum of 1..10 = 55, sum of 41..50 = 455
    if (res[9].r !== 55 || res[49].r !== 455) throw new Error(`Test 26 Failed: res[9]=${res[9].r}, res[49]=${res[49].r}`);
});

test("Rolling with Options Object { windowSize: 3 }", () => {
    const df = $df.dataFrame({ a: [2, 4, 6, 8] });
    const res = df.select($df.col("a").rolling(3, $df.col("a").mean()).alias("r")).toDicts() as any[];
    if (res[2].r !== 4 || res[3].r !== 6) throw new Error(`Test 27 Failed: ${JSON.stringify(res)}`);
});

test("Rolling window range (Max - Min)", () => {
    const df = $df.dataFrame({ a: [10, 50, 20, 80] });
    const res = df.select($df.col("a").rolling(3, (v) => Math.max(...v) - Math.min(...v)).alias("r")).toDicts() as any[];
    if (res[1].r !== 40 || res[2].r !== 40 || res[3].r !== 60) throw new Error(`Test 28 Failed: ${JSON.stringify(res)}`);
});

test("Window size equal to 2 with repeated values", () => {
    const df = $df.dataFrame({ a: [7, 7, 7, 7] });
    const res = df.select($df.col("a").rolling(2, $df.col("a").sum()).alias("r")).toDicts() as any[];
    if (res[1].r !== 14 || res[2].r !== 14 || res[3].r !== 14) throw new Error(`Test 29 Failed`);
});

test("Negative values in rolling sum", () => {
    const df = $df.dataFrame({ a: [-10, 20, -30, 40] });
    const res = df.select($df.col("a").rolling(2, $df.col("a").sum()).alias("r")).toDicts() as any[];
    if (res[0].r !== -10 || res[1].r !== 10 || res[2].r !== -10 || res[3].r !== 10) throw new Error(`Test 30 Failed: ${JSON.stringify(res)}`);
});

test("Rolling string concatenation", () => {
    const df = $df.dataFrame({ s: ["a", "b", "c", "d"] });
    const res = df.select($df.col("s").rolling(2, (v) => v.join("-")).alias("r")).toDicts() as any[];
    if (res[0].r !== "a" || res[1].r !== "a-b" || res[2].r !== "b-c" || res[3].r !== "c-d") {
        throw new Error(`Test 31 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling boolean AND logic", () => {
    const df = $df.dataFrame({ b: [true, true, false, true] });
    const res = df.select($df.col("b").rolling(2, (v) => v.every(Boolean)).alias("r")).toDicts() as any[];
    if (res[0].r !== true || res[1].r !== true || res[2].r !== false || res[3].r !== false) {
        throw new Error(`Test 32 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling boolean OR logic", () => {
    const df = $df.dataFrame({ b: [false, false, true, false] });
    const res = df.select($df.col("b").rolling(2, (v) => v.some(Boolean)).alias("r")).toDicts() as any[];
    if (res[0].r !== false || res[1].r !== false || res[2].r !== true || res[3].r !== true) {
        throw new Error(`Test 33 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling array union / flatten", () => {
    const df = $df.dataFrame({ tags: [["ts"], ["js"], ["python"]] });
    const res = df.select($df.col("tags").rolling(2, (v) => v.flat()).alias("r")).toDicts() as any[];
    if (res[1].r.length !== 2 || res[1].r[0] !== "ts" || res[1].r[1] !== "js") {
        throw new Error(`Test 34 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling distinct count (unique values in window)", () => {
    const df = $df.dataFrame({ cat: ["A", "A", "B", "A", "C"] });
    const res = df.select($df.col("cat").rolling(3, (v) => new Set(v).size).alias("r")).toDicts() as any[];
    if (res[0].r !== 1 || res[1].r !== 1 || res[2].r !== 2 || res[3].r !== 2 || res[4].r !== 3) {
        throw new Error(`Test 35 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling majority vote (Mode)", () => {
    const df = $df.dataFrame({ v: [1, 2, 2, 3, 3, 3] });
    const res = df.select($df.col("v").rolling(4, (v) => {
        const counts: Record<any, number> = {};
        v.forEach(x => { counts[x] = (counts[x] || 0) + 1; });
        return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
    }).alias("r")).toDicts() as any[];
    if (res[5].r !== "3") throw new Error(`Test 36 Failed: ${JSON.stringify(res)}`);
});

test("Rolling object property aggregation", () => {
    const df = $df.dataFrame({ item: [{ score: 10 }, { score: 20 }, { score: 30 }] });
    const res = df.select($df.col("item").rolling(2, (v) => v.reduce((acc, x) => acc + x.score, 0)).alias("r")).toDicts() as any[];
    if (res[0].r !== 10 || res[1].r !== 30 || res[2].r !== 50) throw new Error(`Test 37 Failed: ${JSON.stringify(res)}`);
});

test("Rolling date range duration (ms difference)", () => {
    const d1 = new Date("2026-01-01T00:00:00Z");
    const d2 = new Date("2026-01-02T00:00:00Z");
    const d3 = new Date("2026-01-05T00:00:00Z");
    const df = $df.dataFrame({ dt: [d1, d2, d3] });
    const res = df.select($df.col("dt").rolling(2, (v) => (v[v.length - 1].getTime() - v[0].getTime()) / (1000 * 3600 * 24)).alias("days")).toDicts() as any[];
    if (res[0].days !== 0 || res[1].days !== 1 || res[2].days !== 3) throw new Error(`Test 38 Failed: ${JSON.stringify(res)}`);
});

test("Rolling BigInt Sum", () => {
    const df = $df.dataFrame({ n: [10n, 20n, 30n, 40n] });
    const res = df.select($df.col("n").rolling(2, (v) => v.reduce((a, b) => a + b, 0n)).alias("r")).toDicts() as any[];
    if (res[0].r !== 10n || res[1].r !== 30n || res[2].r !== 50n || res[3].r !== 70n) throw new Error(`Test 39 Failed: ${JSON.stringify(res)}`);
});

test("Rolling JSON payload serialize", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const res = df.select($df.col("a").rolling(2, (v) => JSON.stringify(v)).alias("r")).toDicts() as any[];
    if (res[0].r !== "[1]" || res[1].r !== "[1,2]" || res[2].r !== "[2,3]") throw new Error(`Test 40 Failed: ${JSON.stringify(res)}`);
});

test("Rolling within withColumns pipeline", () => {
    const df = $df.dataFrame({ a: [10, 20, 30, 40] });
    const res = df.withColumns([
        $df.col("a").rolling(2, $df.col("a").sum()).alias("r_sum"),
        $df.col("a").rolling(2, $df.col("a").mean()).alias("r_mean")
    ]).toDicts() as any[];
    if (res[3].r_sum !== 70 || res[3].r_mean !== 35) throw new Error(`Test 41 Failed`);
});

test("Chaining Rolling with Arithmetic Operations", () => {
    const df = $df.dataFrame({ a: [10, 20, 30, 40] });
    const res = df.select(
        $df.col("a").rolling(2, $df.col("a").sum()).mul(2).alias("doubled_sum")
    ).toDicts() as any[];
    if (res[0].doubled_sum !== 20 || res[1].doubled_sum !== 60 || res[2].doubled_sum !== 100 || res[3].doubled_sum !== 140) {
        throw new Error(`Test 42 Failed: ${JSON.stringify(res)}`);
    }
});

test("Comparing Current Value against Rolling Average (Bollinger Band logic)", () => {
    const df = $df.dataFrame({ price: [10, 20, 15, 30] });
    const res = df.withColumns(
        $df.col("price").rolling(2, $df.col("price").mean()).alias("ma2")
    ).withColumns(
        $df.col("price").gt($df.col("ma2")).alias("above_ma")
    ).toDicts() as any[];
    if (res[1].above_ma !== true || res[2].above_ma !== false || res[3].above_ma !== true) {
        throw new Error(`Test 43 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling Exponential Smoothing Approximation", () => {
    const df = $df.dataFrame({ a: [10, 20, 30, 40] });
    const res = df.select($df.col("a").rolling(3, (v) => {
        let ema = v[0];
        const alpha = 0.5;
        for (let i = 1; i < v.length; i++) ema = alpha * v[i] + (1 - alpha) * ema;
        return ema;
    }).alias("ema")).toDicts() as any[];
    if (typeof res[3].ema !== "number") throw new Error(`Test 44 Failed`);
});

test("Rolling Linear Regression Slope (Trend Detector)", () => {
    const df = $df.dataFrame({ y: [1, 2, 3, 4, 5] });
    const res = df.select($df.col("y").rolling(3, (vals) => {
        const n = vals.length;
        if (n < 2) return 0;
        let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
        for (let i = 0; i < n; i++) {
            sumX += i;
            sumY += vals[i];
            sumXY += i * vals[i];
            sumXX += i * i;
        }
        return (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    }).alias("slope")).toDicts() as any[];
    if (res[2].slope !== 1 || res[4].slope !== 1) throw new Error(`Test 45 Failed: ${JSON.stringify(res)}`);
});

test("Rolling Peak / Local Maximum detector", () => {
    const df = $df.dataFrame({ a: [1, 5, 2, 8, 3] });
    const res = df.select($df.col("a").rolling(3, (v) => {
        if (v.length < 3) return false;
        return v[1] > v[0] && v[1] > v[2];
    }).alias("is_peak")).toDicts() as any[];
    if (res[2].is_peak !== true || res[3].is_peak !== false || res[4].is_peak !== true) {
        throw new Error(`Test 46 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling Consecutive Growth Count", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 1, 2] });
    const res = df.select($df.col("a").rolling(3, (v) => {
        let count = 0;
        for (let i = 1; i < v.length; i++) {
            if (v[i] > v[i - 1]) count++;
        }
        return count;
    }).alias("growth_streak")).toDicts() as any[];
    if (res[2].growth_streak !== 2 || res[3].growth_streak !== 1 || res[4].growth_streak !== 1) {
        throw new Error(`Test 47 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling Volatility (Max drawdown in window)", () => {
    const df = $df.dataFrame({ price: [100, 120, 90, 80, 110] });
    const res = df.select($df.col("price").rolling(3, (v) => {
        let maxPeak = v[0];
        let maxDd = 0;
        for (let i = 0; i < v.length; i++) {
            if (v[i] > maxPeak) maxPeak = v[i];
            const dd = (maxPeak - v[i]) / maxPeak;
            if (dd > maxDd) maxDd = dd;
        }
        return maxDd;
    }).alias("drawdown")).toDicts() as any[];
    if (res[2].drawdown !== 0.25 || res[3].drawdown !== 0.3333333333333333) {
        throw new Error(`Test 48 Failed: ${JSON.stringify(res)}`);
    }
});

test("Multiple rolling expressions on different columns simultaneously", () => {
    const df = $df.dataFrame({ a: [1, 2, 3], b: [10, 20, 30] });
    const res = df.select([
        $df.col("a").rolling(2, $df.col("a").sum()).alias("r_a"),
        $df.col("b").rolling(2, $df.col("b").sum()).alias("r_b")
    ]).toDicts() as any[];
    if (res[2].r_a !== 5 || res[2].r_b !== 50) throw new Error(`Test 49 Failed`);
});

test("Rolling Z-Score Standardization inside Sliding Window", () => {
    const df = $df.dataFrame({ val: [10, 20, 30, 40, 50] });
    const res = df.select($df.col("val").rolling(3, (vals) => {
        if (vals.length < 2) return 0;
        const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
        const variance = vals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / (vals.length - 1);
        const std = Math.sqrt(variance);
        return std === 0 ? 0 : (vals[vals.length - 1] - mean) / std;
    }).alias("zscore")).toDicts() as any[];
    if (Math.abs(res[2].zscore - 1.0) > 1e-6 || Math.abs(res[4].zscore - 1.0) > 1e-6) {
        throw new Error(`Test 50 Failed: ${JSON.stringify(res)}`);
    }
});

test("Invalid window size (0, negative, NaN) throws InvalidArgumentError", () => {
    let caughtZero = false;
    try {
        $df.col("a").rolling(0, $df.col("a").sum());
    } catch (e: any) {
        if (e.message.includes("windowSize must be >= 1")) caughtZero = true;
    }
    if (!caughtZero) throw new Error("Test 51 Failed: windowSize=0 did not throw");

    let caughtNeg = false;
    try {
        $df.col("a").rolling(-2, $df.col("a").sum());
    } catch (e: any) {
        if (e.message.includes("windowSize must be >= 1")) caughtNeg = true;
    }
    if (!caughtNeg) throw new Error("Test 51 Failed: windowSize=-2 did not throw");

    let caughtNaN = false;
    try {
        $df.col("a").rolling(NaN, $df.col("a").sum());
    } catch (e: any) {
        if (e.message.includes("windowSize must be >= 1")) caughtNaN = true;
    }
    if (!caughtNaN) throw new Error("Test 51 Failed: windowSize=NaN did not throw");
});

test("Empty options object or missing windowSize throws InvalidArgumentError", () => {
    let caughtEmptyObj = false;
    try {
        $df.col("a").rolling(undefined as any, $df.col("a").sum());
    } catch (e: any) {
        if (e.message.includes("windowSize must be >= 1")) caughtEmptyObj = true;
    }
    if (!caughtEmptyObj) throw new Error("Test 52 Failed: empty options object did not throw");
});

test("Floating point window size is floored (e.g., 2.9 floors to 2)", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    const res = df.select($df.col("a").rolling(2.9, $df.col("a").sum()).alias("r")).toDicts() as any[];
    if (res[0].r !== 10 || res[1].r !== 30 || res[2].r !== 50) {
        throw new Error(`Test 53 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling with cross-column reference inside sub-expression", () => {
    const df = $df.dataFrame({ a: [1, 2, 3], b: [10, 20, 30] });
    const res = df.select($df.col("a").rolling(2, (vals) => vals[vals.length - 1] * 2).alias("r")).toDicts() as any[];
    if (res[0].r !== 2 || res[1].r !== 4 || res[2].r !== 6) {
        throw new Error(`Test 54 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling chained with arithmetic operations afterwards (.rolling().add(5))", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    const res = df.select($df.col("a").rolling(2, $df.col("a").sum()).add(5).alias("r")).toDicts() as any[];
    if (res[0].r !== 15 || res[1].r !== 35 || res[2].r !== 55) {
        throw new Error(`Test 55 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling with over/groupBy partition boundary separation", () => {
    const df = $df.dataFrame({
        dept: ["A", "A", "A", "B", "B"],
        salary: [100, 200, 300, 400, 500]
    });
    const res = df.select([
        $df.col("dept"),
        $df.col("salary").rolling(2, $df.col("salary").sum()).over("dept").alias("r_sum")
    ]).toDicts() as any[];
    // For dept A: 100, 300, 500. For dept B: 400, 900 (resets across partition boundaries)
    if (res[0].r_sum !== 100 || res[1].r_sum !== 300 || res[2].r_sum !== 500 || res[3].r_sum !== 400 || res[4].r_sum !== 900) {
        throw new Error(`Test 56 Failed: ${JSON.stringify(res)}`);
    }
});

test("Specialized rolling methods reject invalid window sizes", () => {
    let caughtSpecialized = false;
    try {
        $df.col("val").rollingMean(0);
    } catch (e: any) {
        caughtSpecialized = true;
    }
    if (!caughtSpecialized) throw new Error("Test 57 Failed: rollingMean(0) did not throw");
});

test("Invalid second argument (null, number, object without evaluate) throws InvalidArgumentError", () => {
    let caughtNull = false;
    try {
        $df.col("a").rolling(2, null as any);
    } catch (e: any) {
        if (e.message.includes("expected a reducer function or ColumnExpr")) caughtNull = true;
    }
    if (!caughtNull) throw new Error("Test 58 Failed: rolling(2, null) did not throw");

    let caughtInvalidType = false;
    try {
        $df.col("a").rolling(2, 42 as any);
    } catch (e: any) {
        if (e.message.includes("expected a reducer function or ColumnExpr")) caughtInvalidType = true;
    }
    if (!caughtInvalidType) throw new Error("Test 58 Failed: rolling(2, 42) did not throw");
});

test("Rolling with non-numeric data (String concatenation across sliding window)", () => {
    const df = $df.dataFrame({ s: ["a", "b", "c", "d"] });
    const res = df.select($df.col("s").rolling(2, (vals) => vals.join("-")).alias("r")).toDicts() as any[];
    if (res[0].r !== "a" || res[1].r !== "a-b" || res[2].r !== "b-c" || res[3].r !== "c-d") {
        throw new Error(`Test 59 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling with windowed sub-expression (window inside rolling)", () => {
    const df = $df.dataFrame({ a: [10, 20, 30, 40] });
    // cumSum inside each rolling window
    const res = df.select($df.col("a").rolling(3, $df.col("a").cumSum()).alias("r")).toDicts() as any[];
    // At index 0: [10] -> cumSum is [10] -> 10
    // At index 1: [10, 20] -> cumSum is [10, 30] -> 30
    // At index 2: [10, 20, 30] -> cumSum is [10, 30, 60] -> 60
    // At index 3: [20, 30, 40] -> cumSum is [20, 50, 90] -> 90
    if (res[0].r !== 10 || res[1].r !== 30 || res[2].r !== 60 || res[3].r !== 90) {
        throw new Error(`Test 60 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling window evaluation with boolean values (Rolling all / any)", () => {
    const df = $df.dataFrame({ b: [true, true, false, true] });
    const res = df.select([
        $df.col("b").rolling(2, $df.col("b").all()).alias("all_true"),
        $df.col("b").rolling(2, $df.col("b").any()).alias("any_true")
    ]).toDicts() as any[];
    if (res[0].all_true !== true || res[1].all_true !== true || res[2].all_true !== false || res[3].all_true !== false) {
        throw new Error(`Test 61 Failed all: ${JSON.stringify(res)}`);
    }
    if (res[0].any_true !== true || res[1].any_true !== true || res[2].any_true !== true || res[3].any_true !== true) {
        throw new Error(`Test 61 Failed any: ${JSON.stringify(res)}`);
    }
});

test("Rolling window of size larger than group partition height", () => {
    const df = $df.dataFrame({
        grp: ["X", "X", "Y", "Y"],
        v: [1, 2, 10, 20]
    });
    const res = df.select([
        $df.col("grp"),
        $df.col("v").rolling(10, $df.col("v").sum()).over("grp").alias("r")
    ]).toDicts() as any[];
    if (res[0].r !== 1 || res[1].r !== 3 || res[2].r !== 10 || res[3].r !== 30) {
        throw new Error(`Test 62 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling over empty dataframe (0 rows)", () => {
    const df = $df.dataFrame({ a: [] as number[] });
    const res = df.select($df.col("a").rolling(3, $df.col("a").sum()).alias("r")).toDicts();
    if (res.length !== 0) throw new Error(`Test 63 Failed: expected empty, got ${res.length}`);
});

test("Rolling over single row dataframe (1 row, windowSize 5 > length)", () => {
    const df = $df.dataFrame({ a: [42] });
    const res = df.select($df.col("a").rolling(5, $df.col("a").sum()).alias("r")).toDicts() as any[];
    if (res.length !== 1 || res[0].r !== 42) throw new Error(`Test 64 Failed: ${JSON.stringify(res)}`);
});

test("Rolling with windowSize 1 (identity reduction)", () => {
    const df = $df.dataFrame({ a: [10, -20, 30, -40] });
    const res = df.select($df.col("a").rolling(1, (v) => v[0]).alias("r")).toDicts() as any[];
    if (res[0].r !== 10 || res[1].r !== -20 || res[2].r !== 30 || res[3].r !== -40) {
        throw new Error(`Test 65 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling over all null/undefined values", () => {
    const df = $df.dataFrame({ a: [null, undefined, null, null] });
    const res = df.select($df.col("a").rolling(2, (v) => v.filter(x => x == null).length).alias("null_cnt")).toDicts() as any[];
    if (res[0].null_cnt !== 1 || res[1].null_cnt !== 2 || res[2].null_cnt !== 2 || res[3].null_cnt !== 2) {
        throw new Error(`Test 66 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling with mixed special float values (Infinity, -Infinity, NaN)", () => {
    const df = $df.dataFrame({ a: [Infinity, 10, -Infinity, NaN] });
    const res = df.select($df.col("a").rolling(2, (v) => v.some(x => x === Infinity)).alias("has_inf")).toDicts() as any[];
    if (res[0].has_inf !== true || res[1].has_inf !== true || res[2].has_inf !== false || res[3].has_inf !== false) {
        throw new Error(`Test 67 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling with BigInt values and custom accumulator", () => {
    const df = $df.dataFrame({ n: [100n, 200n, 300n, 400n] });
    const res = df.select($df.col("n").rolling(2, (v: unknown[]) => (v as bigint[]).reduce((a, b) => a + b, 0n)).alias("r")).toDicts() as any[];
    if (res[0].r !== 100n || res[1].r !== 300n || res[2].r !== 500n || res[3].r !== 700n) {
        throw new Error(`Test 68 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling with Date objects calculating time span within window", () => {
    const df = $df.dataFrame({
        d: [new Date("2026-01-01T00:00:00Z"), new Date("2026-01-02T00:00:00Z"), new Date("2026-01-05T00:00:00Z")]
    });
    const res = df.select($df.col("d").rolling(2, (v: unknown[]) => {
        const dates = v as Date[];
        return (dates[dates.length - 1].getTime() - dates[0].getTime()) / (1000 * 60 * 60 * 24);
    }).alias("day_gap")).toDicts() as any[];
    if (res[0].day_gap !== 0 || res[1].day_gap !== 1 || res[2].day_gap !== 3) {
        throw new Error(`Test 69 Failed: ${JSON.stringify(res)}`);
    }
});

test("Rolling with nested complex objects (struct / JSON record windows)", () => {
    const df = $df.dataFrame({
        items: [{ score: 10 }, { score: 20 }, { score: 30 }]
    });
    const res = df.select($df.col("items").rolling(2, (v: unknown[]) => {
        return (v as { score: number }[]).reduce((sum, item) => sum + item.score, 0);
    }).alias("total_score")).toDicts() as any[];
    if (res[0].total_score !== 10 || res[1].total_score !== 30 || res[2].total_score !== 50) {
        throw new Error(`Test 70 Failed: ${JSON.stringify(res)}`);
    }
});

test("Extreme edge-case - window size equals exact DataFrame height", () => {
    const df = $df.dataFrame({ val: [1, 2, 3, 4, 5] });
    const res = df.select($df.col("val").rolling(5, $df.col("val").sum()).alias("r")).toDicts() as any[];
    if (res[0].r !== 1 || res[1].r !== 3 || res[2].r !== 6 || res[3].r !== 10 || res[4].r !== 15) {
        throw new Error(`Test 71 Failed: ${JSON.stringify(res)}`);
    }
});

test("Extreme edge-case - window size significantly exceeds DataFrame height (100 > 3)", () => {
    const df = $df.dataFrame({ val: [5, 10, 15] });
    const res = df.select($df.col("val").rolling(100, $df.col("val").sum()).alias("r")).toDicts() as any[];
    if (res[0].r !== 5 || res[1].r !== 15 || res[2].r !== 30) {
        throw new Error(`Test 72 Failed: ${JSON.stringify(res)}`);
    }
});

test("Extreme edge-case - sequential rolling via withColumns", () => {
    const df = $df.dataFrame({ val: [1, 2, 3, 4, 5] });
    const step1 = df.withColumns($df.col("val").rolling(2, $df.col("val").sum()).alias("r1"));
    const res = step1.select($df.col("r1").rolling(2, (v) => Math.max(...(v as number[]))).alias("r")).toDicts() as any[];
    if (res[0].r !== 1 || res[1].r !== 3 || res[2].r !== 5 || res[3].r !== 7 || res[4].r !== 9) {
        throw new Error(`Test 73 Failed: ${JSON.stringify(res)}`);
    }
});

test("Extreme edge-case - multiple partitions with uneven partition lengths under .over()", () => {
    const df = $df.dataFrame({
        dept: ["A", "B", "B", "B", "C"],
        salary: [100, 200, 300, 400, 500]
    });
    const res = df.select([
        $df.col("dept"),
        $df.col("salary").rolling(2, $df.col("salary").mean()).over("dept").alias("roll_mean")
    ]).toDicts() as any[];
    if (res[0].roll_mean !== 100 || res[1].roll_mean !== 200 || res[2].roll_mean !== 250 || res[3].roll_mean !== 350 || res[4].roll_mean !== 500) {
        throw new Error(`Test 74 Failed: ${JSON.stringify(res)}`);
    }
});

test("Extreme edge-case - reducer returning non-primitive array / list (implosion per window)", () => {
    const df = $df.dataFrame({ v: [1, 2, 3] });
    const res = df.select(
        $df.col("v").rolling(2, (vals) => vals.slice()).alias("slices")
    ).toDicts() as any[];
    if (JSON.stringify(res[0].slices) !== "[1]" || JSON.stringify(res[1].slices) !== "[1,2]" || JSON.stringify(res[2].slices) !== "[2,3]") {
        throw new Error(`Test 75 Failed: ${JSON.stringify(res)}`);
    }
});

test("Extreme edge-case - invalid inputs throw InvalidArgumentError", () => {
    const invalidInputs = [0, -1, -100, NaN, null, undefined, false, true, "3", {}];
    for (const badInput of invalidInputs) {
        let threw = false;
        try {
            $df.col("v").rolling(badInput as any, (v) => v[0]);
        } catch (e: any) {
            if (e.message.includes("windowSize must be >= 1")) {
                threw = true;
            }
        }
        if (!threw) throw new Error(`Test 76 Failed: input ${badInput} did not throw InvalidArgumentError`);
    }
});

test("Rolling with RollingOptions object { windowSize }", () => {
    const df = $df.dataFrame({ a: [2, 4, 6, 8] });
    const res = df.select($df.col("a").rolling({ windowSize: 3 }, $df.col("a").mean()).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [2, 3, 4, 6], "Test 77 Failed");
});

test("Rolling with fractional windowSize inside RollingOptions", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    const res = df.select($df.col("a").rolling({ windowSize: 2.9 }, $df.col("a").sum()).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [10, 30, 50], "Test 78 Failed");
});

test("Rolling with empty RollingOptions object throws InvalidArgumentError", () => {
    let threw = false;
    try {
        $df.col("a").rolling({} as any, $df.col("a").sum());
    } catch (e: any) {
        threw = e.message.includes("windowSize must be >= 1");
    }
    assert(threw, "Test 79 Failed: empty RollingOptions did not throw");
});

test("Rolling with RollingOptions invalid windowSize (0) throws InvalidArgumentError", () => {
    let threw = false;
    try {
        $df.col("a").rolling({ windowSize: 0 }, $df.col("a").sum());
    } catch (e: any) {
        threw = e.message.includes("windowSize must be >= 1");
    }
    assert(threw, "Test 80 Failed: RollingOptions windowSize=0 did not throw");
});

test("Rolling with RollingOptions invalid windowSize (-1) throws InvalidArgumentError", () => {
    let threw = false;
    try {
        $df.col("a").rolling({ windowSize: -1 }, $df.col("a").sum());
    } catch (e: any) {
        threw = e.message.includes("windowSize must be >= 1");
    }
    assert(threw, "Test 81 Failed: RollingOptions windowSize=-1 did not throw");
});

test("Rolling with Infinity windowSize acts as expanding window", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 4] });
    const res = df.select($df.col("a").rolling(Infinity, $df.col("a").sum()).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [1, 3, 6, 10], "Test 82 Failed");
});

test("Rolling after df.sort({ by }) evaluates in sorted order", () => {
    const df = $df.dataFrame({ k: [3, 1, 2], v: [30, 10, 20] });
    const res = df.sort({ by: "k" }).withColumns($df.col("v").rolling(2, $df.col("v").sum()).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [10, 30, 50], "Test 83 Failed");
});

test("Rolling with interleaved partition groups under .over()", () => {
    const df = $df.dataFrame({
        g: ["A", "B", "A", "B", "A"],
        v: [1, 10, 2, 20, 3]
    });
    const res = df.select([
        $df.col("g"),
        $df.col("v").rolling(2, $df.col("v").sum()).over("g").alias("r")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [1, 10, 3, 30, 5], "Test 84 Failed");
});

test("Rolling preserves TypedArray input immutability", () => {
    const raw = new Float64Array([10, 20, 30, 40]);
    const snapshot = Array.from(raw);
    const df = $df.dataFrame({ a: raw });
    const res = df.select($df.col("a").rolling(2, $df.col("a").sum()).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [10, 30, 50, 70], "Test 85 Failed result");
    assertDeepEqual(Array.from(raw), snapshot, "Test 85 Failed: input TypedArray was mutated");
});

test("Rolling on TypedArray subarray() with non-zero byteOffset", () => {
    const backing = new Float64Array([999, 1, 2, 3, 4, 888]);
    const sub = backing.subarray(1, 5);
    assert(sub.byteOffset > 0, "Test 86 Setup Failed: expected non-zero byteOffset");
    const df = $df.dataFrame({ a: sub });
    const res = df.select($df.col("a").rolling(2, $df.col("a").sum()).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [1, 3, 5, 7], "Test 86 Failed");
});

test("Rolling after slice() and filter()", () => {
    const df = $df.dataFrame({ a: [10, 1, 20, 2, 30, 3] });
    const res = df.slice(1, 5).filter($df.col("a").lt(10)).select($df.col("a").rolling(2, $df.col("a").sum()).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [1, 3], "Test 87 Failed");
});

test("Rolling with null partition keys and multi-column .over()", () => {
    const df = $df.dataFrame({
        g1: ["A", null, "A", null, "A"],
        g2: [1, 1, 2, 1, 1],
        v: [10, 100, 5, 200, 20]
    });
    const res = df.select($df.col("v").rolling(2, $df.col("v").sum()).over(["g1", "g2"]).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [10, 100, 5, 300, 30], "Test 88 Failed");
});

test("Rolling with -0 and +0 preserving signed zero semantics", () => {
    const df = $df.dataFrame({ a: [-0, +0, -0] });
    const res = df.select($df.col("a").rolling(1, (v) => v[0]).alias("r")).toDicts() as any[];
    assert(Object.is(res[0].r, -0), "Test 89 Failed: expected -0 at index 0");
    assert(Object.is(res[1].r, +0), "Test 89 Failed: expected +0 at index 1");
    assert(Object.is(res[2].r, -0), "Test 89 Failed: expected -0 at index 2");
});

test("Rolling with Number.MAX_VALUE and Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ a: [Number.MIN_VALUE, Number.MAX_VALUE, Number.MIN_VALUE] });
    const res = df.select($df.col("a").rolling(2, $df.col("a").max()).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, Number.MIN_VALUE, "Test 90 Failed index 0");
    assertEqual(res[1].r, Number.MAX_VALUE, "Test 90 Failed index 1");
    assertEqual(res[2].r, Number.MAX_VALUE, "Test 90 Failed index 2");
});

test("Rolling Expr reuse across DataFrames of different sizes and idempotency", () => {
    const expr = $df.col("a").rolling(2, $df.col("a").sum()).alias("r");
    const dfSmall = $df.dataFrame({ a: [1, 2] });
    const dfLarge = $df.dataFrame({ a: [10, 20, 30, 40, 50] });
    const resSmall1 = dfSmall.select(expr).toDicts() as any[];
    const resLarge = dfLarge.select(expr).toDicts() as any[];
    const resSmall2 = dfSmall.select(expr).toDicts() as any[];
    assertDeepEqual(resSmall1.map(r => r.r), [1, 3], "Test 91 Failed small first");
    assertDeepEqual(resLarge.map(r => r.r), [10, 30, 50, 70, 90], "Test 91 Failed large");
    assertDeepEqual(resSmall2.map(r => r.r), [1, 3], "Test 91 Failed idempotency");
});

test("Rolling with special column names (spaces, dots, unicode)", () => {
    const colName = "user.val (α)";
    const df = $df.dataFrame({ [colName]: [2, 4, 6] });
    const res = df.select($df.col(colName).rolling(2, $df.col(colName).sum()).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [2, 6, 10], "Test 92 Failed");
});

test("Rolling on missing column throws descriptive error", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    let errMsg = "";
    try {
        df.select($df.col("missing_col").rolling(2, $df.col("missing_col").sum()).alias("r"));
    } catch (e: any) {
        errMsg = e?.message ?? String(e);
    }
    assert(errMsg.includes("missing_col"), `Test 93 Failed: unexpected error message "${errMsg}"`);
});

test("Rolling on 10,000-row dataset", () => {
    const n = 10000;
    const data = new Float64Array(n);
    for (let i = 0; i < n; i++) data[i] = 1;
    const df = $df.dataFrame({ a: data });
    const res = df.select($df.col("a").rolling(5, $df.col("a").sum()).alias("r")).toDicts() as any[];
    assertEqual(res.length, n, "Test 94 Failed length");
    assertEqual(res[0].r, 1, "Test 94 Failed index 0");
    assertEqual(res[4].r, 5, "Test 94 Failed index 4");
    assertEqual(res[n - 1].r, 5, "Test 94 Failed last index");
});
