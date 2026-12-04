const STARS = [
  { x: 44, y: 62, delay: "" },
  { x: 196, y: 78, delay: "[animation-delay:0.7s]" },
  { x: 82, y: 22, delay: "[animation-delay:1.4s]" },
];

function Lantern({ x, length, delay }: { x: number; length: number; delay?: string }) {
  return (
    <g className={`origin-top animate-gk-wiggle [transform-box:fill-box] ${delay ?? ""}`}>
      <path d={`M${x} 0v${length}`} fill="none" strokeWidth="2.5" />
      <path d={`M${x - 8} ${length + 7}l8-7 8 7z`} className="fill-gk-black" />
      <path d={`M${x - 10} ${length + 7}h20l4 12-6 14h-16l-6-14z`} className="fill-gk-mustard" />
      <path d={`M${x} ${length + 8}v24`} fill="none" strokeWidth="2" />
      <path d={`M${x - 6} ${length + 33}h12v5h-12z`} className="fill-gk-black" />
    </g>
  );
}

export function QuizIllustration() {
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

      <Lantern x={22} length={30} />
      <Lantern x={218} length={46} delay="[animation-delay:0.9s]" />

      {/* Crescent */}
      <path
        d="M176 14a20 20 0 1 0 20 31 17 17 0 0 1-20-31z"
        className="animate-gk-float fill-gk-mustard"
      />

      {STARS.map((star) => (
        <path
          key={star.x}
          d={`M${star.x} ${star.y - 8}l2.5 5.500 5.500 2.500-5.500 2.500-2.5 5.500-2.5-5.500-5.500-2.500 5.500-2.500z`}
          className={`origin-center animate-gk-pulse-soft fill-gk-red [transform-box:fill-box] ${star.delay}`}
          strokeWidth="2"
        />
      ))}

      {/* Minarets */}
      {[54, 170].map((x) => (
        <g key={x}>
          <rect x={x} y="76" width="16" height="76" className="fill-gk-white" />
          <rect x={x - 3} y="92" width="22" height="7" className="fill-gk-mustard" />
          <path d={`M${x - 1} 76q9-26 18 0z`} className="fill-gk-red" />
          <path d={`M${x + 8} 63v-9`} fill="none" />
        </g>
      ))}

      {/* Dome and hall */}
      <path d="M84 108c-4-22 20-30 36-48 16 18 40 26 36 48z" className="fill-gk-red" />
      <path d="M120 60V48" fill="none" />
      <path d="M123 34a8 8 0 1 0 7 12 7 7 0 0 1-7-12z" className="fill-gk-mustard" strokeWidth="2" />
      <rect x="78" y="108" width="84" height="44" className="fill-gk-white" />
      <path d="M108 152v-18q0-10 12-18 12 8 12 18v18z" className="fill-gk-blue" />
      {[91, 149].map((x) => (
        <path key={x} d={`M${x - 6} 140v-12q0-5 6-9 6 4 6 9v12z`} className="fill-gk-mustard" />
      ))}

      {/* Ribbon */}
      <path d="M40 152h160l-9 15 9 15H40l9-15z" className="fill-gk-black" />
      <text
        x="120"
        y="172"
        textAnchor="middle"
        strokeWidth="0"
        className="fill-gk-white text-[14px] font-bold tracking-widest"
      >
        JUMAT BERKAH
      </text>
    </svg>
  );
}
