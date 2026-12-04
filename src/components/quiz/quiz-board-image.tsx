"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Download, ImageIcon, Share2, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { fillTemplate, type QuizCopy } from "@/lib/quiz";
import { resolveTheme } from "@/lib/quiz-themes";
import type { QuizLeaderboard, QuizLeaderboardEntry, SanityQuiz } from "@/sanity/lib/types";

const WIDTH = 1080;
const HEIGHT = 1350;
const FILE_NAME = "leaderboard-quiz.png";
const MEDALS = ["🥇", "🥈", "🥉"];

// Drawn on a canvas, not captured from the page, so every phone gets the same card.
function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function drawBoard(board: QuizLeaderboard, quiz: SanityQuiz, copy: QuizCopy) {
  const { theme } = resolveTheme(quiz.theme);
  const photo = quiz.hero
    ? await loadImage(`${quiz.hero.url}?w=${WIDTH}&h=330&fit=crop&auto=format`)
    : null;
  await document.fonts.ready;
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d")!;
  const style = getComputedStyle(document.documentElement);
  const color = (name: string) => style.getPropertyValue(`--gk-${name}`).trim();
  const heading = document.querySelector("h1, h2");
  const family = heading ? getComputedStyle(heading).fontFamily : "sans-serif";

  const text = (
    value: string,
    x: number,
    y: number,
    size: number,
    fill: string,
    align: CanvasTextAlign = "left",
    maxWidth = WIDTH - 144,
  ) => {
    ctx.font = `700 ${size}px ${family}`;
    ctx.fillStyle = fill;
    ctx.textAlign = align;
    let shown = value;
    while (shown.length > 1 && ctx.measureText(shown).width > maxWidth) {
      shown = `${shown.slice(0, -2)}…`;
    }
    ctx.fillText(shown, x, y);
  };

  ctx.fillStyle = color("bg");
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = color(theme.image.head);
  ctx.fillRect(0, 0, WIDTH, 330);
  if (photo) {
    ctx.drawImage(photo, 0, 0, WIDTH, 330);
    ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    ctx.fillRect(0, 0, WIDTH, 330);
  } else {
    ctx.font = "64px sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = color("white");
    theme.emojis.forEach((emoji, i) => ctx.fillText(emoji, 780 + (i % 2) * 150, 120 + i * 55));
  }
  text(quiz.title.toUpperCase(), 72, 140, 60, color("white"), "left", 640);
  text(copy.leaderboardTitle.toUpperCase(), 72, 240, 90, color(photo ? "mustard" : theme.image.title), "left", 640);
  text(fillTemplate(copy.leaderboardCount, { jumlah: board.participants }), 72, 295, 34, color("white"));

  const rows: QuizLeaderboardEntry[] = board.entries.slice(0, 6);
  if (board.me && !rows.some((r) => r.isMe)) rows[rows.length - 1] = board.me;

  rows.forEach((row, i) => {
    const y = 380 + i * 140;
    ctx.fillStyle = color("black");
    ctx.fillRect(84, y + 12, 924, 116);
    ctx.fillStyle = row.isMe ? color("mustard") : color("white");
    ctx.fillRect(72, y, 924, 116);
    ctx.lineWidth = 5;
    ctx.strokeStyle = color("black");
    ctx.strokeRect(72, y, 924, 116);
    text(MEDALS[row.rank - 1] ?? `#${row.rank}`, 104, y + 76, 48, color("black"));
    text(row.name, 220, y + 74, 44, color("black"), "left", 440);
    text(
      `${row.score}/${row.total} · ${(row.durationMs / 1000).toFixed(1)}s`,
      964,
      y + 74,
      40,
      color("black"),
      "right",
    );
  });

  ctx.fillStyle = color("black");
  ctx.fillRect(0, HEIGHT - 110, WIDTH, 110);
  text(`${window.location.host}/quiz`, WIDTH / 2, HEIGHT - 42, 40, color("white"), "center");

  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("toBlob"))), "image/png"),
  );
}

export function QuizBoardImage({
  board,
  quiz,
  copy,
}: {
  board: QuizLeaderboard;
  quiz: SanityQuiz;
  copy: QuizCopy;
}) {
  const [image, setImage] = useState<{ file: File; url: string } | null>(null);

  async function openPreview() {
    try {
      const blob = await drawBoard(board, quiz, copy);
      const file = new File([blob], FILE_NAME, { type: "image/png" });
      setImage({ file, url: URL.createObjectURL(file) });
    } catch {
      // Canvas unavailable: the text share buttons still work.
    }
  }

  function close() {
    if (image) URL.revokeObjectURL(image.url);
    setImage(null);
  }

  const canShareFile = image !== null && !!navigator.canShare?.({ files: [image.file] });

  return (
    <>
      <Button type="button" className="w-full" onClick={openPreview}>
        <ImageIcon className="size-4" />
        {copy.imageButton}
      </Button>

      <Dialog.Root open={image !== null} onOpenChange={(open) => !open && close()}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-gk-black/80" />
          <Dialog.Content
            aria-describedby={undefined}
            className="brutal-border brutal-shadow fixed left-1/2 top-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-y-auto bg-gk-white p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <Dialog.Title className="font-display text-lg font-bold uppercase text-gk-black">
                {copy.imagePreviewTitle}
              </Dialog.Title>
              <Dialog.Close
                aria-label="Tutup"
                className="brutal-border flex size-8 items-center justify-center bg-gk-black text-gk-white"
              >
                <X className="size-4" />
              </Dialog.Close>
            </div>
            {image ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL */}
                <img
                  src={image.url}
                  alt={copy.leaderboardTitle}
                  className="brutal-border mx-auto max-h-[55dvh] w-auto"
                />
                {canShareFile ? (
                  <Button
                    type="button"
                    variant="black"
                    onClick={() => navigator.share({ files: [image.file] }).catch(() => {})}
                  >
                    <Share2 className="size-4" />
                    {copy.imageShareButton}
                  </Button>
                ) : null}
                <a href={image.url} download={FILE_NAME} className={buttonVariants({ variant: "outline" })}>
                  <Download className="size-4" />
                  {copy.imageSaveButton}
                </a>
              </>
            ) : null}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
