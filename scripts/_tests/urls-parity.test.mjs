import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "../..");
const DOCS_URL_REGEX = /https:\/\/df-script\.js\.org\/docs\/([A-Za-z0-9_$.-]+)/g;

const docs = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, "docs.json"), "utf8"));
const sitemap = fs.readFileSync(path.join(ROOT_DIR, "sitemap.xml"), "utf8");
const llms = fs.readFileSync(path.join(ROOT_DIR, "llms.txt"), "utf8");
const llmsFull = fs.readFileSync(path.join(ROOT_DIR, "llms-full.txt"), "utf8");
const readme = fs.readFileSync(path.join(ROOT_DIR, "README.md"), "utf8");

// 1. Collect all public function URLs from docs.json and verify url <-> mcpUri parity
const publicDocUrls = new Set();
for (const [key, entry] of Object.entries(docs.functions)) {
  if (entry.visibility !== "public") continue;
  assert.ok(entry.url?.startsWith("https://df-script.js.org/docs/"), `Missing/invalid url for ${key}`);
  assert.ok(entry.mcpUri?.startsWith("df-script://docs/"), `Missing/invalid mcpUri for ${key}`);
  const urlSlug = entry.url.slice("https://df-script.js.org/docs/".length);
  const mcpSlug = entry.mcpUri.slice("df-script://docs/".length);
  assert.strictEqual(mcpSlug, urlSlug, `url/mcpUri slug mismatch for ${key}: ${urlSlug} vs ${mcpSlug}`);
  publicDocUrls.add(entry.url);
}
console.log(`  PASS  1. Verified ${publicDocUrls.size} public docs.json url/mcpUri pairs`);

// 2. Verify sitemap.xml /docs/ URLs match docs.json public URLs exactly
const sitemapUrls = new Set([...sitemap.matchAll(DOCS_URL_REGEX)].map((m) => m[0]));
const missingInSitemap = [...publicDocUrls].filter((u) => !sitemapUrls.has(u));
const extraInSitemap = [...sitemapUrls].filter((u) => !publicDocUrls.has(u));
assert.deepStrictEqual(missingInSitemap, [], `URLs in docs.json missing from sitemap.xml: ${missingInSitemap.slice(0, 5).join(", ")}`);
assert.deepStrictEqual(extraInSitemap, [], `Extra /docs/ URLs in sitemap.xml: ${extraInSitemap.slice(0, 5).join(", ")}`);
console.log(`  PASS  2. sitemap.xml matches docs.json (${sitemapUrls.size} doc URLs)`);

// 3. Verify any /docs/ URLs in llms.txt, llms-full.txt, and README.md exist in docs.json
for (const [label, content] of [["llms.txt", llms], ["llms-full.txt", llmsFull], ["README.md", readme]]) {
  const found = [...new Set([...content.matchAll(DOCS_URL_REGEX)].map((m) => m[0]))];
  const unknown = found.filter((u) => !publicDocUrls.has(u));
  assert.deepStrictEqual(unknown, [], `Unknown /docs/ URLs in ${label}: ${unknown.slice(0, 5).join(", ")}`);
  console.log(`  PASS  3. ${label} /docs/ URLs valid (${found.length} checked)`);
}
