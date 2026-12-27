import esbuild from "esbuild";
import fs from "fs";
import { minify } from "terser";

const TARGET_ECMA = 2020;
const sharedMangleCache = {};

const commonConfig = {
    bundle: true,
    minify: true,
    minifyWhitespace: true,
    minifyIdentifiers: true,
    minifySyntax: true,
    target: `es${TARGET_ECMA}`,
    treeShaking: true,
    drop: ["console", "debugger"],
    legalComments: "none",
    charset: "utf8",
    mangleProps: /^_/,
    mangleCache: sharedMangleCache
};

const builds = [
    // CJS bundles
    { ...commonConfig, entryPoints: ["src/index.ts"], outfile: "dist/index.js", platform: "node" },
    { ...commonConfig, entryPoints: ["src/utils/index.ts"], outfile: "dist/utils.js", platform: "node" },
    { ...commonConfig, entryPoints: ["src/columnExpressions/index.ts"], outfile: "dist/expressions.js", platform: "node" },

    // ESM bundles
    { ...commonConfig, entryPoints: ["src/index.ts"], outfile: "dist/index.mjs", platform: "neutral", format: "esm", external: ["fs"] },
    { ...commonConfig, entryPoints: ["src/utils/index.ts"], outfile: "dist/utils.mjs", platform: "neutral", format: "esm", external: ["fs"] },
    { ...commonConfig, entryPoints: ["src/columnExpressions/index.ts"], outfile: "dist/expressions.mjs", platform: "neutral", format: "esm", external: ["fs"] }
];

console.log("Building df-script bundles with shared mangleCache...");
for (const cfg of builds) {
    const result = await esbuild.build({ ...cfg, mangleCache: sharedMangleCache });
    if (result.mangleCache) {
        Object.assign(sharedMangleCache, result.mangleCache);
    }
    const raw = fs.readFileSync(cfg.outfile, "utf8");
    const terserResult = await minify(raw, {
        module: cfg.format === "esm",
        ecma: TARGET_ECMA,
        compress: { passes: 3, hoist_funs: true, unsafe_arrows: true, pure_getters: true, ecma: TARGET_ECMA },
        format: { ecma: TARGET_ECMA },
        mangle: true
    });
    if (terserResult.code) {
        fs.writeFileSync(cfg.outfile, terserResult.code, "utf8");
    }
}
console.log("Build complete! Mangle cache entries:", Object.keys(sharedMangleCache).length);

// Persist the property-mangle map (unpublished) so scripts/test-dist.mjs can compile _tests with identical names
fs.mkdirSync("build", { recursive: true });
fs.writeFileSync("build/mangle-cache.json", JSON.stringify(sharedMangleCache, null, 2));

// dist/utils.js (bundle) shadows dist/utils/index.d.ts for relative "../utils" imports in emitted declarations (resolving them to any).
fs.writeFileSync("dist/utils.d.ts", "export * from './utils/index';\n");
