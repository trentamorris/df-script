import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const DOCS_JSON_PATH = path.join(ROOT_DIR, "docs.json");
const SITEMAP_PATH = path.join(ROOT_DIR, "sitemap.xml");
const BASE_URL = "https://df-script.js.org";

export function generateSitemap(docsPath = DOCS_JSON_PATH, outPath = SITEMAP_PATH) {
  const docs = JSON.parse(fs.readFileSync(docsPath, "utf8"));
  const staticRoutes = [
    { loc: `${BASE_URL}/`, priority: "1.0", changefreq: "weekly" },
    { loc: `${BASE_URL}/about`, priority: "0.8", changefreq: "monthly" },
    { loc: `${BASE_URL}/notebook`, priority: "0.8", changefreq: "weekly" },
    { loc: `${BASE_URL}/llm`, priority: "0.8", changefreq: "monthly" },
    { loc: `${BASE_URL}/support`, priority: "0.5", changefreq: "monthly" },
    { loc: `${BASE_URL}/llms.txt`, priority: "0.9", changefreq: "weekly" },
    { loc: `${BASE_URL}/llms-full.txt`, priority: "0.9", changefreq: "weekly" },
    { loc: `${BASE_URL}/docs.json`, priority: "0.8", changefreq: "weekly" },
  ];

  const seen = new Set();
  const docRoutes = [];
  for (const entry of Object.values(docs.functions)) {
    if (!entry || entry.visibility !== "public" || !entry.url || seen.has(entry.url)) continue;
    seen.add(entry.url);
    docRoutes.push({ loc: entry.url, priority: "0.7", changefreq: "weekly" });
  }

  const allRoutes = [...staticRoutes, ...docRoutes];
  const lastmod = new Date().toISOString().split("T")[0];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allRoutes
  .map(
    (r) => `  <url>
    <loc>${r.loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;

  fs.writeFileSync(outPath, xml, "utf8");
  console.log(`Generated sitemap.xml with ${allRoutes.length} URLs (${docRoutes.length} docs) at ${outPath}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  generateSitemap();
}
