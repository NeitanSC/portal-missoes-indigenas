interface SectionHeadingProps {
  title: string;
  description?: string;
}

export function SectionHeading({ title, description }: SectionHeadingProps) {
  return (
    <div className="mb-10 max-w-2xl">
      <h2 className="font-display text-3xl font-bold text-jenipapo dark:text-stone-900 sm:text-4xl">{title}</h2>
      <div className="faixa-grafismo mt-3 h-2 w-20" aria-hidden />
      {description && <p className="mt-4 text-lg leading-relaxed text-stone-600">{description}</p>}
    </div>
  );
}
