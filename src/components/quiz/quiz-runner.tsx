"use client";
// Bang Wira - github.com/sepatusendal

import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Send, Star, Timer, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { QuizLeaderboard } from "@/components/quiz/quiz-leaderboard";
import { QuizShare } from "@/components/quiz/quiz-share";
import { QuizPrizes } from "@/components/quiz/quiz-prizes";
import { QuizHero } from "@/components/quiz/quiz-hero";
import { QuizRain } from "@/components/quiz/quiz-effects";
import { resolveTheme } from "@/lib/quiz-themes";
import { celebrate } from "@/lib/confetti";
import { cn } from "@/lib/utils";
import { fillTemplate, formatWib, type QuizCopy } from "@/lib/quiz";
import type { SanityQuiz, SanityQuizQuestion } from "@/sanity/lib/types";

type Step =
  | { kind: "intro" }
  | { kind: "play"; attemptId: string; questions: SanityQuizQuestion[]; startedAt: number }
  | { kind: "result"; score: number; total: number; durationMs: number };

const LETTERS = ["A", "B", "C", "D", "E", "F"];

const SLIDE = {
  initial: { opacity: 0, x: 40 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -40 },
  transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const },
};

function formatSeconds(ms: number) {
  return (ms / 1000).toFixed(1);
}

function verdict(score: number, total: number, copy: QuizCopy) {
  const ratio = total > 0 ? score / total : 0;
  if (ratio === 1) return { title: copy.resultPerfect, emoji: "🔥" };
  if (ratio >= 0.6) return { title: copy.resultGood, emoji: "😎" };
  if (ratio > 0) return { title: copy.resultOkay, emoji: "👀" };
  return { title: copy.resultZero, emoji: "🫠" };
}

