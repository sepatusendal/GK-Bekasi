import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { writeClient } from "@/sanity/lib/writeClient";

const submitSchema = z.object({
  attemptId: z.string().min(1),
  answers: z.array(
    z.object({
      questionKey: z.string().min(1),
      optionIndex: z.number().int().min(0),
    }),
  ),
});

interface AttemptDoc {
  _rev: string;
  status: string;
  startedAt: string;
  quiz: { _ref: string };
}

// Covers a request that was sent just before the deadline on a slow network.
const DEADLINE_GRACE_MS = 5000;

interface QuizWithAnswers {
  closesAt: string | null;
  questions: { _key: string; correctNumber: number }[];
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON" }, { status: 400 });
  }

  const parsed = submitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Ada jawaban yang belum keisi. Cek lagi ya." }, { status: 400 });
  }
  const { attemptId, answers } = parsed.data;

  const attempt = await writeClient.fetch<AttemptDoc | null>(
    `*[_type == "quizAttempt" && _id == $attemptId][0]{ _rev, status, startedAt, quiz }`,
    { attemptId },
  );
  if (!attempt) {
    return NextResponse.json({ message: "Sesi quiz kamu gak ketemu. Refresh terus mulai lagi ya." }, { status: 404 });
  }
  if (attempt.status === "completed") {
    return NextResponse.json(
      { message: "Santai, jawaban kamu udah masuk kok." },
      { status: 409 },
    );
  }

  const quiz = await writeClient.fetch<QuizWithAnswers | null>(
    `*[_type == "quiz" && _id == $quizId][0]{ closesAt, questions[]{ _key, correctNumber } }`,
    { quizId: attempt.quiz._ref },
  );
  if (!quiz) {
    return NextResponse.json({ message: "Yah, quiz-nya udah gak ada." }, { status: 404 });
  }

  if (quiz.closesAt && Date.now() > Date.parse(quiz.closesAt) + DEADLINE_GRACE_MS) {
    return NextResponse.json({ message: "Yah, waktunya udah habis." }, { status: 403 });
  }

  const answerByKey = new Map(answers.map((a) => [a.questionKey, a.optionIndex]));
  const total = quiz.questions.length;
  const score = quiz.questions.reduce(
    (sum, q) => (answerByKey.get(q._key) === q.correctNumber - 1 ? sum + 1 : sum),
    0,
  );
  // Duration comes from server-recorded start/submit times, not a
  // client-supplied number, so it can't be spoofed to fake a fast answer.
  const durationMs = Date.now() - new Date(attempt.startedAt).getTime();

  try {
    await writeClient
      .patch(attemptId)
      // Rejects a second submit that raced past the status check above.
      .ifRevisionId(attempt._rev)
      .set({
        status: "completed",
        submittedAt: new Date().toISOString(),
        durationMs,
        score,
        total,
      })
      .commit();

    return NextResponse.json({ score, total, durationMs });
  } catch {
    return NextResponse.json(
      { message: "Jawaban kamu belum tersimpan. Coba kirim lagi ya." },
      { status: 500 },
    );
  }
}
