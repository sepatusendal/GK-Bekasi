import { defineField, defineType } from "sanity";

export const quizAttempt = defineType({
  name: "quizAttempt",
  title: "Jawaban Quiz (Leaderboard)",
  type: "document",
  fields: [
    defineField({
      name: "quiz",
      title: "Quiz",
      type: "reference",
      to: [{ type: "quiz" }],
      readOnly: true,
    }),
    defineField({
      name: "name",
      title: "Nama",
      type: "string",
      readOnly: true,
    }),
    defineField({
      name: "normalizedName",
      title: "Nama (dinormalisasi)",
      type: "string",
      description: "Buat cek duplikat, jangan diedit.",
      readOnly: true,
      hidden: true,
    }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      options: { list: ["started", "completed"] },
      readOnly: true,
      hidden: true,
    }),
    defineField({
      name: "startedAt",
      title: "Mulai",
      type: "datetime",
      readOnly: true,
    }),
    defineField({
      name: "submittedAt",
      title: "Submit",
      type: "datetime",
      readOnly: true,
    }),
    defineField({
      name: "durationMs",
      title: "Durasi (ms)",
      type: "number",
      readOnly: true,
    }),
    defineField({
      name: "score",
      title: "Skor",
      type: "number",
      readOnly: true,
    }),
    defineField({
      name: "total",
      title: "Total Soal",
      type: "number",
      readOnly: true,
    }),
  ],
  orderings: [
    {
      title: "Leaderboard (skor, lalu kecepatan)",
      name: "leaderboard",
      by: [
        { field: "score", direction: "desc" },
        { field: "durationMs", direction: "asc" },
      ],
    },
    {
      title: "Terbaru",
      name: "createdDesc",
      by: [{ field: "_createdAt", direction: "desc" }],
    },
  ],
  preview: {
    select: { title: "name", score: "score", total: "total", durationMs: "durationMs", status: "status" },
    prepare: ({ title, score, total, durationMs, status }) => ({
      title,
      subtitle:
        status === "completed"
          ? `${score ?? 0}/${total ?? 0} · ${Math.round((durationMs ?? 0) / 1000)}s`
          : "Belum submit",
    }),
  },
});
