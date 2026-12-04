import { resolveTheme, type QuizThemeId } from "@/lib/quiz-themes";

const SPARKLE = "l2.5 5.5 5.5 2.5-5.5 2.5-2.5 5.5-2.5-5.5-5.5-2.5 5.5-2.5z";
const CRESCENT = "M176 14a20 20 0 1 0 20 31 17 17 0 0 1-20-31z";

function Sparkle({ x, y, delay = "" }: { x: number; y: number; delay?: string }) {
  return (
    <path
      d={`M${x} ${y - 8}${SPARKLE}`}
      className={`origin-center animate-gk-pulse-soft fill-gk-red [transform-box:fill-box] ${delay}`}
      strokeWidth="2"
    />
  );
}

function Lantern({ x, length, delay = "" }: { x: number; length: number; delay?: string }) {
  return (
    <g className={`origin-top animate-gk-wiggle [transform-box:fill-box] ${delay}`}>
      <path d={`M${x} 0v${length}`} fill="none" strokeWidth="2.5" />
      <path d={`M${x - 8} ${length + 7}l8-7 8 7z`} className="fill-gk-black" />
      <path d={`M${x - 10} ${length + 7}h20l4 12-6 14h-16l-6-14z`} className="fill-gk-mustard" />
      <path d={`M${x} ${length + 8}v24`} fill="none" strokeWidth="2" />
      <path d={`M${x - 6} ${length + 33}h12v5h-12z`} className="fill-gk-black" />
    </g>
  );
}

function Firework({ x, y, color, delay = "" }: { x: number; y: number; color: string; delay?: string }) {
  return (
    <g className={`origin-center animate-gk-pulse-soft [transform-box:fill-box] ${delay} ${color}`}>
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={`M${x} ${y - 9}v-11`} fill="none" strokeWidth="4" strokeLinecap="round" transform={`rotate(${i * 45} ${x} ${y})`} />
      ))}
    </g>
  );
}

function Mosque() {
  return (
    <>
      <Lantern x={22} length={30} />
      <Lantern x={218} length={46} delay="[animation-delay:0.9s]" />
      <path d={CRESCENT} className="animate-gk-float fill-gk-mustard" />
      <Sparkle x={44} y={62} />
      <Sparkle x={196} y={78} delay="[animation-delay:0.7s]" />
      <Sparkle x={82} y={22} delay="[animation-delay:1.4s]" />
      {[54, 170].map((x) => (
        <g key={x}>
          <rect x={x} y="76" width="16" height="76" className="fill-gk-white" />
          <rect x={x - 3} y="92" width="22" height="7" className="fill-gk-mustard" />
          <path d={`M${x - 1} 76q9-26 18 0z`} className="fill-gk-red" />
          <path d={`M${x + 8} 63v-9`} fill="none" />
        </g>
      ))}
      <path d="M84 108c-4-22 20-30 36-48 16 18 40 26 36 48z" className="fill-gk-red" />
      <path d="M120 60V48" fill="none" />
      <path d="M123 34a8 8 0 1 0 7 12 7 7 0 0 1-7-12z" className="fill-gk-mustard" strokeWidth="2" />
      <rect x="78" y="108" width="84" height="44" className="fill-gk-white" />
      <path d="M108 152v-18q0-10 12-18 12 8 12 18v18z" className="fill-gk-blue" />
      {[91, 149].map((x) => (
        <path key={x} d={`M${x - 6} 140v-12q0-5 6-9 6 4 6 9v12z`} className="fill-gk-mustard" />
      ))}
    </>
  );
}

function Ramadan() {
  const ketupat = (x: number, y: number) => (
    <g className="origin-top animate-gk-wiggle [transform-box:fill-box]">
      <path d={`M${x} ${y}l26 26-26 26-26-26z`} className="fill-gk-mustard" />
      <path d={`M${x - 13} ${y + 13}l26 26M${x + 13} ${y + 13}l-26 26`} fill="none" strokeWidth="2.5" />
      <path d={`M${x} ${y}c-8-14 10-16 4-26M${x - 4} ${y + 52}l-8 16M${x + 4} ${y + 52}l8 16`} fill="none" />
    </g>
  );
  return (
    <>
      <path d="M118 22a60 60 0 1 0 62 92 50 50 0 0 1-62-92z" className="animate-gk-float fill-gk-mustard" />
      <Lantern x={34} length={52} />
      <Lantern x={206} length={20} delay="[animation-delay:0.9s]" />
      {ketupat(158, 52)}
      <Sparkle x={66} y={32} />
      <Sparkle x={196} y={124} delay="[animation-delay:0.7s]" />
      <Sparkle x={46} y={134} delay="[animation-delay:1.4s]" />
    </>
  );
}

