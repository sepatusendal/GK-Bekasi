import { defineArrayMember, defineField, defineType } from "sanity";
import { QUIZ_ID_PREFIX } from "../../lib/quiz";
import { QUIZ_THEMES } from "../../lib/quiz-themes";

export const quiz = defineType({
  name: "quiz",
  title: "Quiz Jumat Berkah",
  type: "document",
  // Blocks publishing a quiz that anonymous API requests could read.
  validation: (Rule) =>
    Rule.custom((doc) => {
      const id = (doc as { _id?: string } | undefined)?._id?.replace(
        /^(drafts|versions\.[^.]+)\./,
        "",
      );
      return !id || id.startsWith(QUIZ_ID_PREFIX)
        ? true
        : "Kunci jawaban quiz ini bisa dibaca publik. Bikin lewat menu Quiz > Quiz Baru atau Duplikat.";
    }),
  fields: [
    defineField({
      name: "title",
      title: "Judul Quiz",
      type: "string",
      description: "Tampil di halaman quiz, misal \"Jumat Berkah #2\".",
      validation: (Rule) => Rule.required().max(80),
    }),
    defineField({
      name: "theme",
      title: "Tema",
      type: "string",
      options: {
        list: Object.entries(QUIZ_THEMES).map(([value, theme]) => ({ value, title: theme.label })),
        layout: "radio",
      },
      initialValue: "jumat",
      description: "Menentukan ilustrasi, warna, dan efek halaman quiz.",
    }),
    defineField({
      name: "heroImage",
      title: "Gambar Sendiri (opsional)",
      type: "image",
      description: "Poster atau ilustrasi pengganti gambar bawaan tema. Idealnya persegi atau 4:3.",
    }),
    defineField({
      name: "intro",
      title: "Intro / Hadiah",
      type: "string",
      description: "Teks pendek di atas pertanyaan, misal info hadiah.",
      validation: (Rule) => Rule.max(160),
    }),
    defineField({
      name: "prizes",
      title: "Daftar Hadiah",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      description: "Tampil di layar tunggu dan layar awal. Kosongin kalau nggak ada hadiah.",
      validation: (Rule) => Rule.unique().max(8),
    }),
    defineField({
      name: "questions",
      title: "Pertanyaan",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "question",
              title: "Pertanyaan",
              type: "string",
              validation: (Rule) => Rule.required().max(200),
            }),
            defineField({
              name: "options",
              title: "Pilihan Jawaban",
              type: "array",
              of: [defineArrayMember({ type: "string" })],
              validation: (Rule) => Rule.min(2).max(6).required(),
            }),
            defineField({
              name: "correctNumber",
              title: "Jawaban Benar (nomor pilihan)",
              type: "number",
              description:
                "1 = pilihan pertama, 2 = pilihan kedua, dst. Nggak pernah dikirim ke browser user.",
              validation: (Rule) =>
                Rule.required()
                  .integer()
                  .min(1)
                  .custom((value, context) => {
                    const options = (context.parent as { options?: string[] })?.options;
                    return !value || !options || value <= options.length
                      ? true
                      : `Cuma ada ${options.length} pilihan.`;
                  }),
            }),
            defineField({
              name: "isSpecial",
              title: "Soal Spesial?",
              type: "boolean",
              description: "Tampil beda, misalnya buat soal penutup. Poinnya sama dengan soal lain.",
              initialValue: false,
            }),
          ],
          preview: {
            select: { title: "question", isSpecial: "isSpecial" },
            prepare: ({ title, isSpecial }) => ({
              title,
              subtitle: isSpecial ? "⭐ Spesial" : undefined,
            }),
          },
        }),
      ],
      validation: (Rule) => Rule.min(1).required(),
    }),
    defineField({
      name: "opensAt",
      title: "Mulai",
      type: "datetime",
      description: "Kosongin kalau langsung dibuka.",
    }),
    defineField({
      name: "closesAt",
      title: "Selesai",
      type: "datetime",
      description: "Lewat jam ini jawaban nggak diterima. Kosongin kalau nggak ada batas.",
      validation: (Rule) =>
        Rule.custom((closesAt, context) => {
          const opensAt = context.document?.opensAt as string | undefined;
          return !closesAt || !opensAt || Date.parse(closesAt) > Date.parse(opensAt)
            ? true
            : "Jam selesai harus setelah jam mulai.";
        }),
    }),
    defineField({
      name: "isActive",
      title: "Tampilkan di Situs?",
      type: "boolean",
      description:
        "Matiin quiz lama sebelum ngaktifin yang baru. Buat ronde baru, bikin atau duplikat dokumen quiz: kalau dokumen lama diaktifin lagi, yang udah jawab nggak bisa ikut lagi.",
      initialValue: false,
    }),
  ],
  preview: {
    select: { title: "title", isActive: "isActive" },
    prepare: ({ title, isActive }) => ({
      title,
      subtitle: isActive ? "🟢 Aktif di situs" : "Nonaktif",
    }),
  },
});
