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
import { QuizIllustration } from "@/components/quiz/quiz-illustration";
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
  const { metaTitle: title, metaDescription: description } = await getQuizCopy();
  return {
    title,
    description,
    alternates: { canonical: "/quiz" },
    openGraph: { title, description, url: `${siteConfig.url}/quiz` },
  };
}

export const revalidate = 0;

async function getCurrentQuiz() {
  const quizzes = await writeClient.fetch<SanityQuiz[]>(
    `*[_type == "quiz" && _id in path("quiz.*") && isActive == true] | order(_createdAt desc) {
      _id, title, intro, prizes, opensAt, closesAt, "questionCount": count(questions),
      "hasSpecial": count(questions[isSpecial == true]) > 0
    }`,
  );
  return pickCurrentQuiz(quizzes);
}

export default async function QuizPage() {
  const [quiz, copy] = await Promise.all([getCurrentQuiz(), getQuizCopy()]);
  const phase = quiz ? quizPhase(quiz) : null;

  return (
    <main className="bg-gk-bg">
      <Container className="flex items-center justify-center py-16 sm:py-20 lg:py-28">
        <div className="w-full max-w-lg">
          {!quiz ? (
            <Notice title={copy.emptyTitle} body={copy.emptyBody} />
          ) : phase === "open" ? (
            <QuizRunner key={quiz._id} quiz={quiz} copy={copy} />
          ) : phase === "upcoming" ? (
            <Notice
              art={<QuizIllustration />}
              badge={quiz.title}
              title={copy.upcomingTitle}
              body={fillTemplate(copy.upcomingBody, { waktu: formatWib(quiz.opensAt!) })}
            >
              <QuizCountdown opensAt={quiz.opensAt!} />
              <p className="text-sm font-bold text-gk-red">{copy.upcomingTeaser}</p>
              <QuizPrizes title={copy.prizeTitle} prizes={quiz.prizes} />
              <QuizShare text={copy.inviteText} whatsappLabel={copy.inviteButton} copy={copy} />
            </Notice>
          ) : (
            <div className="flex flex-col gap-8">
              <Notice title={copy.closedTitle} body={copy.closedBody} />
              <QuizLeaderboard quizId={quiz._id} title={quiz.title} copy={copy} />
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
