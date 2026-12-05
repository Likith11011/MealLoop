import fs from "node:fs";
import path from "node:path";

const src = path.join(process.cwd(), "src", "lib", "images.json");
const out = path.join(process.cwd(), "IMAGE_CREDITS.md");
const data = fs.existsSync(src) ? JSON.parse(fs.readFileSync(src, "utf8")) : {};
const esc = (s) => String(s).replace(/\|/g, "\\|").replace(/\n/g, " ");

const rows = Object.entries(data)
  .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
  .map(([id, v]) => `| ${id} | ${esc(v.title)} | ${esc(v.credit)} | ${esc(v.license)} | [Commons page](${v.page}) |`);

const md = [
  "# Image credits",
  "",
  "Food photos in MealLoop come from Wikimedia Commons under open licences (CC BY, CC BY-SA, CC0 or public domain).",
  "Photos are illustrative and are not pictures of the fictional demo restaurants' dishes.",
  "Files may have been resized to 640px wide.",
  "",
  rows.length ? "| Meal ID | File | Author | Licence | Source |\n|---|---|---|---|---|\n" + rows.join("\n") : "_No photos downloaded yet. Run `npm run images`, then `npm run credits`._",
  "",
].join("\n");

fs.writeFileSync(out, md);
console.log(`Wrote IMAGE_CREDITS.md (${rows.length} images)`);