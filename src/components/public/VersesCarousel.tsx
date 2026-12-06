"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Cantos } from "@/components/ui/Ornamentos";

/** Versículos sobre missões e o anúncio do evangelho (Almeida Revista e Atualizada). */
const VERSES = [
  {
    text: "Ide, portanto, fazei discípulos de todas as nações, batizando-os em nome do Pai, e do Filho, e do Espírito Santo.",
    ref: "Mateus 28:19",
  },
  {
    text: "Ide por todo o mundo e pregai o evangelho a toda criatura.",
    ref: "Marcos 16:15",
  },
  {
    text: "Mas recebereis poder, ao descer sobre vós o Espírito Santo, e sereis minhas testemunhas tanto em Jerusalém como em toda a Judeia e Samaria e até aos confins da terra.",
    ref: "Atos 1:8",
  },
  {
    text: "E como pregarão, se não forem enviados? Como está escrito: Quão formosos são os pés dos que anunciam coisas boas!",
    ref: "Romanos 10:15",
  },
  {
    text: "Anunciai entre as nações a sua glória, entre todos os povos, as suas maravilhas.",
    ref: "Salmos 96:3",
  },
  {
    text: "A seara, na verdade, é grande, mas os trabalhadores são poucos. Rogai, pois, ao Senhor da seara que mande trabalhadores para a sua seara.",
    ref: "Mateus 9:37-38",
  },
  {
    text: "E será pregado este evangelho do reino por todo o mundo, para testemunho a todas as nações.",
    ref: "Mateus 24:14",
  },
  {
    text: "Pois a terra se encherá do conhecimento da glória do SENHOR, como as águas cobrem o mar.",
    ref: "Habacuque 2:14",
  },
  {
    text: "Depois destas coisas, vi, e eis grande multidão que ninguém podia enumerar, de todas as nações, tribos, povos e línguas, em pé diante do trono e diante do Cordeiro.",
    ref: "Apocalipse 7:9",
  },
];

const INTERVAL = 8000;

export function VersesCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = useCallback((delta: number) => {
    setIndex((i) => (i + delta + VERSES.length) % VERSES.length);
  }, []);

  useEffect(() => {
    if (paused) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const timer = setInterval(() => go(1), INTERVAL);
    return () => clearInterval(timer);
  }, [paused, go]);

  const verse = VERSES[index];

  return (
    <section
      aria-roledescription="carrossel"
      aria-label="Versículos sobre missões"
      className="relative overflow-hidden border-y border-amber-300/20 bg-emerald-900 text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <div className="bg-grafismo absolute inset-0 opacity-60" aria-hidden />
      <Cantos className="text-amber-300/40" size="h-8 w-8 sm:h-10 sm:w-10" inset="3" />

      <div className="relative mx-auto flex max-w-4xl items-center gap-2 px-3 py-12 sm:gap-6 sm:px-6 sm:py-16">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Versículo anterior"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-amber-200/80 ring-1 ring-white/15 transition-colors hover:bg-white/10 hover:text-white"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        <figure className="min-h-[9.5rem] flex-1 text-center sm:min-h-[8rem]" aria-live={paused ? "polite" : "off"}>
          <svg viewBox="0 0 32 24" className="mx-auto mb-4 h-5 w-7 text-amber-400/70" fill="currentColor" aria-hidden>
            <path d="M0 24V14C0 6 4 1 12 0v5c-4 1-6 4-6 8h6v11H0zm20 0V14c0-8 4-13 12-14v5c-4 1-6 4-6 8h6v11H20z" />
          </svg>
          <blockquote key={index} className="animate-[verso_0.7s_ease-out]">
            <p className="font-display text-xl leading-snug text-balance sm:text-2xl md:text-[1.7rem]">
              {verse.text}
            </p>
          </blockquote>
          <figcaption key={`ref-${index}`} className="mt-4 animate-[verso_0.9s_ease-out] text-sm font-semibold uppercase tracking-widest text-amber-300">
            {verse.ref}
          </figcaption>
        </figure>

        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Próximo versículo"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-amber-200/80 ring-1 ring-white/15 transition-colors hover:bg-white/10 hover:text-white"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>

      <div className="relative flex justify-center gap-2 pb-4" role="tablist" aria-label="Escolher versículo">
        {VERSES.map((v, i) => (
          <button
            key={v.ref}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={v.ref}
            onClick={() => setIndex(i)}
            className={`h-2 w-2 rotate-45 transition-all ${i === index ? "scale-125 bg-amber-400" : "bg-white/25 hover:bg-white/50"}`}
          />
        ))}
      </div>
      <p className="relative pb-5 text-center text-[11px] uppercase tracking-widest text-emerald-200/50">Almeida Revista e Atualizada</p>
    </section>
  );
}
