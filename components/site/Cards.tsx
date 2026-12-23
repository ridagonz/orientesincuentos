import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import type { Card } from "@/lib/types";
import { fmtShort, hourOf } from "@/lib/format";

export const articleHref = (a: { slug: string }) => `/noticia/${a.slug}`;

/** Cielo y sol según la hora de publicación en Colombia: [desde, cielo, sol]. */
const CIELOS: [number, string, string][] = [[0, "#6b1a0d", "#f5a03a"], [6, "#f7b95c", "#fff1c4"], [10, "#fdd76b", "#ffffff"], [15, "#ee8a2c", "#fdeb88"], [18, "#c4471a", "#fdd76b"], [20, "#6b1a0d", "#f5a03a"]];

/** Portada tipográfica para noticias sin foto. `floor` apagado deja el sol sobre el bloque siguiente; `tall` es para video vertical. */
export function Horizonte({ a, floor = true, tall = false }: { a: Pick<Card, "published_at" | "city" | "department" | "category">; floor?: boolean; tall?: boolean }) {
  const h = hourOf(a.published_at), day = Math.min(1, Math.max(0, (h - 6) / 12));
  const [, cielo, disco] = CIELOS.findLast(([from]) => h >= from)!;
  const label = a.city || a.department || a.category?.name || "";
  const suelo = floor ? (tall ? 24 : 36) : 0;
  // En vertical el sol va arriba, para que no lo tape el botón de reproducir
  const y = tall ? 70 + Math.sin(day * Math.PI) * 14 : suelo + Math.sin(day * Math.PI) * (floor ? 34 : 58);
  const style = { "--cielo": cielo, "--disco": disco, "--x": `${16 + day * 68}%`, "--y": `${y}%`, "--suelo": `${suelo}%`, "--letra": `${Math.min(15, 88 / (Math.max(label.length, 1) * 0.47)).toFixed(1)}cqw` } as React.CSSProperties;
  return <div aria-hidden className="horizonte" style={style}><span className="horizonte-sol" />{floor && <span className="horizonte-suelo">{label}</span>}</div>;
}

export function Cover({ a, sizes, ratio = "aspect-[16/10]", priority = false, floor = true }: { a: Card; sizes: string; ratio?: string; priority?: boolean; floor?: boolean }) {
  return (
    <div className={`relative overflow-hidden ${a.cover_url ? "bg-linea" : "bg-noche"} ${ratio}`}>
      {a.cover_url ? (
        <Image src={a.cover_url} alt={a.cover_alt} fill sizes={sizes} preload={priority} fetchPriority={priority ? "high" : undefined} className="object-cover" />
      ) : (
        <Horizonte a={a} floor={floor} />
      )}
      {a.video_url && (
        <span className="absolute right-0 top-0 grid size-10 place-items-center bg-marca text-noche"><Play size={18} fill="currentColor" aria-label="Incluye video" /></span>
      )}
    </div>
  );
}

/** Avisos que el lector debe ver siempre: pauta y contenido de demostración. */
export function Flags({ a, dark = false }: { a: Pick<Card, "is_demo" | "is_sponsored" | "sponsor_name">; dark?: boolean }) {
  if (!a.is_demo && !a.is_sponsored) return null;
  return (
    <span className="flex flex-wrap gap-x-3 text-[0.8125rem] font-semibold">
      {a.is_sponsored && <span className={dark ? "text-white" : "text-ambar"}>Contenido patrocinado{a.sponsor_name ? ` por ${a.sponsor_name}` : ""}</span>}
      {a.is_demo && <span className={dark ? "text-white/75" : "text-gris"}>Contenido de demostración</span>}
    </span>
  );
}

export function Meta({ a, dark = false, category = true }: { a: Card; dark?: boolean; category?: boolean }) {
  const place = a.city || a.department;
  return (
    <p className={`flex flex-wrap items-baseline gap-x-2.5 text-sm ${dark ? "text-white/75" : "text-gris"}`}>
      {category && a.category && <Link href={`/${a.category.slug}`} className={`font-bold ${dark ? "text-white" : "text-marca-texto"} hover:underline`}>{a.category.name}</Link>}
      {!category && place && <span className="font-semibold">{place}</span>}
      <time dateTime={a.published_at} suppressHydrationWarning>{fmtShort(a.published_at)}</time>
    </p>
  );
}

