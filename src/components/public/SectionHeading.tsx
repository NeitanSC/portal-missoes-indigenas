interface SectionHeadingProps {
  title: string;
  description?: string;
  className?: string;
}

export function SectionHeading({ title, description, className = "" }: SectionHeadingProps) {
  return (
    <div className={`mb-12 max-w-2xl ${className}`}>
      <h2 className="font-display text-4xl font-bold leading-[1.05] text-jenipapo text-balance dark:text-stone-900 sm:text-5xl">
        {title}
      </h2>
      <div className="faixa-contas dark:faixa-contas-clara mt-4 h-2.5 w-28" aria-hidden />
      {description && <p className="mt-5 text-lg leading-relaxed text-stone-600">{description}</p>}
    </div>
  );
}
