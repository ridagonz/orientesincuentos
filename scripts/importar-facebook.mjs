// npm run importar-facebook -- archivo.csv [ajustes.json] [--simular]
// Carga el CSV de publicaciones de Meta. Lo que ya existe no se toca, así las ediciones del panel se conservan.
// Con ajuste editorial (titular, categoría, lugar) la nota se publica; sin ajuste entra como borrador.
import fs from "node:fs/promises";
import { noteFromPost, parseCsv } from "../lib/facebook-csv.mjs";
import { articleSlug, slugify } from "../lib/slug.ts";
import { db, ok } from "./_db.mjs";

const args = process.argv.slice(2), dry = args.includes("--simular"), [csv, extra] = args.filter((a) => !a.startsWith("--"));
if (!csv) { console.error("Uso: npm run importar-facebook -- archivo.csv [ajustes.json] [--simular]"); process.exit(1); }
const rows = parseCsv(await fs.readFile(csv, "utf8"));
if (!rows[0] || !("Identificador de la publicación" in rows[0])) { console.error("El archivo no parece el CSV de publicaciones de Meta Business Suite en español."); process.exit(1); }
const { notas = {}, carrusel = [] } = extra ? JSON.parse(await fs.readFile(extra, "utf8")) : {};

const cats = Object.fromEntries(ok(await db.from("categories").select("id,slug"), "categorías").map((c) => [c.slug, c.id]));
const parsed = rows.map(noteFromPost), keys = parsed.filter((p) => p.note).map((p) => p.note.external_id);
const have = new Set();
for (let i = 0; i < keys.length; i += 100) ok(await db.from("articles").select("external_id").in("external_id", keys.slice(i, i + 100)), "noticias").forEach((a) => have.add(a.external_id));

const n = { publicadas: 0, borradores: 0, existentes: 0, omitidas: 0 };
for (const { id, note, reason } of parsed) {
  if (!note) { n.omitidas++; console.log(`Omitida ${id}: ${reason}`); continue; }
  if (have.has(note.external_id)) { n.existentes++; continue; }
  const { tags, warnings, ...data } = note, e = notas[id];
  warnings.forEach((w) => console.log(`Revisar "${note.title}": ${w}`));
  if (e && !cats[e.categoria]) { console.error(`La categoría "${e.categoria}" no existe.`); process.exit(1); }
  const title = e?.titular ?? data.title, status = e ? "published" : "draft";
  n[e ? "publicadas" : "borradores"]++;
  if (dry) continue;
  const base = articleSlug(title);
  let slug = base;
  for (let k = 2; ok(await db.from("articles").select("id").eq("slug", slug).maybeSingle(), slug); k++) slug = `${base}-${k}`;
  const saved = ok(await db.from("articles").insert({ ...data, title, slug, status, origin: "api", category_id: e ? cats[e.categoria] : null, department: e?.departamento ?? null, city: e?.ciudad ?? null }).select("id").single(), title);
  if (tags.length) {
    ok(await db.from("tags").upsert(tags.map((name) => ({ name, slug: slugify(name) })), { onConflict: "slug", ignoreDuplicates: true }), "etiquetas");
    const found = ok(await db.from("tags").select("id").in("slug", tags.map(slugify)), "etiquetas");
    ok(await db.from("article_tags").insert(found.map((t) => ({ article_id: saved.id, tag_id: t.id }))), "etiquetas");
  }
}
// El carrusel solo se llena si nadie lo ha organizado en el panel
if (!dry && carrusel.length && !ok(await db.from("carousel_items").select("position"), "carrusel").length) {
  const found = ok(await db.from("articles").select("id,external_id").in("external_id", carrusel.map((i) => `facebook:${i}`)), "carrusel");
  const order = carrusel.map((i) => found.find((a) => a.external_id === `facebook:${i}`)?.id).filter(Boolean);
  if (order.length) ok(await db.from("carousel_items").insert(order.map((article_id, i) => ({ position: i + 1, article_id }))), "carrusel");
}
console.log(`${dry ? "Simulación, no se guardó nada. " : ""}Publicadas: ${n.publicadas}. Borradores: ${n.borradores}. Ya existían: ${n.existentes}. Omitidas: ${n.omitidas}.`);
