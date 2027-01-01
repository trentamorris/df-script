import fs from "node:fs";
import path from "node:path";

const root = path.resolve("src");
const patternsFile = path.join(root, "constants.ts");
const REGEX_SCAN = /new RegExp\([^)]*\)|(?<=[\s=(:,;!?\[&|])\/(?:\\.|[^\/\r\n\\\[])+(?:\[(?:\\.|[^\]\r\n\\])*\](?:\\.|[^\/\r\n\\\[])*)*\/[gimsuy]*/g;

const results = [];

function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            walk(fullPath);
            continue;
        }
        if (!entry.name.endsWith(".ts") || fullPath === patternsFile) continue;

        const lines = fs.readFileSync(fullPath, "utf8").split(/\r?\n/);
        for (let i = 0; i < lines.length; i++) {
            const trimmed = lines[i].trim();
            if (trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("/*")) continue;

            const matches = lines[i].match(REGEX_SCAN);
            if (!matches) continue;

            for (const m of matches) {
                if (m.startsWith("//") || m.startsWith("/*")) continue;
                results.push({
                    file: path.relative(root, fullPath).replace(/\\/g, "/"),
                    line: i + 1,
                    regex: m
                });
            }
        }
    }
}

walk(root);

const counts = new Map();
for (const r of results) {
    counts.set(r.regex, (counts.get(r.regex) ?? 0) + 1);
}

console.log(`TOTAL REGEXES (excluding src/patterns.ts): ${results.length}`);

const duplicates = [...counts.entries()].filter(([, c]) => c > 1).sort((a, b) => b[1] - a[1]);
if (duplicates.length > 0) {
    console.log("\n--- DUPLICATES ---");
    for (const [regex, count] of duplicates) {
        console.log(`${count}x  ${regex}`);
    }
} else {
    console.log("\nNo duplicate regexes found.");
}

console.log("\n--- BY FILE ---");
let lastFile = "";
for (const r of results) {
    if (r.file !== lastFile) {
        console.log(`\n${r.file}`);
        lastFile = r.file;
    }
    console.log(`  L${r.line}: ${r.regex}`);
}
