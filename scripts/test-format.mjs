export const OUTPUT_WIDTH = 96;
export const RULE = "=".repeat(OUTPUT_WIDTH);

export const BANNER = [
    "     _  __                      _       _   ",
    "  __| |/ _|     ___  ___ _ __  (_)_ __ | |_ ",
    " / _` | |_ ___ / __|/ __| '__| | | '_ \\| __|",
    "| (_| |  _|___|\\__ \\ (__| |    | | |_) | |_ ",
    " \\__,_|_|      |___/\\___|_|    |_| .__/ \\__|",
    "                                 |_|        ",
].join("\n");

export const SPINNER_FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

export function formatBar(current, total, width = 20) {
    const ratio = total > 0 ? Math.min(1, Math.max(0, current / total)) : 1;
    const filled = Math.round(ratio * width);
    const pct = String(Math.round(ratio * 100)).padStart(3, " ");
    return `[${"█".repeat(filled)}${"░".repeat(width - filled)}] ${pct}%`;
}

const _USE_COLOR = Boolean(process.stdout.isTTY);
const _GREEN = _USE_COLOR ? "\x1b[32m" : "";
const _RED = _USE_COLOR ? "\x1b[31m" : "";
const _RESET = _USE_COLOR ? "\x1b[0m" : "";

export function printResultRow(index, name, maxName, ok, ms, pad = 2, counts = null) {
    const label = typeof index === "number" ? `${String(index).padStart(pad, " ")}.` : String(index).padStart(pad, " ");
    const prefix = `  ${label} ${name} `;
    const rawStatus = ok ? "PASS" : "FAIL";
    const status = `${ok ? _GREEN : _RED}${rawStatus}${_RESET}`;
    const rawSuffix = ` ${rawStatus} (${String(ms).padStart(5, " ")}ms)`;
    const suffix = ` ${status} (${String(ms).padStart(5, " ")}ms)`;
    const dotCount = Math.max(3, OUTPUT_WIDTH - prefix.length - rawSuffix.length);
    const countSuffix = counts
        ? `  ${String(counts.pass).padStart(6, " ")} pass, ${String(counts.fail).padStart(2, " ")} fail`
        : "";
    console.log(`${prefix}${".".repeat(dotCount)}${suffix}${countSuffix}`);
}

export function printHeader(title, options = {}) {
    if (options.banner) console.log(BANNER);
    console.log(RULE);
    console.log(title);
    console.log(RULE);
}

export function createSpinner(getFrame, options = {}) {
    const isTTY = Boolean(process.stdout.isTTY);
    const intervalMs = options.intervalMs ?? 80;
    let spinIdx = 0;
    let renderedLines = 0;
    let timer = null;

    const clear = () => {
        if (!isTTY) return;
        if (renderedLines > 0) {
            process.stdout.write(`\x1b[${renderedLines}A`);
        }
        process.stdout.write("\r\x1b[J");
        renderedLines = 0;
    };

    const render = () => {
        if (!isTTY) return;
        clear();
        const frame = SPINNER_FRAMES[spinIdx++ % SPINNER_FRAMES.length];
        const { lines = [], status = "" } = getFrame(frame);
        if (lines.length > 0) {
            process.stdout.write(lines.join("\n") + "\n");
        }
        process.stdout.write(status);
        renderedLines = lines.length;
    };

    const start = () => {
        if (!isTTY) return;
        render();
        timer = setInterval(render, intervalMs);
    };

    const stop = () => {
        if (timer) {
            clearInterval(timer);
            timer = null;
        }
        clear();
    };

    return { clear, render, start, stop };
}

export function printFailures(lines) {
    if (!lines || lines.length === 0) return;
    console.error(`FAILED (${lines.length}):`);
    for (let i = 0; i < lines.length; i++) {
        console.error(`  - ${lines[i]}`);
    }
}
