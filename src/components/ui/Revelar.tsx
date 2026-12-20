"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils/cn";

interface RevelarProps {
  children: React.ReactNode;
  className?: string;
  /** Atraso da entrada, em milissegundos, para escalonar itens de uma lista */
  delay?: number;
  as?: "div" | "li" | "section";
}

/** Faz o bloco surgir suavemente quando entra na tela (uma única vez) */
export function Revelar({ children, className, delay = 0, as: Tag = "div" }: RevelarProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            element.dataset.visivel = "true";
            observer.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as React.Ref<never>}
      className={cn("revelar", className)}
      style={{ "--atraso": `${delay}ms` } as React.CSSProperties}
    >
      {children}
    </Tag>
  );
}