function Merdeka() {
  const flag = (x: number, flip: number) => (
    <g>
      <path d={`M${x} 152V50`} fill="none" strokeWidth="5" />
      <g className="animate-gk-float">
        <path d={`M${x} 52q${13 * flip}-9 ${26 * flip} 0t${26 * flip} 0v17q${-13 * flip} 9 ${-26 * flip} 0t${-26 * flip} 0z`} className="fill-gk-red" />
        <path d={`M${x} 69q${13 * flip}-9 ${26 * flip} 0t${26 * flip} 0v17q${-13 * flip} 9 ${-26 * flip} 0t${-26 * flip} 0z`} className="fill-gk-white" />
      </g>
      <circle cx={x} cy="46" r="6" className="fill-gk-mustard" />
    </g>
  );
  return (
    <>
      <Firework x={48} y={30} color="stroke-gk-red" />
      <Firework x={194} y={36} color="stroke-gk-blue" delay="[animation-delay:0.8s]" />
      <Firework x={120} y={22} color="stroke-gk-mustard" delay="[animation-delay:1.5s]" />
      {flag(64, -1)}
      {flag(176, 1)}
      <path d="M110 152l5-82h10l5 82z" className="fill-gk-white" />
      <path d="M104 70h32l-6 10h-20z" className="fill-gk-mustard" />
      <path d="M120 70c-14-8-6-20 0-30 6 10 14 22 0 30z" className="animate-gk-pulse-soft fill-gk-mustard" />
      <rect x="92" y="136" width="56" height="16" className="fill-gk-red" />
    </>
  );
}

function Party() {
  return (
    <>
      <Firework x={44} y={44} color="stroke-gk-blue" />
      <Firework x={196} y={40} color="stroke-gk-red" delay="[animation-delay:0.8s]" />
      <Sparkle x={72} y={110} />
      <Sparkle x={178} y={104} delay="[animation-delay:0.7s]" />
      <g className="animate-gk-float">
        <path d="M88 48H66q0 36 32 40M152 48h22q0 36-32 40" fill="none" strokeWidth="7" />
        <path d="M84 34h72v34q0 40-36 40T84 68z" className="fill-gk-mustard" />
        <path d="M120 48l6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2z" className="fill-gk-white" />
        <rect x="112" y="108" width="16" height="22" className="fill-gk-mustard" />
        <rect x="92" y="130" width="56" height="20" className="fill-gk-red" />
      </g>
      {[[28, 100, "fill-gk-red"], [212, 90, "fill-gk-blue"], [60, 20, "fill-gk-mustard"], [168, 16, "fill-gk-red"]].map(
        ([x, y, color]) => (
          <rect key={`${x}-${y}`} x={x as number} y={y as number} width="10" height="14" transform={`rotate(25 ${x} ${y})`} className={`animate-gk-pulse-soft ${color}`} />
        ),
      )}
    </>
  );
}

const SCENES: Record<QuizThemeId, () => React.ReactNode> = {
  jumat: Mosque,
  ramadan: Ramadan,
  merdeka: Merdeka,
  umum: Party,
};

export function QuizIllustration({ themeId }: { themeId?: string | null }) {
  const { id, theme } = resolveTheme(themeId);
  const Scene = SCENES[id];

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 190"
      className="mx-auto w-full max-w-72 shrink-0 select-none stroke-gk-black font-display"
      strokeWidth="3.5"
      strokeLinejoin="round"
    >
      {/* Eight-point star halo */}
      <g
        className="origin-center animate-gk-spin-slow fill-gk-mustard [animation-duration:30s] [transform-box:fill-box]"
        strokeWidth="0"
        opacity="0.28"
      >
        <rect x="60" y="30" width="120" height="120" />
        <rect x="60" y="30" width="120" height="120" transform="rotate(45 120 90)" />
      </g>

      <Scene />

      {/* Ribbon */}
      <path d="M40 152h160l-9 15 9 15H40l9-15z" className="fill-gk-black" />
      <text x="120" y="172" textAnchor="middle" strokeWidth="0" className="fill-gk-white text-[14px] font-bold tracking-widest">
        {theme.ribbon}
      </text>
    </svg>
  );
}
