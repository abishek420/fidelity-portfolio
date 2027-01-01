// Repair the navigation in standalone HTML prototypes after Next copies public/ into out/.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "/fidelity-portfolio";
const prototypes = [
  "universal-asset/demo/index.html",
  "projects/QIIB homepage case study/index.html",
  "projects/viewquest-fnl/viewquest-fnl-live.html",
];
for (const name of prototypes) {
  const path = join("out", name);
  const html = readFileSync(path, "utf8");
  const fixed = html.replace(/(\bhref\s*=\s*["'])(\/(?!\/)[^"'<>]*)(["'])/g, (match, before, url, after) => {
    if (url === base || url.startsWith(base + "/")) return match;
    if (url === "/" || url.startsWith("/?") || url.startsWith("/#")) return before + base + url + after;
    if (url === "/work" || url.startsWith("/work/")) {
      const clean = url.endsWith("/") ? url : url + "/";
      return before + base + clean + after;
    }
    return match;
  });
  writeFileSync(path, fixed);
}

writeFileSync("out/.nojekyll", "");
for (const path of [
  "index.html", "work/index.html", "about/index.html", "contact/index.html",
  "creative/index.html", "work/universal-asset/index.html",
  "work/media-optimizer/index.html", "work/viewquest-fnl/index.html",
  "work/hong-kong-website-revamp/index.html", "work/qiib-digital-banking/index.html",
  "work/xerago-ai-website-revamp/index.html", "resume.pdf", "_next/static",
  ...prototypes,
]) {
  if (!existsSync(join("out", path))) throw new Error("Missing static deployment output: " + path);
}
const home = readFileSync("out/index.html", "utf8");
if (!home.includes(base + "/_next/static/")) throw new Error("Next.js asset prefix missing from exported homepage");
console.log("Verified static pages, Next.js assets, resume, and all three interactive prototypes.");
