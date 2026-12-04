import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { writeClient } from "@/sanity/lib/writeClient";
import { randomUUID } from "crypto";
import { normalizeName, QUIZ_DEVICE_COOKIE, quizPhase, type QuizSchedule } from "@/lib/quiz";
import type { SanityQuizQuestion } from "@/sanity/lib/types";

const startSchema = z.object({
  quizId: z.string().min(1),
  name: z
    .string()
    .trim()
    .min(2, "Isi nama dulu ya, minimal 2 huruf.")
    .max(60, "Namanya kepanjangan, singkat dikit ya.")
    .refine((v) => !/https?:\/\/|www\./i.test(v), "Nama aja ya, jangan pakai link."),
  // Honeypot: real users never fill this.
  company: z.string().optional(),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON" }, { status: 400 });
  }

  const parsed = startSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? "Data nggak valid." },
      { status: 400 },
    );
  }

  if (parsed.data.company) {
    return NextResponse.json({ message: "Quiz-nya gagal kebuka. Coba refresh ya." }, { status: 400 });
  }

  const { quizId, name } = parsed.data;
  const normalizedName = normalizeName(name);

  // Questions are only handed out here, so nobody can read them before
  // their timer starts.
  const quiz = await writeClient.fetch<
    (QuizSchedule & { questions: SanityQuizQuestion[] }) | null
  >(
    `*[_type == "quiz" && _id == $quizId && _id in path("quiz.*") && isActive == true][0]{
      opensAt, closesAt, questions[]{ _key, question, options, isSpecial }
    }`,
    { quizId },
  );
  if (!quiz) {
    return NextResponse.json({ message: "Yah, quiz-nya udah ditutup." }, { status: 404 });
  }

  const phase = quizPhase(quiz);
  if (phase !== "open") {
    return NextResponse.json(
      { message: phase === "upcoming" ? "Sabar, quiz-nya belum dibuka." : "Yah, quiz-nya udah ditutup." },
      { status: 403 },
    );
  }

  // One attempt per browser: the id is derived from a device cookie, so
  // concurrent or replayed requests collide at the database level.
  // IP addresses are not used, since many people share one on mobile data.
  const deviceId =
    z.uuid().safeParse(req.cookies.get(QUIZ_DEVICE_COOKIE)?.value).data ?? randomUUID();
  const attemptId = `quizAttempt.${quizId}.${deviceId}`;

  const own = await writeClient.fetch<{ status: string; startedAt: string } | null>(
    `*[_id == $attemptId][0]{ status, startedAt }`,
    { attemptId },
  );
  if (own?.status === "completed") {
    return NextResponse.json({ message: "Kamu udah ikutan quiz ini. Sampai ketemu di quiz berikutnya!" }, { status: 409 });
  }

  // An unfinished attempt resumes with its original start time.
  if (!own) {
    const nameTaken = await writeClient.fetch<boolean>(
      `defined(*[_type == "quizAttempt" && quiz._ref == $quizId && normalizedName == $normalizedName][0]._id)`,
      { quizId, normalizedName },
    );
    if (nameTaken) {
      return NextResponse.json(
        { message: "Nama ini udah ada yang pakai. Tambahin nama belakang biar beda." },
        { status: 409 },
      );
    }

    await writeClient.createIfNotExists({
      _id: attemptId,
      _type: "quizAttempt",
      quiz: { _type: "reference", _ref: quizId },
      name,
      normalizedName,
      status: "started",
      startedAt: new Date().toISOString(),
    });
  }

  const elapsedMs = own ? Date.now() - new Date(own.startedAt).getTime() : 0;
  const res = NextResponse.json({ attemptId, questions: quiz.questions, elapsedMs });
  res.cookies.set(QUIZ_DEVICE_COOKIE, deviceId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
  });
  return res;
}
