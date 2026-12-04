export const QUIZ_DEVICE_COOKIE = "gk-quiz-device";

// Sanity hides documents whose id contains a dot from anonymous requests.
// The dataset is public, so quizzes (with their answer keys) must use this.
export const QUIZ_ID_PREFIX = "quiz.";

export function newQuizId(): string {
  return `${QUIZ_ID_PREFIX}${crypto.randomUUID()}`;
}

export interface QuizSchedule {
  opensAt?: string | null;
  closesAt?: string | null;
}

export type QuizPhase = "upcoming" | "open" | "closed";

export function quizPhase({ opensAt, closesAt }: QuizSchedule, now = Date.now()): QuizPhase {
  if (opensAt && now < Date.parse(opensAt)) return "upcoming";
  if (closesAt && now >= Date.parse(closesAt)) return "closed";
  return "open";
}

// An open quiz wins, then the next one to open, then the last one to close.
export function pickCurrentQuiz<T extends QuizSchedule>(quizzes: T[], now = Date.now()): T | null {
  const inPhase = (phase: QuizPhase) => quizzes.filter((q) => quizPhase(q, now) === phase);
  return (
    inPhase("open")[0] ??
    inPhase("upcoming").sort((a, b) => Date.parse(a.opensAt!) - Date.parse(b.opensAt!))[0] ??
    inPhase("closed").sort((a, b) => Date.parse(b.closesAt!) - Date.parse(a.closesAt!))[0] ??
    null
  );
}

export function formatWib(iso: string): string {
  const text = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
  return `${text} WIB`;
}

export function normalizeName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

// Fallbacks for every field of the editable "quizCopy" document.
export const QUIZ_COPY_DEFAULTS = {
  metaTitle: "Quiz Jumat Berkah",
  metaDescription: "Jawab cepat, jawab benar. Berani coba?",
  introBadge: "Waktunya Quiz",
  chipCount: "{jumlah} soal doang",
  chipLogin: "Gak usah login",
  chipChance: "Sekali jawab",
  prizeTitle: "Hadiahnya nih!",
  chipSpecial: "+ soal spesial",
  specialBadge: "Garuda Keadilan Time!",
  specialNote: "Soal spesial penutup. Anak GK pasti tahu!",
  nameLabel: "Kenalan dulu, nama kamu?",
  namePlaceholder: "Nama panggilan juga boleh",
  startButton: "Gas, mulai!",
  timerNote: "Timer langsung jalan pas kamu klik. Kalau skornya seri, yang paling cepat menang.",
  nextButton: "Next",
  submitButton: "Kirim, gas!",
  resultPerfect: "Gokil, benar semua!",
  resultGood: "Dikit lagi sempurna!",
  resultOkay: "Not bad lah ya",
  resultZero: "Belum rezeki, bestie",
  resultNote: "Jawaban kamu udah aman tersimpan. Pemenangnya diumumkan di grup WhatsApp, stay tuned!",
  shareButton: "Flex di WhatsApp",
  imageButton: "Share sebagai gambar",
  imagePreviewTitle: "Preview gambar",
  imageShareButton: "Bagikan gambar",
  imageSaveButton: "Simpan gambar",
  boardShareButton: "Share leaderboard",
  boardShareText: "Klasemen sementara {judul}: {podium}. Berani geser posisi mereka?",
  shareOtherButton: "Share ke sosmed",
  shareCopied: "Link tersalin!",
  inviteButton: "Ajak teman via WhatsApp",
  inviteText: "Ada Quiz Jumat Berkah dari GK Bekasi! Adu tepat, adu cepat. Ikutan yuk:",
  shareText: "Aku benar {skor}/{total} di {judul}, cuma {detik} detik. Kamu berani ngalahin?",
  closesNote: "Ditutup {waktu}",
  upcomingTitle: "Ssst... soalnya lagi diracik",
  upcomingTeaser: "Jangan kedip, hitung mundurnya udah jalan 👀",
  upcomingBody: "Pintunya dibuka {waktu}. Siapin jempol dan ingatan kamu, karena yang paling tepat dan paling cepat bakal naik podium.",
  closedTitle: "Quiz udah ditutup",
  closedBody: "Makasih udah ikutan. Pemenangnya diumumkan di grup WhatsApp.",
  leaderboardTitle: "Leaderboard",
  leaderboardCount: "{jumlah} peserta",
  leaderboardRank: "Kamu di peringkat #{peringkat}",
  leaderboardEmpty: "Belum ada yang submit. Jadi yang pertama, yuk!",
  leaderboardSearch: "Cari nama",
  leaderboardYou: "Kamu",
  emptyTitle: "Quiz-nya belum mulai",
  emptyBody: "Sabar ya bestie. Info quiz berikutnya bakal muncul di grup WhatsApp GK Bekasi, jadi jangan di-mute dulu.",
};

export type QuizCopy = typeof QUIZ_COPY_DEFAULTS;

// An empty or missing field in Studio falls back to the default.
export function resolveQuizCopy(saved: Partial<Record<keyof QuizCopy, string>> | null): QuizCopy {
  const copy = { ...QUIZ_COPY_DEFAULTS };
  for (const key of Object.keys(copy) as (keyof QuizCopy)[]) {
    const value = saved?.[key]?.trim();
    if (value) copy[key] = value;
  }
  return copy;
}

export function fillTemplate(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key) => String(values[key] ?? match));
}
