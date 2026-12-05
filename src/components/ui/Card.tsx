import { cn } from "@/lib/utils/cn";

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-stone-200 bg-surface p-6 shadow-sm",
        className
      )}
    >
      {children}
    </div>
  );
}
