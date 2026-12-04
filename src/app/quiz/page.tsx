// Bang Wira - github.com/sepatusendal
import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { QuizRunner } from "@/components/quiz/quiz-runner";
import { writeClient } from "@/sanity/lib/writeClient";
import type { SanityQuiz } from "@/sanity/lib/types";
import { QuizLeaderboard } from "@/components/quiz/quiz-leaderboard";
import { QuizCountdown } from "@/components/quiz/quiz-countdown";
import { QuizShare } from "@/components/quiz/quiz-share";
import { QuizPrizes } from "@/components/quiz/quiz-prizes";
import { QuizHero } from "@/components/quiz/quiz-hero";
import { QuizRain, QuizTicker } from "@/components/quiz/quiz-effects";
import {
  fillTemplate,
  formatWib,
  pickCurrentQuiz,
  quizPhase,
  resolveQuizCopy,
} from "@/lib/quiz";
import { siteConfig } from "@/lib/site";

async function getQuizCopy() {
  return resolveQuizCopy(await writeClient.fetch(`*[_id == "quizCopy"][0]`));
}

export async function generateMetadata(): Promise<Metadata> {
  const [quiz, copy] = await Promise.all([getCurrentQuiz(), getQuizCopy()]);
  const title = quiz?.title ?? copy.metaTitle;
  const description = copy.metaDescription;
  const images = quiz?.hero ? [`${quiz.hero.url}?w=1200&h=630&fit=crop&auto=format`] : undefined;
  return {
    title,
    description,
    alternates: { canonical: "/quiz" },
    openGraph: { title, description, url: `${siteConfig.url}/quiz`, ...(images && { images }) },
  };
}

export const revalidate = 0;

async function getCurrentQuiz() {
  const quizzes = await writeClient.fetch<SanityQuiz[]>(
    `*[_type == "quiz" && _id in path("quiz.*") && isActive == true] | order(_createdAt desc) {
      _id, title, intro, prizes, theme, opensAt, closesAt,
      "hero": heroImage.asset->{ url, "width": metadata.dimensions.width, "height": metadata.dimensions.height }, "questionCount": count(questions),
      "hasSpecial": count(questions[isSpecial == true]) > 0
    }`,
  );
  return pickCurrentQuiz(quizzes);
}

export default async function QuizPage() {
  const [quiz, copy] = await Promise.all([getCurrentQuiz(), getQuizCopy()]);
  const phase = quiz ? quizPhase(quiz) : null;

  return (
    <main className="relative isolate bg-gk-bg">
      {quiz ? <QuizTicker themeId={quiz.theme} /> : null}
      {/* The open quiz draws its own rain so it can pause it during play. */}
      {quiz && phase !== "open" ? <QuizRain themeId={quiz.theme} /> : null}
      <Container className="relative z-10 flex items-center justify-center py-10 sm:py-16 lg:py-20">
        <div className="w-full max-w-lg">
          {!quiz ? (
            <Notice title={copy.emptyTitle} body={copy.emptyBody} />
          ) : phase === "open" ? (
            <QuizRunner key={quiz._id} quiz={quiz} copy={copy} />
          ) : phase === "upcoming" ? (
            <Notice
              art={<QuizHero quiz={quiz} />}
              badge={quiz.title}
              title={copy.upcomingTitle}
              body={fillTemplate(copy.upcomingBody, { waktu: formatWib(quiz.opensAt!) })}
            >
              <QuizCountdown opensAt={quiz.opensAt!} />
              <p className="text-sm font-bold text-gk-red">{copy.upcomingTeaser}</p>
              <QuizPrizes title={copy.prizeTitle} prizes={quiz.prizes} />
              <QuizShare text={fillTemplate(copy.inviteText, { judul: quiz.title })} whatsappLabel={copy.inviteButton} copy={copy} />
            </Notice>
          ) : (
            <div className="flex flex-col gap-8">
              <Notice title={copy.closedTitle} body={copy.closedBody} />
              <QuizLeaderboard quiz={quiz} copy={copy} />
            </div>
          )}
        </div>
      </Container>
    </main>
  );
}

function Notice({
  art,
  badge,
  title,
  body,
  children,
}: {
  art?: React.ReactNode;
  badge?: string;
  title: string;
  body: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-4 bg-gk-white px-5 py-8 text-center sm:p-10 brutal-border brutal-shadow">
      {art}
      {badge ? <Badge variant="mustard">{badge}</Badge> : null}
      <h1 className="font-display text-2xl font-bold uppercase tracking-tight text-gk-black">
        {title}
      </h1>
      <p className="text-sm text-gk-black/60">{body}</p>
      {children}
    </div>
  );
}
