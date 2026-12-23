// Convierte el CSV de publicaciones de Meta Business Suite en noticias. Sin acceso a red ni a la base.
const EMOJI = /[\p{Extended_Pictographic}\p{Regional_Indicator}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D\u20E3]/gu;
const RESIDUE = /chatgpt|contentReference|oaicite|consult[ée] el artículo completo/i;
const TAG_LINE = /^(#[\p{L}\p{N}_]+\s*)+$/u;
const LIST = /^(?:[-•*▪]\s+|[✅🔹🔸▪]\uFE0F?\s*)/u;
const SMALL = new Set("a al ante con contra de del desde e el en entre la las lo los o para por que se sin su sus un una y".split(" "));
const TAGS = {
  sintantapaja: null, nodépapaya: null, eviteestafas: null, vacacionesseguras: null,
  minigualdad: "Ministerio de Igualdad", copabetplay: "Copa BetPlay", masterchefcelebrity: "MasterChef Celebrity", transmilenio: "TransMilenio",
  leyderescate: "Ley de Rescate Fiscal", noalapólvora: "Pólvora", karolg: "Karol G", grupogelsa: "Grupo Gelsa",
};

/** CSV con comillas, comas y saltos de línea dentro de los campos. */
export function parseCsv(text) {
  const rows = []; let row = [], cell = "", quoted = false;
  const s = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quoted) { if (c !== '"') cell += c; else if (s[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
    else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows;
  return body.filter((r) => r.length > 1).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])));
}

/** Meta exporta "MM/DD/AAAA HH:mm" en hora del Pacífico. */
export function toUtc(value, zone = "America/Los_Angeles") {
  const m = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4}) (\d{1,2}):(\d{2})$/);
  if (!m) throw new Error(`Fecha no reconocida: ${value}`);
  const [, mo, d, y, h, mi] = m.map(Number), wall = Date.UTC(y, mo - 1, d, h, mi);
  const fmt = new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" });
  const offset = (t) => { const p = Object.fromEntries(fmt.formatToParts(t).map((x) => [x.type, Number(x.value)])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - t; };
  return new Date(wall - offset(wall - offset(wall))).toISOString();
}

const WORD = /[\p{L}\p{N}]+/gu;
const isUpper = (s) => /\p{L}/u.test(s) && s === s.toUpperCase();

/** Pasa un titular en mayúsculas a mayúscula normal, usando el propio texto para reconocer nombres y siglas. */
export function sentenceCase(title, body = "") {
  const seen = new Map();
  for (const m of body.matchAll(WORD)) {
    const before = body.slice(0, m.index).trimEnd(), start = !before || /[.:!?\n]$/.test(before);
    const k = m[0].toLowerCase(), form = m[0], list = seen.get(k) ?? [];
    if (!start || (form.length > 1 && isUpper(form))) list.push(form);
    else if (!seen.has(k)) list.push("");
    seen.set(k, list);
  }
  const out = title.toLowerCase().replace(WORD, (w) => {
    if (SMALL.has(w)) return w;
    const forms = (seen.get(w) ?? []).filter(Boolean);
    return forms.length && forms.every((f) => f !== f.toLowerCase()) ? forms[0] : w;
  });
  return out.replace(/^([^\p{L}\p{N}]*)(\p{L})/u, (_, a, b) => a + b.toUpperCase()).replace(/([?!]\s+[¿¡“]?)(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
}

export function tagName(raw) {
  const t = raw.replace(/^#/, ""), k = t.toLowerCase();
  if (k in TAGS) return TAGS[k];
  if (isUpper(t)) return t;
  const words = t.replace(/(\p{Ll})(\p{Lu})/gu, "$1 $2").split(" ");
  return words.map((w, i) => (i && SMALL.has(w.toLowerCase()) ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1))).join(" ");
}

const plain = (s) => s.replace(EMOJI, "").replace(/\s+/g, " ").replace(/ ([.,;:])/g, "$1").trim();
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** Una fila del CSV en una noticia, o el motivo para omitirla. */
export function noteFromPost(row) {
  const id = row["Identificador de la publicación"], text = (row["Título"] || row["Descripción"] || "").trim();
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return { id, reason: "sin texto" };
  if (lines.length === 1) return { id, reason: "aviso de perfil o texto de una sola línea" };
  const warnings = [], tags = [], sources = [], blocks = [];
  const prose = lines.slice(1).map(plain).filter((l) => !isUpper(l)).join("\n"); // los subtítulos en mayúsculas no enseñan nombres
  for (const line of lines.slice(1)) {
    if (RESIDUE.test(line)) { warnings.push(`Se quitó un residuo: "${line}"`); continue; }
    if (TAG_LINE.test(line)) { for (const t of line.match(/#[\p{L}\p{N}_]+/gu)) { const n = tagName(t); if (n && !tags.includes(n)) tags.push(n); } continue; }
    if (LIST.test(line)) { const item = plain(line.replace(LIST, "")); const last = blocks.at(-1); if (last?.items) last.items.push(item); else blocks.push({ items: [item] }); continue; }
    const p = plain(line), bold = p.match(/^\*\*(.+)\*\*$/)?.[1];
    if (!p) continue;
    if (bold || (isUpper(p) && p.length > 8)) { blocks.push({ h: (bold ?? sentenceCase(p, prose)).replace(/:$/, "") }); continue; }
    if (/^¿[^?]+\?(\s*Cuéntenos[^.]*\.)?$/.test(p)) continue;
    const source = p.match(/^Fuente:\s*(.+?)\.?$/)?.[1];
    if (source) { sources.push({ title: source, url: "" }); continue; }
    blocks.push({ p: p.replaceAll("**", "") });
  }
  const lead = blocks[0]?.p && blocks[0].p.length <= 500 ? blocks.shift().p : "";
  const raw = plain(lines[0]).replace(/^(EDITORIAL|PRIMICIA)\s*\|\s*/, "");
  const link = row["Enlace permanente"], video = row["Tipo de publicación"] === "Videos" && /\/(reel|videos)\//.test(link);
  return { id, note: {
    external_id: `facebook:${id}`, title: isUpper(raw.replace(/\d|\bx\b/g, "")) ? sentenceCase(raw, prose) : raw, subtitle: lead,
    body_html: blocks.map((b) => (b.items ? `<ul>${b.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : b.h ? `<h2>${esc(b.h)}</h2>` : `<p>${esc(b.p)}</p>`)).join(""),
    tags, sources, published_at: toUtc(row["Hora de publicación"]), video_url: video ? link : null, video_vertical: video && link.includes("/reel/"), warnings,
  } };
}
