interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
}

export function SectionHeading({ eyebrow, title, description }: SectionHeadingProps) {
  return (
    <div className="mb-10">
      <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">{eyebrow}</p>
      <h2 className="mt-2 font-display text-3xl font-semibold text-stone-900 sm:text-4xl">
        {title}
      </h2>
      <div className="faixa-grafismo mt-4 h-2 w-24" aria-hidden />
      {description && <p className="mt-4 max-w-2xl text-stone-600">{description}</p>}
    </div>
  );
}
