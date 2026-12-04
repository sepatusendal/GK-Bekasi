import Image from "next/image";
import { QuizIllustration } from "@/components/quiz/quiz-illustration";
import type { SanityQuiz } from "@/sanity/lib/types";

// An uploaded picture replaces the theme's illustration.
export function QuizHero({ quiz }: { quiz: SanityQuiz }) {
  if (!quiz.hero) return <QuizIllustration themeId={quiz.theme} />;

  return (
    <Image
      src={quiz.hero.url}
      width={quiz.hero.width}
      height={quiz.hero.height}
      alt={quiz.title}
      sizes="(max-width: 640px) 90vw, 440px"
      className="brutal-border mx-auto h-auto max-h-96 w-full object-contain"
      priority
    />
  );
}