export function QuizRunner({ quiz, copy }: { quiz: SanityQuiz; copy: QuizCopy }) {
  const [step, setStep] = useState<Step>({ kind: "intro" });
  const [name, setName] = useState("");
  const [company, setCompany] = useState(""); // honeypot
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  async function startQuiz(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (name.trim().length < 2) {
      setError("Isi nama dulu ya, minimal 2 huruf.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const data = await postJson("/api/quiz/start", { quizId: quiz._id, name, company });
      setStep({
        kind: "play",
        attemptId: data.attemptId,
        questions: data.questions,
        startedAt: Date.now() - (data.elapsedMs ?? 0),
      });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function submitAnswers(attemptId: string, questions: SanityQuizQuestion[]) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const data = await postJson("/api/quiz/submit", {
        attemptId,
        answers: questions.map((q) => ({ questionKey: q._key, optionIndex: answers[q._key] })),
      });
      setStep({ kind: "result", score: data.score, total: data.total, durationMs: data.durationMs });
      celebrate();
      setTimeout(celebrate, 700);
      setTimeout(celebrate, 1400);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function renderIntro() {
    return (
      <motion.div key="intro" {...SLIDE} className="brutal-border brutal-shadow bg-gk-white">
        <div
          className={cn(
            "flex flex-col gap-5 border-b-[2.5px] border-gk-black p-6 sm:p-8",
            resolveTheme(quiz.theme).theme.header,
          )}
        >
          <Badge variant="black" className="w-fit">
            <Zap className="size-3.5" />
            {copy.introBadge}
          </Badge>
          <h1 className="font-display text-4xl font-bold uppercase leading-[0.92] tracking-tight [overflow-wrap:anywhere] sm:text-5xl">
            {quiz.title}
          </h1>
          {quiz.intro ? <p className="text-base font-medium">{quiz.intro}</p> : null}
        </div>

        <form onSubmit={startQuiz} noValidate className="flex flex-col gap-5 p-6 sm:p-8">
          <ul className="flex flex-wrap gap-2">
            <li><Badge variant="white">{fillTemplate(copy.chipCount, { jumlah: quiz.questionCount })}</Badge></li>
            <li><Badge variant="white">{copy.chipLogin}</Badge></li>
            <li><Badge variant="white">{copy.chipChance}</Badge></li>
            {quiz.hasSpecial ? (
              <li>
                <Badge variant="red">
                  <Star className="size-3.5" />
                  {copy.chipSpecial}
                </Badge>
              </li>
            ) : null}
          </ul>

          {quiz.closesAt ? (
            <p className="text-sm font-bold text-gk-red">
              {fillTemplate(copy.closesNote, { waktu: formatWib(quiz.closesAt) })}
            </p>
          ) : null}

          <QuizHero quiz={quiz} />
          <QuizPrizes title={copy.prizeTitle} prizes={quiz.prizes} />

          <div className="flex flex-col gap-2">
            <Label htmlFor="quiz-name">{copy.nameLabel}</Label>
            <Input
              id="quiz-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={copy.namePlaceholder}
              maxLength={60}
              autoComplete="name"
              aria-invalid={!!error}
              aria-describedby={error ? "quiz-error" : undefined}
            />
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden"
            />
          </div>

          {renderError()}

          <Button type="submit" size="lg" disabled={busy} className="w-full">
            {busy ? "Bentar ya..." : copy.startButton}
            <ArrowRight className="size-4" />
          </Button>
          <p className="text-center text-xs text-gk-black/60">
            {copy.timerNote}
          </p>
          <QuizShare text={fillTemplate(copy.inviteText, { judul: quiz.title })} whatsappLabel={copy.inviteButton} copy={copy} />
        </form>
      </motion.div>
    );
  }

  function renderPlay(play: Extract<Step, { kind: "play" }>) {
    const total = play.questions.length;
    const current = play.questions[Math.min(index, total - 1)];
    const picked = answers[current._key];
    const isLast = index >= total - 1;

    return (
      <motion.div key="play" {...SLIDE} className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <Badge variant="black">
            Soal {index + 1}/{total}
          </Badge>
          <LiveTimer startedAt={play.startedAt} />
        </div>

        <div
          role="progressbar"
          aria-label="Progres quiz"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={Object.keys(answers).length}
          className="brutal-border h-4 w-full overflow-hidden bg-gk-white"
        >
          <motion.div
            className="h-full bg-gk-red"
            initial={false}
            animate={{ width: `${(Object.keys(answers).length / total) * 100}%` }}
          />
        </div>

        <div className="brutal-border brutal-shadow overflow-hidden bg-gk-white">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current._key}
              {...SLIDE}
              className={cn("p-6 sm:p-8", current.isSpecial && "bg-gk-red")}
            >
              {current.isSpecial ? (
                <div className="mb-5 flex flex-col items-start gap-2">
                  <Badge variant="mustard" className="text-sm">
                    <Star className="size-4 animate-gk-spin-slow fill-current" />
                    {copy.specialBadge}
                  </Badge>
                  <p className="text-sm font-medium text-gk-white">{copy.specialNote}</p>
                </div>
              ) : null}
              <fieldset className="flex min-w-0 flex-col gap-3">
                <legend
                  className={cn(
                    "mb-5 font-display text-2xl font-bold leading-tight tracking-tight [overflow-wrap:anywhere]",
                    current.isSpecial ? "text-gk-white" : "text-gk-black",
                  )}
                >
                  {current.question}
                </legend>
                {current.options.map((option, optIndex) => {
                  const selected = picked === optIndex;
                  return (
                    <button
                      key={optIndex}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setAnswers((prev) => ({ ...prev, [current._key]: optIndex }))}
                      className={cn(
                        "brutal-border brutal-hover flex min-h-14 items-center gap-3 px-3 py-3 text-left font-display text-base font-bold text-gk-black",
                        selected ? "bg-gk-mustard" : "bg-gk-white",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center border-2 border-gk-black text-sm",
                          selected ? "bg-gk-black text-gk-white" : "bg-gk-bg",
                        )}
                      >
                        {selected ? <Check className="size-4" /> : LETTERS[optIndex]}
                      </span>
                      <span className="min-w-0 [overflow-wrap:anywhere]">{option}</span>
                    </button>
                  );
                })}
              </fieldset>
            </motion.div>
          </AnimatePresence>
        </div>

        {renderError()}

        <div className="flex gap-3">
          {index > 0 ? (
            <Button
              type="button"
              variant="outline"
              size="lg"
              aria-label="Soal sebelumnya"
              onClick={() => setIndex(index - 1)}
              disabled={busy}
            >
              <ArrowLeft className="size-4" />
            </Button>
          ) : null}
          <Button
            type="button"
            variant={isLast ? "primary" : "black"}
            size="lg"
            className="flex-1"
            disabled={picked === undefined || busy}
            onClick={() =>
              isLast ? submitAnswers(play.attemptId, play.questions) : setIndex(index + 1)
            }
          >
            {isLast ? (busy ? "Lagi dikirim..." : copy.submitButton) : copy.nextButton}
            {isLast ? <Send className="size-4" /> : <ArrowRight className="size-4" />}
          </Button>
        </div>
      </motion.div>
    );
  }

  function renderResult(result: Extract<Step, { kind: "result" }>) {
    const { title, emoji } = verdict(result.score, result.total, copy);
    const shareText = fillTemplate(copy.shareText, {
      skor: result.score,
      total: result.total,
      judul: quiz.title,
      detik: formatSeconds(result.durationMs),
    });

    return (
      <motion.div key="result" {...SLIDE} className="brutal-border brutal-shadow bg-gk-white text-center">
        <div className="flex flex-col items-center gap-3 border-b-[2.5px] border-gk-black bg-gk-red p-8 text-gk-white">
          <span aria-hidden="true" className="animate-gk-wiggle text-6xl">
            {emoji}
          </span>
          <h1 className="font-display text-3xl font-bold uppercase leading-[0.95] tracking-tight">
            {title}
          </h1>
        </div>
        <div className="flex flex-col gap-6 p-6 sm:p-8">
          <dl className="grid grid-cols-2 gap-3">
            <div className="brutal-border flex flex-col bg-gk-mustard p-4">
              <dt className="text-xs font-bold uppercase tracking-wide">Benar</dt>
              <dd className="font-display text-4xl font-bold">
                {result.score}/{result.total}
              </dd>
            </div>
            <div className="brutal-border flex flex-col bg-gk-bg p-4">
              <dt className="text-xs font-bold uppercase tracking-wide">Detik</dt>
              <dd className="font-display text-4xl font-bold tabular-nums">
                {formatSeconds(result.durationMs)}
              </dd>
            </div>
          </dl>
          <p className="text-sm text-gk-black/70">
            {copy.resultNote}
          </p>
          <QuizShare text={shareText} whatsappLabel={copy.shareButton} copy={copy} />
        </div>
      </motion.div>
    );
  }

  function renderError() {
    return error ? (
      <p
        id="quiz-error"
        role="alert"
        className="border-2 border-gk-red bg-gk-red/10 p-3 text-sm font-medium text-gk-black"
      >
        {error}
      </p>
    ) : null;
  }

  return (
    <MotionConfig reducedMotion="user">
      {step.kind !== "play" ? <QuizRain themeId={quiz.theme} /> : null}
      <AnimatePresence mode="wait" initial={false}>
        {step.kind === "intro"
          ? renderIntro()
          : step.kind === "play"
            ? renderPlay(step)
            : renderResult(step)}
      </AnimatePresence>
      {step.kind !== "play" ? (
        <div className="mt-8">
          <QuizLeaderboard quiz={quiz} copy={copy} />
        </div>
      ) : null}
    </MotionConfig>
  );
}

async function postJson(url: string, body: unknown) {
  const offline = "Koneksinya lagi ngadat. Coba sekali lagi ya.";
  let res: Response;
  let data;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    data = await res.json();
  } catch {
    throw new Error(offline);
  }
  if (!res.ok) throw new Error(data.message ?? offline);
  return data;
}

// Display only; the recorded duration is measured on the server.
function LiveTimer({ startedAt }: { startedAt: number }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setElapsed(Date.now() - startedAt), 100);
    return () => clearInterval(interval);
  }, [startedAt]);

  return (
    <Badge variant="mustard" className="tabular-nums">
      <Timer className="size-3.5" />
      {formatSeconds(elapsed)}s
    </Badge>
  );
}
