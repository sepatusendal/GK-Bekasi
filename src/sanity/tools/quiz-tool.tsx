"use client";

import { useCallback, useEffect, useState } from "react";
import { Badge, Box, Button, Card, Flex, Heading, Select, Stack, Text, TextInput } from "@sanity/ui";
import { useClient, type Tool } from "sanity";
import { useRouter } from "sanity/router";
import { apiVersion } from "../env";
import { formatWib, newQuizId, quizPhase } from "../../lib/quiz";

interface QuizDoc {
  _id: string;
  title?: string;
  isActive?: boolean;
  opensAt?: string;
  closesAt?: string;
}

interface Attempt {
  _id: string;
  name: string;
  score: number;
  total: number;
  durationMs: number;
  submittedAt: string;
}

const publishedId = (id: string) => id.replace(/^drafts\./, "");

// Names are typed by the public: neutralise anything a spreadsheet would run.
const csvCell = (value: string | number) => {
  const text = String(value);
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`;
};

function statusLabel(quiz: QuizDoc) {
  if (quiz._id.startsWith("drafts.")) return "Ada draft belum publish";
  if (!quiz.isActive) return "Nonaktif";
  return { upcoming: "Terjadwal", open: "Lagi dibuka", closed: "Sudah ditutup" }[quizPhase(quiz)];
}

function QuizTool() {
  const client = useClient({ apiVersion });
  const router = useRouter();
  const [quizzes, setQuizzes] = useState<QuizDoc[]>([]);
  const [selected, setSelected] = useState("");
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const quizId = selected || (quizzes[0] ? publishedId(quizzes[0]._id) : "");
  const quiz = quizzes.find((q) => publishedId(q._id) === quizId);

  const load = useCallback(async () => {
    try {
      const raw = client.withConfig({ perspective: "raw" });
      const docs = await raw.fetch<QuizDoc[]>(
        `*[_type == "quiz"] | order(_createdAt desc) { _id, title, isActive, opensAt, closesAt }`,
      );
      // A draft replaces its published version in the list.
      const byId = new Map<string, QuizDoc>();
      for (const doc of docs) {
        const id = publishedId(doc._id);
        if (!byId.has(id) || doc._id.startsWith("drafts.")) byId.set(id, doc);
      }
      setQuizzes([...byId.values()]);
      setAttempts(
        await raw.fetch<Attempt[]>(
          `*[_type == "quizAttempt" && status == "completed" && quiz._ref == $quizId]
            | order(score desc, durationMs asc, submittedAt asc)
            { _id, name, score, total, durationMs, submittedAt }`,
          { quizId: selected || docs.map((d) => publishedId(d._id))[0] || "" },
        ),
      );
      setError("");
    } catch (err) {
      setError((err as Error).message);
    }
  }, [client, selected]);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const subscription = client
      .listen(`*[_type in ["quiz", "quizAttempt"]]`, {}, { includeResult: false, visibility: "query" })
      .subscribe({ next: () => load(), error: (err: Error) => setError(err.message) });
    return () => {
      clearTimeout(first);
      subscription.unsubscribe();
    };
  }, [client, load]);

  const edit = (id: string) => router.navigateIntent("edit", { id, type: "quiz" });

  async function duplicate() {
    if (!quiz) return;
    try {
      const source = await client.withConfig({ perspective: "raw" }).getDocument(quiz._id);
      if (!source) return;
      const id = newQuizId();
      const copy: Record<string, unknown> = { ...source, _id: `drafts.${id}`, isActive: false };
      for (const key of ["_rev", "_createdAt", "_updatedAt", "opensAt", "closesAt"]) delete copy[key];
      await client.create(copy as { _id: string; _type: string });
      edit(id);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function remove(attempt: Attempt) {
    if (!window.confirm(`Hapus jawaban "${attempt.name}"? Nggak bisa dibatalin.`)) return;
    try {
      await client.delete(attempt._id);
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function exportCsv() {
    const rows = [
      ["Peringkat", "Nama", "Skor", "Total", "Detik", "Waktu Submit"],
      ...attempts.map((a, i) => [
        i + 1,
        a.name,
        a.score,
        a.total,
        (a.durationMs / 1000).toFixed(1),
        formatWib(a.submittedAt),
      ]),
    ];
    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `leaderboard-${quiz?.title ?? "quiz"}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const term = search.trim().toLowerCase();

  return (
    <Box padding={4} style={{ maxWidth: 760, margin: "0 auto", width: "100%" }}>
      <Stack gap={4}>
        <Flex align="center" justify="space-between" gap={3}>
          <Heading>Quiz</Heading>
          <Button text="Quiz Baru" tone="primary" onClick={() => edit(newQuizId())} />
        </Flex>

        {error ? (
          <Card padding={3} radius={2} tone="critical">
            <Text size={1}>{error}</Text>
          </Card>
        ) : null}

        {!quiz ? (
          <Text muted>Belum ada quiz. Klik &quot;Quiz Baru&quot; buat mulai.</Text>
        ) : (
          <>
            <Select value={quizId} onChange={(e) => setSelected(e.currentTarget.value)}>
              {quizzes.map((q) => (
                <option key={q._id} value={publishedId(q._id)}>
                  {q.title ?? "Tanpa judul"} ({statusLabel(q)})
                </option>
              ))}
            </Select>
            <Flex gap={2} wrap="wrap">
              <Button text="Edit" mode="ghost" onClick={() => edit(quizId)} />
              <Button text="Duplikat" mode="ghost" onClick={duplicate} />
              <Button text="Export CSV" mode="ghost" onClick={exportCsv} disabled={!attempts.length} />
            </Flex>
            <TextInput
              placeholder="Cari nama"
              value={search}
              onChange={(e) => setSearch(e.currentTarget.value)}
            />
            <Text size={1} muted>
              {attempts.length} jawaban masuk, update otomatis.
            </Text>
            <Stack gap={2}>
              {attempts.map((a, i) =>
                a.name.toLowerCase().includes(term) ? (
                  <Card key={a._id} padding={3} radius={2} border>
                    <Flex align="center" gap={3}>
                      <Badge tone={i < 3 ? "caution" : "default"}>#{i + 1}</Badge>
                      <Box flex={1}>
                        <Text>{a.name}</Text>
                      </Box>
                      <Text size={1}>
                        {a.score}/{a.total} · {(a.durationMs / 1000).toFixed(1)}s
                      </Text>
                      <Button text="Hapus" mode="bleed" tone="critical" onClick={() => remove(a)} />
                    </Flex>
                  </Card>
                ) : null,
              )}
            </Stack>
          </>
        )}
      </Stack>
    </Box>
  );
}

export const quizTool: Tool = { name: "quiz", title: "Quiz", component: QuizTool };
