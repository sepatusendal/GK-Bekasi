import type { StructureResolver } from "sanity/structure";

// Quizzes and attempts are managed in the "Quiz" tool, which creates quizzes
// with private ids, so they are left out of the content list.
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Konten")
    .items([
      ...S.documentTypeListItems().filter(
        (item) => !["quiz", "quizAttempt", "quizCopy"].includes(item.getId() ?? ""),
      ),
      S.divider(),
      S.listItem()
        .id("quizCopy")
        .title("Teks Halaman Quiz")
        .child(S.document().schemaType("quizCopy").documentId("quizCopy")),
    ]);
