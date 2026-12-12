import { memo, useId } from "react";
import { studies, type Study } from "./geometry";
const ink = "#3f2b18";
function noise(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}
function strokes(n: number, draw: (i: number, r: () => number) => string) {
  const r = noise(n + 1);
  return Array.from({ length: n }, (_, i) => draw(i, r))
    .join(" ")
    .replace(/\d+\.\d+/g, (m) => Number(m).toFixed(1));
}
const freckles = strokes(
  2500,
  (_, r) => `M${r() * 260} ${r() * 108}l${r() - 0.5} ${r() * 0.85}`,
);
const turf = strokes(
  320,
  (_, r) =>
    `M${126 + (r() - r()) * 110} ${157 + r() * r() * 14}l${r() * 9} -${r() * 2}`,
);
const grass = strokes(70, (_, r) => {
  const dir = r() > 0.5 ? 1 : -1;
  const h = r() * r() * 32 + 3;
  const x = dir * r() * 21;
  return `M${127 + dir * (32 + r() * 60)} ${157 + r() * 9}q${x * 0.4} -${h * 0.8} ${x} -${h}q${-x * 0.5} ${h * 0.6} ${-x + 2} ${h}`;
});
function Fern() {
  return (
    <g stroke="#49492b" strokeWidth=".8" fill="#85854d">
      <path fill="none" d="M0 0 Q15 -40 50 -52" />
      {Array.from({ length: 10 }, (_, i) => {
        const t = i / 10;
        return (
          <g
            key={i}
            transform={`translate(${30 * t + 20 * t * t} ${-80 * t + 28 * t * t}) rotate(${-64 + 46 * t}) scale(${1.1 - t * 0.65})`}
          >
            <path d="M0 0Q0 -12 12 -14Q9 -5 0 0 M2 0Q9 10 16 8Q12 1 2 0" />
          </g>
        );
      })}
    </g>
  );
}
const fungusInk = strokes(
  38,
  (i, r) =>
    `M${99 + i * 1.7} 84c${r() * 18} 40 -${r() * 16} 48 ${r() * 12 - 6} ${r() * 75 + 14}`,
);
function Mushroom({ art }: { art: keyof typeof studies }) {
  const s: Study = studies[art];
  const id = useId();
  const paint = (name: string) => "url(#" + id + name + ")";
  const cap = s.crown + " " + s.rim;
  const under = s.crown + " " + s.bottom;
  const { neck, y, base } = s;
  const ribs = strokes(s.kind === "folds" ? 32 : 98, (i, r) => {
    const x = 24 + i * (s.kind === "folds" ? 6.6 : 2.15);
    const dx = x - neck;
    return s.kind === "folds"
      ? `M${x} 40 Q${x + r() * 13} ${y - 16} ${neck + dx * 0.13} ${y + r() * 16}`
      : `M${neck + dx * 0.32} ${y + 23} Q${neck + dx * 0.95} ${y + 13} ${x} ${y - 18 + r() * 8}`;
  });
  return (
    <g
      fill="none"
      stroke={ink}
      strokeLinejoin="round"
      strokeLinecap="round"
      strokeWidth="1.35"
    >
      <defs>
        <clipPath id={id + "hat"}>
          <path d={cap} />
        </clipPath>
        <clipPath id={id + "leg"}>
          <path d={s.stalk} />
        </clipPath>
        <clipPath id={id + "lower"}>
          <path d={under} />
        </clipPath>
        <radialGradient id={id + "cap"} cx="32%" cy="16%" r="84%">
          <stop stopColor={s.light} />
          <stop offset=".5" stopColor={s.mid} />
          <stop offset="1" stopColor={s.shade} />
        </radialGradient>
        <linearGradient id={id + "stem"}>
          {["#987043", "#f3ddaa", "#fff6d9", "#d7b97d", "#805431"].map(
            (col, i) => (
              <stop key={col} offset={i / 4} stopColor={col} />
            ),
          )}
        </linearGradient>
      </defs>
      <path d={under} fill={s.kind === "folds" ? s.light : "#e8c995"} />
      <g clipPath={paint("lower")}>
        {s.kind === "pores" ? (
          <path d={freckles} strokeWidth="1.65" opacity=".78" />
        ) : (
          <>
            <path
              d={ribs}
              stroke={s.kind === "folds" ? s.shade : ink}
              strokeWidth={s.kind === "folds" ? 2 : 1}
            />
            <path
              d={ribs}
              transform="translate(1.2 0)"
              stroke="#fff1bf"
              strokeWidth=".7"
            />
          </>
        )}
      </g>
      <path d={s.stalk} fill={paint("stem")} />
      <g clipPath={paint("leg")}>
        <path
          d={fungusInk}
          opacity={s.mark === "lines" ? 0.72 : 0.28}
          strokeWidth=".85"
        />
        <path
          d={freckles}
          transform="translate(0 65)"
          opacity=".46"
          strokeWidth=".8"
        />
        {s.mark === "dots" && (
          <path
            d={strokes(
              68,
              (_, r) => `M${base - 32 + r() * 64} ${100 + r() * 55}l.5 1.2`,
            )}
            strokeWidth="2.7"
          />
        )}
        {s.mark === "lines" && (
          <path
            d={strokes(
              8,
              (i) => `M${neck - 9 + i * 3} ${y} q10 29 ${base - neck - 3} 60`,
            )}
            strokeWidth="1.6"
            opacity=".82"
          />
        )}
        <path d={`M80 ${y}h100`} strokeWidth="17" opacity=".32" />
      </g>
      {s.mark === "ring" && (
        <>
          <path
            d="M120 102 Q113 111 103 113 Q105 121 114 118 Q120 124 129 119 Q142 125 151 113 L138 101 Q130 106 120 102"
            fill={paint("stem")}
          />
          <path
            d="M119 107l-8 9m11 -8l-4 9m11 -11v12m6 -11l5 10"
            strokeWidth=".8"
          />
        </>
      )}
      <path d={cap} fill={paint("cap")} />
      <g clipPath={paint("hat")}>
        <path
          d={strokes(105, (i, r) => {
            const x = i * 2.5;
            return `M${x} 101Q${x} ${60 + r() * 50} ${x + (130 - x) * r()} ${s.top + r() * 59}`;
          })}
          fill="none"
          strokeWidth=".65"
          opacity=".45"
        />
        {s.kind === "folds" && (
          <path
            d="M62 42 Q107 33 127 41 Q137 46 187 37 Q145 48 133 59 Q113 44 62 42"
            fill={s.shade}
            stroke="none"
            opacity=".72"
          />
        )}
        <path d={freckles} opacity=".66" strokeWidth="1" />
        <path
          d={freckles}
          transform="translate(4 2)"
          stroke="#ffebba"
          strokeWidth=".9"
          opacity=".6"
        />
        {art === "parasol" && (
          <path
            d={strokes(
              56,
              (_, r) =>
                `M${41 + r() * 170} ${13 + r() * 70}q3 -${3 + r() * 5} ${4 + r() * 7} 0q-3 3 -7 1Z`,
            )}
            fill="#fff2cf"
            strokeWidth=".65"
          />
        )}
        <path
          d={cap}
          fill="none"
          stroke="#fff5cd"
          strokeWidth="4"
          opacity=".42"
        />
      </g>
      <path d={cap} fill="none" />
    </g>
  );
}
export const Plate = memo(function Plate({
  art,
}: {
  art: keyof typeof studies;
}) {
  const pair = art === "bell" || art === "ruffle";
  return (
    <svg viewBox="0 0 260 180" aria-hidden="true" className="plate">
      <path d={turf} stroke={ink} strokeWidth=".8" opacity=".8" />
      <path d={grass} fill="#95915b" stroke="#51492e" strokeWidth=".65" />
      <g
        transform={
          art === "funnel" || art === "bun"
            ? "translate(88 161) scale(-.92 .92)"
            : "translate(164 162) scale(.84 .84)"
        }
      >
        <Fern />
      </g>
      <g transform={pair ? "translate(25 0)" : "rotate(-3 130 160)"}>
        <Mushroom art={art} />
      </g>
      {pair && (
        <g transform="translate(-12 95) rotate(-18) scale(.54)">
          <Mushroom art={art} />
        </g>
      )}
      <path
        d={turf}
        stroke={ink}
        strokeWidth=".65"
        transform="translate(0 3)"
        opacity=".64"
      />
    </svg>
  );
});