const SIZE = {
  xl: "text-[1.75rem] md:text-[2.4rem] titular",
  lg: "text-2xl md:text-[1.75rem] titular",
  md: "text-xl titular-sm",
  sm: "text-[1.0625rem] titular-sm",
};
export function Headline({ a, size = "md", as: H = "h3" }: { a: Card; size?: keyof typeof SIZE; as?: "h2" | "h3" }) {
  return <H className={SIZE[size]}><Link href={articleHref(a)} className="enlace">{a.title}</Link></H>;
}

/** Foto arriba, texto abajo. */
export function StackCard({ a, size = "md", sizes, summary = false, category = false, ratio, dark = false }: {
  a: Card; size?: keyof typeof SIZE; sizes: string; summary?: boolean; category?: boolean; ratio?: string; dark?: boolean;
}) {
  return (
    <article className="flex flex-col gap-2.5">
      <Link href={articleHref(a)} tabIndex={-1} aria-hidden="true"><Cover a={a} sizes={sizes} ratio={ratio} /></Link>
      <Meta a={a} category={category} dark={dark} />
      <Headline a={a} size={size} />
      {summary && a.subtitle && <p className={`font-serif text-[1.0625rem] leading-snug ${dark ? "text-white/80" : "text-gris"}`}>{a.subtitle}</p>}
      <Flags a={a} dark={dark} />
    </article>
  );
}

/** Apertura de sección: en computador el titular va junto a la foto para verse sin bajar. */
export function LeadCard({ a, category = false }: { a: Card; category?: boolean }) {
  return (
    <article className="grid items-center gap-x-10 gap-y-3 lg:grid-cols-[1.5fr_1fr]">
      <Link href={articleHref(a)} tabIndex={-1} aria-hidden="true"><Cover a={a} sizes="(max-width: 1024px) 100vw, 740px" priority /></Link>
      <div className="flex flex-col gap-3">
        <Meta a={a} category={category} /><Headline a={a} size="xl" as="h2" />
        {a.subtitle && <p className="font-serif text-[1.0625rem] leading-snug text-gris lg:text-xl lg:leading-snug">{a.subtitle}</p>}
        <Flags a={a} />
      </div>
    </article>
  );
}

/** Texto con foto pequeña al lado. */
export function RowCard({ a, category = true, summary = false }: { a: Card; category?: boolean; summary?: boolean }) {
  return (
    <article className="grid grid-cols-[1fr_7rem] gap-4 sm:grid-cols-[11rem_1fr]">
      <Link href={articleHref(a)} tabIndex={-1} aria-hidden="true" className="order-2 sm:order-none"><Cover a={a} sizes="(max-width: 640px) 112px, 176px" ratio="aspect-square sm:aspect-[16/11]" /></Link>
      <div className="flex flex-col gap-1.5">
        <Meta a={a} category={category} />
        <Headline a={a} size="md" />
        {summary && a.subtitle && <p className="hidden font-serif leading-snug text-gris md:line-clamp-2">{a.subtitle}</p>}
        <Flags a={a} />
      </div>
    </article>
  );
}

export function TextItem({ a, category = true }: { a: Card; category?: boolean }) {
  return <article className="flex flex-col gap-1.5"><Meta a={a} category={category} /><Headline a={a} size="sm" /><Flags a={a} /></article>;
}

export function SectionTitle({ children, href, dark = false, id }: { children: React.ReactNode; href?: string; dark?: boolean; id?: string }) {
  return (
    <div className={`relative mb-6 mt-5 flex items-end justify-between gap-4 border-t-4 pt-3.5 amanece ${dark ? "border-white/25" : "border-noche"}`}>
      <h2 id={id} className={`seccion-titulo ${dark ? "text-white" : "text-noche"}`}>{href ? <Link href={href}>{children}</Link> : children}</h2>
      {href && <Link href={href} className={`shrink-0 text-sm font-semibold underline decoration-marca decoration-2 underline-offset-4 ${dark ? "text-white" : ""}`}>Ver todo<span className="sr-only"> sobre {children}</span></Link>}
    </div>
  );
}
