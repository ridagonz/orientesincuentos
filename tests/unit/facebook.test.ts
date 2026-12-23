import { describe, expect, it } from "vitest";
import { noteFromPost, parseCsv, sentenceCase, tagName, toUtc } from "@/lib/facebook-csv.mjs";

const row = (t: string, o: Record<string, string> = {}) => ({ "Identificador de la publicación": "1", "Título": t, "Descripción": "", "Hora de publicación": "12/21/2026 20:00", "Tipo de publicación": "Fotos", "Enlace permanente": "https://www.facebook.com/permalink.php?story_fbid=a", ...o });
const note = (t: string, o = {}) => { const r = noteFromPost(row(t, o)); if (!r.note) throw new Error(r.reason); return r.note; };

describe("CSV de Facebook", () => {
  it("lee comillas, comas y saltos de línea dentro de un campo", () =>
    expect(parseCsv('\uFEFFa,b\r\n"x, ""y""\n2",3\r\n')).toEqual([{ a: 'x, "y"\n2', b: "3" }]));
  it("convierte la hora del Pacífico, en invierno y en verano", () => {
    expect(toUtc("12/21/2026 20:00")).toBe("2026-12-22T04:00:00.000Z");
    expect(toUtc("07/01/2026 05:00")).toBe("2026-07-01T12:00:00.000Z");
  });
  it("separa titular, entradilla, cuerpo y etiquetas, sin emojis", () => {
    const n = note("🚨 INCENDIO EN BOGOTÁ\n\nEl fuego empezó en Bogotá. 🔥\n\n🚒 Llegaron 20 bomberos & 3 máquinas.\n\n#Bogotá #SinTantaPaja #LeyDeRescateFiscal");
    expect(n).toMatchObject({ title: "Incendio en Bogotá", subtitle: "El fuego empezó en Bogotá.", body_html: "<p>Llegaron 20 bomberos &amp; 3 máquinas.</p>", tags: ["Bogotá", "Ley de Rescate Fiscal"], external_id: "facebook:1" });
  });
  it("arma listas y subtítulos", () => {
    const n = note("TITULAR DE PRUEBA\n\nEntrada.\n\n🔎 **¿Qué busca?**\n\n✅ Uno.\n✅ Dos.\n\n⚠️ ¡NO DÉ PAPAYA!\n\n- $389.000 millones.\n- 4x1.000: exento.");
    expect(n.body_html).toBe("<h2>¿Qué busca?</h2><ul><li>Uno.</li><li>Dos.</li></ul><h2>¡No dé papaya!</h2><ul><li>$389.000 millones.</li><li>4x1.000: exento.</li></ul>");
  });
  it("quita preguntas a la audiencia y conserva las que cierran un párrafo", () => {
    const n = note("TITULAR DE PRUEBA\n\nEntrada.\n\nBuscarán el trofeo. ¿Quién ganará?\n\n💬 ¿Qué opinan?\n\n🗣️ ¿Ha tenido que esperar? Cuéntenos su experiencia.");
    expect(n.body_html).toBe("<p>Buscarán el trofeo. ¿Quién ganará?</p>");
  });
  it("no deja pasar residuos de un chat de IA y lo informa", () => {
    const n = note("TITULAR DE PRUEBA\n\nEntrada.\n\nCuerpo.\n\n#DANE\n\nConsulté el artículo completoNavegador de ChatGPTCompletado");
    expect(n.body_html).toBe("<p>Cuerpo.</p>"); expect(n.warnings).toHaveLength(1);
  });
  it("lleva la fuente a su campo", () => {
    const n = note("TITULAR DE PRUEBA\n\nEntrada.\n\nFuente: Federación – SIMIT.");
    expect(n.sources).toEqual([{ title: "Federación – SIMIT", url: "" }]); expect(n.body_html).toBe("");
  });
  it("reconoce los reels como video vertical", () =>
    expect(note("TITULAR\n\nEntrada.", { "Tipo de publicación": "Videos", "Enlace permanente": "https://www.facebook.com/reel/123/" })).toMatchObject({ video_url: "https://www.facebook.com/reel/123/", video_vertical: true }));
  it("omite filas sin texto y avisos de perfil", () => {
    expect(noteFromPost(row("")).note).toBeUndefined();
    expect(noteFromPost(row("Oriente Sin Cuentos actualizó su foto de portada.")).note).toBeUndefined();
  });
  it("escapa HTML del CSV", () => expect(note("TITULAR\n\nEntrada.\n\n<script>alert(1)</script>").body_html).not.toContain("<script"));
  it("devuelve mayúsculas a nombres propios y siglas que aparecen en el texto", () =>
    expect(sentenceCase("JEP IMPUTA A PACHECO: EL CASO DE CAQUETÁ", "La JEP llamó a Pacheco. Hechos en Caquetá.")).toBe("JEP imputa a Pacheco: el caso de Caquetá"));
  it("nombra las etiquetas", () => { expect(tagName("#OrdenPúblico")).toBe("Orden Público"); expect(tagName("#JEP")).toBe("JEP"); expect(tagName("#colombia")).toBe("Colombia"); expect(tagName("#SinTantaPaja")).toBeNull(); });
});
