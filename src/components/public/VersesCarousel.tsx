"use client";

import { useCallback, useEffect, useRef, useState } from "react";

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
      className="relative overflow-hidden bg-jenipapo text-white"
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
      <div className="bg-trancado absolute inset-0" aria-hidden />
      {/* Aspas grandes ao fundo, marcando a citação */}
      <span
        className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 select-none font-display text-[14rem] leading-none text-palha/15 sm:text-[18rem]"
        aria-hidden
      >
        “
      </span>

      <div className="relative mx-auto flex max-w-5xl items-center gap-2 px-3 py-20 sm:gap-8 sm:px-6 sm:py-28">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Versículo anterior"
          className="hidden h-12 w-12 shrink-0 sm:grid place-items-center rounded-full text-stone-300 ring-1 ring-white/20 transition-colors hover:bg-white/10 hover:text-white dark:text-stone-600"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        <figure className="min-h-[11rem] flex-1 text-center sm:min-h-[10rem]" aria-live={paused ? "polite" : "off"}>
          <blockquote key={index} className="animate-[verso_0.7s_ease-out]">
            <p className="text-on-dark font-display text-[1.7rem] italic leading-snug text-balance sm:text-4xl lg:text-[2.6rem]">
              {verse.text}
            </p>
          </blockquote>
          <figcaption key={`ref-${index}`} className="mt-6 animate-[verso_0.9s_ease-out] text-lg font-medium text-palha">
            {verse.ref}
          </figcaption>
        </figure>

        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Próximo versículo"
          className="relative hidden h-12 w-12 shrink-0 sm:grid place-items-center rounded-full text-stone-300 ring-1 ring-white/20 transition-colors hover:bg-white/10 hover:text-white dark:text-stone-600"
        >
          {/* Anel que se completa até o próximo versículo entrar */}
          <svg viewBox="0 0 40 40" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
            <circle
              key={index}
              cx="20"
              cy="20"
              r="18"
              fill="none"
              stroke="var(--palha)"
              strokeWidth="1.5"
              strokeDasharray="113"
              strokeDashoffset="113"
              strokeLinecap="round"
              style={{
                animation: `anel-tempo ${INTERVAL}ms linear forwards`,
                animationPlayState: paused ? "paused" : "running",
              }}
            />
          </svg>
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>

      <div className="relative -mt-8 flex justify-center gap-2.5 pb-4" role="tablist" aria-label="Escolher versículo">
        {VERSES.map((v, i) => (
          <button
            key={v.ref}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={v.ref}
            onClick={() => setIndex(i)}
            className={`h-2 w-2 rotate-45 transition-all ${i === index ? "scale-125 bg-palha" : "bg-white/25 hover:bg-white/50"}`}
          />
        ))}
      </div>
      <p className="relative pb-5 text-center text-sm text-stone-400 dark:text-stone-500">Almeida Revista e Atualizada</p>
    </section>
  );
}
