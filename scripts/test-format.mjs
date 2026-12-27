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
