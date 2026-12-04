type BrandColor = "red" | "blue" | "black" | "mustard" | "white";

export interface QuizTheme {
  label: string;
  ribbon: string;
  /** Classes for the start-screen header block. */
  header: string;
  /** Classes for the scrolling strip above the quiz. */
  ticker: string;
  words: string[];
  emojis: string[];
  /** Brand colours for the shareable leaderboard image. */
  image: { head: BrandColor; title: BrandColor };
}

export const QUIZ_THEMES = {
  jumat: {
    label: "Jumat Berkah",
    ribbon: "JUMAT BERKAH",
    header: "bg-gk-mustard text-gk-black",
    ticker: "bg-gk-red text-gk-white",
    words: ["Jumat Berkah", "Adu tepat", "Adu cepat", "Ada hadiah"],
    emojis: ["🌙", "✨", "🕌", "⭐"],
    image: { head: "red", title: "mustard" },
  },
  ramadan: {
    label: "Ramadan",
    ribbon: "RAMADAN",
    header: "bg-gk-blue text-gk-white",
    ticker: "bg-gk-blue text-gk-white",
    words: ["Ramadan Kareem", "Ngabuburit seru", "Adu cepat", "Ada hadiah"],
    emojis: ["🌙", "🏮", "✨", "🌴"],
    image: { head: "blue", title: "mustard" },
  },
  merdeka: {
    label: "Kemerdekaan",
    ribbon: "MERDEKA!",
    header: "bg-gk-red text-gk-white",
    ticker: "bg-gk-red text-gk-white",
    words: ["Merdeka!", "Semangat juang", "Adu cepat", "Ada hadiah"],
    emojis: ["🎈", "🎆", "✨", "🎉"],
    image: { head: "red", title: "white" },
  },
  umum: {
    label: "Quiz Umum (pesta)",
    ribbon: "QUIZ TIME",
    header: "bg-gk-black text-gk-white",
    ticker: "bg-gk-black text-gk-mustard",
    words: ["Quiz Time", "Adu tepat", "Adu cepat", "Ada hadiah"],
    emojis: ["🎉", "⚡", "🏆", "✨"],
    image: { head: "black", title: "mustard" },
  },
} satisfies Record<string, QuizTheme>;

export type QuizThemeId = keyof typeof QUIZ_THEMES;

export function resolveTheme(id: string | null | undefined): { id: QuizThemeId; theme: QuizTheme } {
  const key = (id && Object.hasOwn(QUIZ_THEMES, id) ? id : "jumat") as QuizThemeId;
  return { id: key, theme: QUIZ_THEMES[key] };
}
