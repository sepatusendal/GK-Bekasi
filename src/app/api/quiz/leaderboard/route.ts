import { NextResponse, type NextRequest } from "next/server";
import { writeClient } from "@/sanity/lib/writeClient";
import { QUIZ_DEVICE_COOKIE } from "@/lib/quiz";
import type { QuizLeaderboard } from "@/sanity/lib/types";

const TOP = 50;

interface Row {
  _id: string;
  name: string;
  score: number;
  total: number;
  durationMs: number;
}

export async function GET(req: NextRequest) {
  const quizId = req.nextUrl.searchParams.get("quizId") ?? "";
  const rows = await writeClient.fetch<Row[]>(
    `*[_type == "quizAttempt" && status == "completed" && quiz._ref == $quizId
        && defined(*[_id == $quizId && _id in path("quiz.*") && isActive == true][0]._id)]
      | order(score desc, durationMs asc, submittedAt asc) { _id, name, score, total, durationMs }`,
    { quizId },
  );

  const myId = `quizAttempt.${quizId}.${req.cookies.get(QUIZ_DEVICE_COOKIE)?.value}`;
  // Attempt ids carry the owner's device id, so they never leave the server.
  const ranked = rows.map(({ _id, ...row }, i) => ({ ...row, rank: i + 1, isMe: _id === myId }));

  const body: QuizLeaderboard = {
    entries: ranked.slice(0, TOP),
    me: ranked.find((r) => r.isMe) ?? null,
    participants: ranked.length,
  };
  return NextResponse.json(body);
}
