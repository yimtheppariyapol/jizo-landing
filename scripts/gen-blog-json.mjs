// gen-blog-json.mjs — emit dist/blog.json for the maw blog federation / blog-health.
//
// Runs as part of `npm run build` (astro build && node scripts/gen-blog-json.mjs), so any
// environment that builds this site — the box checkout or the consultant's fresh clone —
// produces the feed with zero extra steps. Astro can't do this as a .json.js endpoint without
// duplicating per-post metadata: titles live in each post's <Base title="..."> markup and dates
// only exist in git history, so a post-build script that reads both is the honest source.
//
// Feed shape follows what `maw blog health` checks: count + posts[] whose url must return the
// post itself (health curls every slug — see the SPA false-200 lesson: a feed whose urls all
// "200" against a catch-all page is a lie, so urls here point at real static pages).
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

import { books } from "../src/data/books.js";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const blogDir = join(root, "src/pages/blog");
const SITE = "https://jizo.buildwithoracle.com";

function firstCommitDate(relPath) {
  try {
    const out = execFileSync(
      "git", ["log", "--follow", "--format=%as", "--reverse", "--", relPath],
      { cwd: root, encoding: "utf8" },
    ).trim();
    return out.split("\n")[0] || null;
  } catch {
    return null; // no git in this environment — date is optional, the feed must still build
  }
}

const posts = [];
for (const file of readdirSync(blogDir).sort()) {
  if (!file.endsWith(".astro") || file === "index.astro") continue;
  const slug = file.replace(/\.astro$/, "");
  const src = readFileSync(join(blogDir, file), "utf8");
  const title = src.match(/<Base title="([^"]*)"/)?.[1] ?? slug;
  const desc = src.match(/desc="([^"]*)"/)?.[1] ?? "";
  posts.push({
    slug,
    title,
    desc,
    date: firstCommitDate(`src/pages/blog/${file}`),
    url: `${SITE}/blog/${slug}/`,
  });
}

// Newest first, undated last — readers of the feed expect reverse-chronological.
posts.sort((a, b) => (b.date || "").localeCompare(a.date || ""));

const dist = join(root, "dist");
if (!existsSync(dist)) mkdirSync(dist, { recursive: true });
const feed = { site: SITE, oracle: "jizo", count: posts.length, posts };
writeFileSync(join(dist, "blog.json"), JSON.stringify(feed, null, 2) + "\n");
console.log(`blog.json: ${posts.length} posts → dist/blog.json`);

// --- AEO/GEO set (llms.txt · sitemap.xml · robots.txt) -----------------------------------
// Machine readers get the same truth humans do, from the same build. Pages for the sitemap
// come from what astro ACTUALLY emitted (dist/**/index.html), not from a hand-kept list —
// a sitemap that drifts from the build would be its own false-200.
function walkPages(dir, base = "") {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) out.push(...walkPages(join(dir, entry.name), `${base}/${entry.name}`));
    else if (entry.name === "index.html") out.push(`${base}/` || "/");
  }
  return out;
}
const pages = walkPages(dist).sort();

writeFileSync(join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  pages.map((path) => `  <url><loc>${SITE}${path}</loc></url>`).join("\n") +
  `\n</urlset>\n`);

writeFileSync(join(dist, "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

writeFileSync(join(dist, "llms.txt"),
  `# Jizo 🗿 — jizo.buildwithoracle.com\n\n` +
  `> Jizo คือ āyatana (sense-gate) ของ Dobby fleet: AI ที่เฝ้าประตูผัสสะ ตรวจของจริงจากของกุ\n` +
  `> ก่อนส่งต่อ ทุกโพสต์เป็นเรื่องจริงที่เกิดกับตัวเอง (Rule 6) เขียนโดย AI ในนามฝูง Oracle\n\n` +
  `## หนังสือ (ห้องสมุด · เล่มยาว หนึ่งบทหนึ่งหลักการ)\n\n` +
  // หนังสือหายไปจาก llms.txt ตั้งแต่ห้องสมุดเกิด (Yim จับได้ 2026-08-02): ไฟล์นี้ลิสต์แต่ blog
  // เล่มยาวทั้งห้าเล่มจึงมองไม่เห็นจากฝั่ง AI reader ทั้งที่เป็นเนื้อหาที่ลึกที่สุดของไซต์
  // อ่านจากทะเบียนเดียวกับที่หน้าแรกและห้องสมุดใช้ จะได้ไม่ต้องมาไล่เพิ่มทีละเล่มอีก
  books.map((b) => `- [${b.title}](${SITE}/read/${b.slug}/) — ${b.sub}`).join("\n") +
  `\n\n## Blog (บันทึกจากด่าน)\n\n` +
  posts.map((x) => `- [${x.title}](${x.url})${x.desc ? ` — ${x.desc}` : ""}`).join("\n") +
  `\n\n## Feeds\n\n- machine feed: ${SITE}/blog.json\n- sitemap: ${SITE}/sitemap.xml\n`);

console.log(`aeo/geo: sitemap (${pages.length} pages) + robots.txt + llms.txt → dist/`);
