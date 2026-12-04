import { resolveTheme } from "@/lib/quiz-themes";
import { cn } from "@/lib/utils";

const DROPS = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 37 + 5) % 96,
  delay: -((i * 1.7) % 11),
  duration: 8 + ((i * 3) % 7),
  size: 16 + ((i * 7) % 18),
}));

/** Theme emojis drifting down behind the quiz card. */
export function QuizRain({ themeId }: { themeId?: string | null }) {
  const { theme } = resolveTheme(themeId);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden motion-reduce:hidden">
      {DROPS.map((drop, i) => (
        <span
          key={i}
          className="gk-fall absolute -top-12 select-none"
          style={{
            left: `${drop.left}%`,
            fontSize: drop.size,
            animationDelay: `${drop.delay}s`,
            animationDuration: `${drop.duration}s`,
          }}
        >
          {theme.emojis[i % theme.emojis.length]}
        </span>
      ))}
    </div>
  );
}

export function QuizTicker({ themeId }: { themeId?: string | null }) {
  const { theme } = resolveTheme(themeId);
  const words = [...theme.words, ...theme.words];

  return (
    <div aria-hidden="true" className={cn("relative z-10 overflow-hidden border-y-[2.5px] border-gk-black py-2", theme.ticker)}>
      <div className="flex w-max animate-marquee">
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0">
            {words.map((word, i) => (
              <span key={i} className="flex items-center gap-3 whitespace-nowrap px-3 font-display text-sm font-bold uppercase tracking-widest">
                {word}
                <span>{theme.emojis[i % theme.emojis.length]}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
