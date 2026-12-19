import { IconStar } from "./icons";

export function Stars({ value, className = "h-3.5 w-3.5" }: { value: number; className?: string }) {
  const rounded = Math.round(value);
  return (
    <span className="inline-flex items-center gap-0.5 text-gold" aria-label={`${value} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <IconStar key={i} filled={i <= rounded} className={`${className} ${i <= rounded ? "" : "opacity-40"}`} />
      ))}
    </span>
  );
}
