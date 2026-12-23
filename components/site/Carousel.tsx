"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { Card } from "@/lib/types";
import { fmtDateTime } from "@/lib/format";
import { articleHref, Flags, Horizonte } from "./Cards";

const MQ = "(prefers-reduced-motion: reduce)";
const useReducedMotion = () =>
  useSyncExternalStore(
    (cb) => { const m = matchMedia(MQ); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
    () => matchMedia(MQ).matches, () => false);

export function Carousel({ items }: { items: Card[] }) {
  const [index, setIndex] = useState(0);
  const [stopped, setStopped] = useState(false);  // botón de pausa
  const [hold, setHold] = useState(false);        // cursor o foco encima
  const reduced = useReducedMotion();
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const n = items.length;
  const go = useCallback((i: number) => setIndex((i + n) % n), [n]);
  const paused = stopped || hold;
  const auto = n > 1 && !reduced;

  if (!n) return null;
  return (
    <section aria-roledescription="carrusel" aria-label="Noticias principales" data-testid="carrusel"
      onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
      onFocus={(e) => { if (e.target.matches(":focus-visible")) setHold(true); }} onBlur={() => setHold(false)}
      onKeyDown={(e) => { if (e.key === "ArrowLeft") go(index - 1); if (e.key === "ArrowRight") go(index + 1); }}
      className="en-negro flex h-full flex-col bg-noche">
      <div className="relative grid flex-1 touch-pan-y"
        onTouchStart={(e) => { start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; swiped.current = false; }}
        onTouchEnd={(e) => {
          if (!start.current) return;
          const dx = e.changedTouches[0].clientX - start.current.x, dy = e.changedTouches[0].clientY - start.current.y;
          start.current = null;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) { swiped.current = true; go(index + (dx < 0 ? 1 : -1)); }
        }}
        onClickCapture={(e) => { if (swiped.current) { e.preventDefault(); swiped.current = false; } }}>
        {items.map((a, i) => (
          <article key={a.id} data-activa={i === index} aria-hidden={i !== index} inert={i !== index}
            aria-roledescription="lámina" aria-label={`${i + 1} de ${n}`}
            className="lamina relative col-start-1 row-start-1 flex flex-col md:min-h-[33rem]">
            <Link href={articleHref(a)} tabIndex={-1} aria-hidden="true" className="relative block aspect-[4/3] overflow-hidden bg-noche xs:aspect-[16/10] md:aspect-auto md:min-h-[17rem] md:flex-1">
              {a.cover_url
                ? <Image src={a.cover_url} alt={a.cover_alt} fill sizes="(max-width: 1024px) 100vw, 860px" preload={i === 0} fetchPriority={i === 0 ? "high" : "low"} loading={i === 0 ? undefined : "lazy"} className="object-cover" />
                : <Horizonte a={a} floor={false} />}
            </Link>
            {/* La foto queda limpia; el titular va sobre fondo sólido para leerse siempre */}
            <div className="relative flex-1 bg-noche px-4 pb-5 text-white md:flex-none md:px-7 md:pb-6">
              <div className="-mt-[1.95rem] flex flex-nowrap items-end gap-x-4 text-sm">
                {a.category && <Link href={`/${a.category.slug}`} className="sello text-base hover:underline">{a.category.name}</Link>}
                </div>
              <p className="pt-4 text-sm text-white/80">{(a.city || a.department) && <span className="mr-2.5 font-bold text-marca">{a.city || a.department}</span>}<time dateTime={a.published_at}>{fmtDateTime(a.published_at)}</time></p>
              <h2 className="titular mt-2 text-[1.95rem] md:text-[2.6rem]"><Link href={articleHref(a)} className="enlace">{a.title}</Link></h2>
              {a.subtitle && <p className="mt-2.5 line-clamp-3 max-w-[64ch] font-serif text-[1.0625rem] leading-snug text-white/90 md:line-clamp-2">{a.subtitle}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1"><Link href={articleHref(a)} className="text-[0.9375rem] font-bold underline decoration-marca decoration-[3px] underline-offset-4">Leer la noticia</Link><Flags a={a} dark /></div>
            </div>
          </article>
        ))}
      </div>
      {n > 1 && (
        <div className="flex h-12 items-stretch border-t border-white/20 text-white">
          <button type="button" onClick={() => go(index - 1)} aria-label="Noticia anterior" className="grid w-12 place-items-center hover:bg-marca hover:text-noche"><ChevronLeft /></button>
          <div className="flex flex-1 items-center gap-1.5 px-2">
            {items.map((a, i) => (
              <button key={a.id} type="button" onClick={() => go(i)} aria-label={`Ir a la noticia ${i + 1}: ${a.title}`} aria-current={i === index}
                className="group relative h-8 flex-1">
                <span className="absolute inset-x-0 bottom-0 h-1.5 overflow-hidden bg-white/25 group-hover:bg-white/50">
                  {i === index && (
                    <span key={`${index}-${auto}`} data-corre={auto} data-pausa={paused} onAnimationEnd={() => go(index + 1)}
                      className={`avance absolute inset-0 bg-marca ${auto ? "" : "!scale-x-100"}`} />
                  )}
                </span>
                <span className={`relative text-[0.9375rem] font-extrabold tabular-nums ${i === index ? "text-marca" : ""}`}>{i + 1}</span>
              </button>
            ))}
          </div>
          {!reduced && (
            <button type="button" onClick={() => setStopped(!stopped)} aria-label={stopped ? "Reanudar la rotación" : "Pausar la rotación"} data-testid="pausa-carrusel" className="grid w-12 place-items-center hover:bg-marca hover:text-noche">
              {stopped ? <Play size={20} /> : <Pause size={20} />}
            </button>
          )}
          <button type="button" onClick={() => go(index + 1)} aria-label="Noticia siguiente" className="grid w-12 place-items-center hover:bg-marca hover:text-noche"><ChevronRight /></button>
        </div>
      )}
    </section>
  );
}
