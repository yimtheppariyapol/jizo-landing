#!/usr/bin/env node
// check-svg-text.mjs — catch inline-SVG text that spills out of the canvas or runs through a box.
//
// Why (Yim, 2026-07-24): SVG <text> does not wrap. A Thai sentence that reads fine in the source
// renders straight across a neighbouring box, and the page still builds, still deploys, still
// returns 200. The failure is only visible to a human looking at the picture — which is exactly
// the kind of defect that ships. This checks the geometry instead of trusting the eye.
//
// Usage: node scripts/check-svg-text.mjs [file.astro ...]      (default: every .astro under src/)
// Exit 0 = clean, 1 = issues found (printed with the offending text).
//
// The width model is an estimate (no font metrics available headless), tuned for IBM Plex Sans Thai
// at the sizes used in the books. It is deliberately slightly generous: a false positive costs a
// glance, a false negative ships a broken diagram.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const CHAR_W = (ch) => {
  const o = ch.codePointAt(0);
  if (o >= 0x0e00 && o <= 0x0e7f) return 0.58;  // Thai
  if (ch === " ") return 0.28;
  if (o < 128) return 0.55;                      // Latin/digits
  return 0.9;                                    // emoji and the rest
};
const widthOf = (txt, fs) => [...txt].reduce((w, ch) => w + CHAR_W(ch), 0) * fs;

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (p.endsWith(".astro")) out.push(p);
  }
  return out;
}

const files = process.argv.slice(2).length ? process.argv.slice(2) : walk("src");
let issues = 0;

for (const file of files) {
  const src = readFileSync(file, "utf8");
  const svgs = [...src.matchAll(/<svg[^>]*viewBox="([^"]+)"[^>]*>([\s\S]*?)<\/svg>/g)];
  svgs.forEach(([, vb, body], i) => {
    const [x0, y0, vw, vh] = vb.trim().split(/\s+/).map(Number);
    const fsMap = {};
    for (const m of body.matchAll(/\.([A-Za-z0-9_]+)\s*\{([^}]*)\}/g)) {
      const fs = /font-size:\s*([\d.]+)px/.exec(m[2]);
      if (fs) fsMap[m[1]] = Number(fs[1]);
    }
    const rects = [...body.matchAll(/<rect[^>]*x="([-\d.]+)"[^>]*y="([-\d.]+)"[^>]*width="([\d.]+)"[^>]*height="([\d.]+)"/g)]
      .map((m) => m.slice(1, 5).map(Number));

    for (const m of body.matchAll(/<text([^>]*)>([^<]*)<\/text>/g)) {
      const [, attrs, txt] = m;
      if (!txt.trim()) continue;
      const cls = (/class="([^"]+)"/.exec(attrs) || [, ""])[1].split(/\s+/)[0];
      const fs = Number((/font-size="([\d.]+)"/.exec(attrs) || [])[1]) || fsMap[cls] || 13;
      const x = Number((/\bx="([-\d.]+)"/.exec(attrs) || [, 0])[1]);
      const y = Number((/\by="([-\d.]+)"/.exec(attrs) || [, 0])[1]);
      const anchor = (/text-anchor="(\w+)"/.exec(attrs) || [, "start"])[1];
      const w = widthOf(txt, fs);
      const left = x - (anchor === "middle" ? w / 2 : anchor === "end" ? w : 0);
      const right = left + w;
      const where = `${file} svg#${i + 1}`;

      if (right > vw - 2 || left < x0 - 2) {
        console.log(`SPILL   ${where}: x[${left.toFixed(0)},${right.toFixed(0)}] canvas=${vw} :: ${txt.slice(0, 60)}`);
        issues++;
        continue;
      }
      if (y > vh - 1) {
        console.log(`BELOW   ${where}: y=${y} canvas-h=${vh} :: ${txt.slice(0, 60)}`);
        issues++;
        continue;
      }
      for (const [rx, ry, rw, rh] of rects) {
        const overlaps = right > rx + 3 && left < rx + rw - 3 && y - fs < ry + rh - 3 && y + 2 > ry + 3;
        const contained = left >= rx && right <= rx + rw;
        if (overlaps && !contained) {
          console.log(`THROUGH ${where}: runs through rect(${rx},${ry},${rw}x${rh}) :: ${txt.slice(0, 60)}`);
          issues++;
          break;
        }
      }
    }
  });
}

if (issues) {
  console.log(`\n${issues} SVG text issue(s). SVG text does not wrap: split the line, shrink the font, or widen the box.`);
  process.exit(1);
}
console.log(`svg text: clean (${files.length} file(s) checked)`);
