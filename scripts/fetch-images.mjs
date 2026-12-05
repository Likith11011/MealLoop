import fs from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), "public", "images", "meals");
const DATA = path.join(process.cwd(), "src", "lib", "images.json");
const UA = "MealLoopPrototype/0.1 (competition prototype; replace-with-your-email@example.com)";
const API = "https://commons.wikimedia.org/w/api.php";
const OK_LICENSE = /^(cc[ -]by|cc0|public domain|pd)/i;
const BAD_TITLE = /\b(map|logo|menu|flag|stamp|diagram|poster|painting|drawing|icon)\b/i;

const TERMS = {
  m1: "rajma chawal", m2: "paneer butter masala", m3: "chicken curry rice", m4: "egg bhurji",
  m5: "quinoa bowl", m6: "paneer salad", m7: "sprouts salad", m8: "grilled chicken rice bowl",
  m9: "sambar rice", m10: "masala dosa", m11: "idli vada", m12: "lemon rice",
  m13: "Indian vegetarian thali", m14: "paneer thali", m15: "chicken thali", m16: "dal tadka",
  m17: "soya chunks curry",   m18: "paneer tikka|tandoori paneer|paneer kebab", m19: "egg white omelette", m20: "chicken tikka|chicken tikka masala|tandoori chicken",
  m21: "kathi roll", m22: "chana masala|chole|chickpea curry", m23: "egg fried rice", m24: "butter chicken",
};
const PINNED = {};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const strip = (s = "") => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

async function api(params) {
  const q = new URLSearchParams({
    action: "query", format: "json", prop: "imageinfo",
    iiprop: "url|mime|size|extmetadata", iiurlwidth: "640", ...params,
  });
  const res = await fetch(`${API}?${q}`, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`API ${res.status}`);
  const j = await res.json();
  return Object.values(j.query?.pages ?? {}).sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
}

function usable(p) {
  const ii = p.imageinfo?.[0];
  if (!ii || ii.mime !== "image/jpeg" || ii.width < 640 || BAD_TITLE.test(p.title)) return null;
  const lic = ii.extmetadata?.LicenseShortName?.value || "";
  if (!OK_LICENSE.test(lic)) return null;
  return { title: p.title, ii, lic };
}

async function candidates(id) {
  if (PINNED[id]) return (await api({ titles: PINNED[id] })).map(usable).filter(Boolean);
  for (const term of TERMS[id].split("|")) {
    const pages = await api({
      generator: "search", gsrnamespace: "6", gsrlimit: "20",
      gsrsearch: `${term.trim()} filetype:bitmap`,
    });
    const ok = pages.map(usable).filter(Boolean);
    if (ok.length) return ok;
    await sleep(500);
  }
  return [];
}

const args = process.argv.slice(2);
const only = new Map(args.map((a) => { const [id, n] = a.split(":"); return [id, Number(n || 1)]; }));
const ids = only.size ? [...only.keys()] : Object.keys(TERMS);

fs.mkdirSync(OUT, { recursive: true });
const data = fs.existsSync(DATA) ? JSON.parse(fs.readFileSync(DATA, "utf8")) : {};

for (const id of ids) {
  try {
    const list = await candidates(id);
    const pick = list[(only.get(id) || 1) - 1];
    if (!pick) { console.log(`${id}: no usable open-licensed image for "${TERMS[id]}"`); continue; }
    const ii = pick.ii;
    const img = await fetch(ii.thumburl || ii.url, { headers: { "User-Agent": UA } });
    if (!img.ok) throw new Error(`download ${img.status}`);
    fs.writeFileSync(path.join(OUT, `${id}.jpg`), Buffer.from(await img.arrayBuffer()));
    const m = ii.extmetadata || {};
    data[id] = {
      src: `/images/meals/${id}.jpg`,
      title: pick.title.replace(/^File:/, ""),
      credit: strip(m.Artist?.value) || "Unknown author",
      license: pick.lic,
      page: ii.descriptionurl,
    };
    console.log(`${id}: ${data[id].title}  [${pick.lic}]`);
  } catch (e) {
    console.log(`${id}: failed (${e.message})`);
  }
  await sleep(800);
}

fs.writeFileSync(DATA, JSON.stringify(data, null, 2));
console.log("Done. Check each image in the app. To take the next candidate for a meal: node scripts/fetch-images.mjs m10:2");