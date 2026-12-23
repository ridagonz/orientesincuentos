"use client";
import Link from "next/link";
import { useState } from "react";
import { Pause, Play } from "lucide-react";

export function Ticker({ items }: { items: { slug: string; title: string }[] }) {
  const [stop, setStop] = useState(false);
  const chars = items.reduce((n, i) => n + i.title.length + 6, 0);
  // Se repite hasta llenar pantallas anchas para que la cinta no deje huecos
  const repeat = Math.max(1, Math.ceil(260 / chars));
  const run = (hidden: boolean) => (
    <ul className="flex shrink-0" aria-hidden={hidden || undefined}>
      {Array.from({ length: repeat }, (_, r) => items.map((i) => (
        <li key={`${r}-${i.slug}`} aria-hidden={r > 0 || undefined} className="flex items-center whitespace-nowrap text-[0.9375rem] font-bold">
          <Link href={`/noticia/${i.slug}`} tabIndex={hidden || r > 0 ? -1 : undefined} className="px-5 py-2.5 hover:underline">{i.title}</Link>
          <span aria-hidden className="size-2 rotate-45 bg-noche" />
        </li>
      )))}
    </ul>
  );
  return (
    <section aria-label="Última hora" className="flex items-stretch bg-sol text-noche" data-testid="ultima-hora">
      <h2 className="flex shrink-0 items-center bg-noche px-4 text-[0.9375rem] font-extrabold text-white sm:px-6">Última hora</h2>
      <div className="cinta-marco sin-barra flex-1 overflow-hidden">
        <div className="cinta" data-pausa={stop} style={{ "--dur": `${Math.max(22, chars * repeat * 0.13)}s` } as React.CSSProperties}>{run(false)}{run(true)}</div>
      </div>
      <button type="button" onClick={() => setStop(!stop)} aria-label={stop ? "Reanudar la franja de última hora" : "Detener la franja de última hora"} className="grid w-11 shrink-0 place-items-center bg-noche text-white motion-reduce:hidden">{stop ? <Play size={17} /> : <Pause size={17} />}</button>
    </section>
  );
}
