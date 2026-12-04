import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const HALOS = ["bg-gk-mustard", "bg-gk-blue", "bg-gk-red"];

// A leading emoji in the prize text becomes its picture.
function splitPrize(prize: string) {
  const match = prize.match(/^(\p{Extended_Pictographic}\uFE0F?)\s*(.+)$/u);
  return match ? { icon: match[1], label: match[2] } : { icon: "🎁", label: prize };
}

export function QuizPrizes({ title, prizes }: { title: string; prizes: string[] | null }) {
  if (!prizes?.length) return null;

  return (
    <div className="w-full rounded-3xl bg-gk-black px-4 py-5 text-left text-gk-white">
      <p className="mb-2 flex items-center justify-center gap-2 text-center font-display text-lg font-bold uppercase tracking-wide text-gk-mustard">
        <Sparkles className="size-5 animate-gk-pulse-soft" />
        {title}
        <Sparkles className="size-5 animate-gk-pulse-soft [animation-delay:0.6s]" />
      </p>
      <ul className="divide-y-2 divide-dashed divide-gk-white/20">
        {prizes.map((prize, i) => {
          const { icon, label } = splitPrize(prize);
          return (
            <li key={prize} className="flex items-center gap-4 py-4 last:pb-0">
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-14 shrink-0 animate-gk-float items-center justify-center rounded-full text-3xl ring-4 ring-gk-white/15",
                  HALOS[i % HALOS.length],
                )}
                style={{ animationDelay: `${i * 0.4}s` }}
              >
                {icon}
              </span>
              <span className="min-w-0 font-display text-base font-bold leading-snug [overflow-wrap:anywhere]">
                {label}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
