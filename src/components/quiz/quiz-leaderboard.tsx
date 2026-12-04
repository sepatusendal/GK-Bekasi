"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Search, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { QuizShare } from "@/components/quiz/quiz-share";
import { QuizBoardImage } from "@/components/quiz/quiz-board-image";
import { fillTemplate, type QuizCopy } from "@/lib/quiz";
import { cn } from "@/lib/utils";
import type {
  QuizLeaderboard as Board,
  QuizLeaderboardEntry,
  SanityQuiz,
} from "@/sanity/lib/types";

const REFRESH_MS = 10000;
const MEDALS = ["🥇", "🥈", "🥉"];
// Display order puts first place in the middle of the podium.
const PODIUM = [
  { place: 1, height: "h-20", color: "bg-gk-gray" },
  { place: 0, height: "h-28", color: "bg-gk-mustard" },
  { place: 2, height: "h-14", color: "bg-gk-bg" },
];

const seconds = (ms: number) => `${(ms / 1000).toFixed(1)}s`;

export function QuizLeaderboard({ quiz, copy }: { quiz: SanityQuiz; copy: QuizCopy }) {
  const { _id: quizId, title } = quiz;
  const [board, setBoard] = useState<Board | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      if (document.hidden) return;
      try {
        const res = await fetch(`/api/quiz/leaderboard?quizId=${encodeURIComponent(quizId)}`);
        if (!res.ok) return;
        const data: Board = await res.json();
        if (active) setBoard(data);
      } catch {
        // Keep the last result; the next tick retries.
      }
    }
    load();
    const interval = setInterval(load, REFRESH_MS);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [quizId]);

  if (!board) return null;

  const term = search.trim().toLowerCase();
  const rows = term
    ? board.entries.filter((e) => e.name.toLowerCase().includes(term))
    : board.entries;
  const meOutsideList = board.me && !term && !board.entries.some((e) => e.isMe);
  const podiumText = board.entries
    .slice(0, 3)
    .map((e, i) => `${MEDALS[i]} ${e.name} (${e.score}/${e.total}, ${seconds(e.durationMs)})`)
    .join(", ");

  return (
    <section
      aria-label={copy.leaderboardTitle}
      className="brutal-border brutal-shadow flex flex-col gap-5 bg-gk-white p-5 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-display text-2xl font-bold uppercase tracking-tight text-gk-black">
          <Trophy className="size-6 text-gk-red" />
          {copy.leaderboardTitle}
        </h2>
        <Badge variant="black">
          {fillTemplate(copy.leaderboardCount, { jumlah: board.participants })}
        </Badge>
      </div>

      {board.participants === 0 ? (
        <p className="text-sm text-gk-black/60">{copy.leaderboardEmpty}</p>
      ) : (
        <>
          {board.me ? (
            <p className="text-sm font-bold text-gk-red">
              {fillTemplate(copy.leaderboardRank, { peringkat: board.me.rank })}
            </p>
          ) : null}

          <ol className="grid grid-cols-3 items-end gap-2">
            {PODIUM.map(({ place, height, color }) => {
              const entry = board.entries[place];
              return (
                <li key={place} className="flex min-w-0 flex-col items-center gap-1 text-center">
                  {entry ? (
                    <>
                      <span aria-hidden="true" className="text-3xl">
                        {MEDALS[place]}
                      </span>
                      <span className="w-full truncate font-display text-sm font-bold text-gk-black">
                        {entry.name}
                      </span>
                      <motion.span
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: 1 }}
                        className={cn(
                          "brutal-border flex w-full origin-bottom flex-col items-center justify-center font-display font-bold tabular-nums text-gk-black",
                          height,
                          color,
                        )}
                      >
                        <span className="text-lg">
                          {entry.score}/{entry.total}
                        </span>
                        <span className="text-xs">{seconds(entry.durationMs)}</span>
                      </motion.span>
                    </>
                  ) : null}
                </li>
              );
            })}
          </ol>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gk-black/50" />
            <Input
              type="search"
              aria-label={copy.leaderboardSearch}
              placeholder={copy.leaderboardSearch}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          <ol className="flex max-h-96 flex-col gap-2 overflow-y-auto">
            {rows.map((entry) => (
              <LeaderboardRow key={entry.rank} entry={entry} youLabel={copy.leaderboardYou} />
            ))}
          </ol>
          {meOutsideList ? (
            <ol>
              <LeaderboardRow entry={board.me!} youLabel={copy.leaderboardYou} />
            </ol>
          ) : null}

          <QuizBoardImage board={board} quiz={quiz} copy={copy} />
          <QuizShare
            text={fillTemplate(copy.boardShareText, { judul: title, podium: podiumText })}
            whatsappLabel={copy.boardShareButton}
            copy={copy}
          />
        </>
      )}
    </section>
  );
}

function LeaderboardRow({ entry, youLabel }: { entry: QuizLeaderboardEntry; youLabel: string }) {
  return (
    <motion.li
      layout
      className={cn(
        "flex items-center gap-3 border-2 border-gk-black px-3 py-2 text-gk-black",
        entry.isMe ? "bg-gk-mustard" : "bg-gk-white",
      )}
    >
      <span className="w-8 shrink-0 font-display font-bold tabular-nums">#{entry.rank}</span>
      <span className="min-w-0 flex-1 truncate font-medium">{entry.name}</span>
      {entry.isMe ? <Badge variant="black">{youLabel}</Badge> : null}
      <span className="shrink-0 font-display text-sm font-bold tabular-nums">
        {entry.score}/{entry.total} · {seconds(entry.durationMs)}
      </span>
    </motion.li>
  );
}
