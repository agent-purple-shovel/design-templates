import React from "react";

export function Emblem() {
  return (
    <svg
      viewBox="0 0 48 48"
      width="42"
      height="42"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      {Array.from({ length: 14 }, (_, i) => (
        <ellipse
          key={i}
          cx="24"
          cy="14"
          rx="5.8"
          ry="12"
          transform={`rotate(${(i * 360) / 14} 24 24)`}
        />
      ))}
    </svg>
  );
}

function Leaf({
  x,
  y,
  a,
  s = 1,
}: {
  x: number;
  y: number;
  a: number;
  s?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
      <path fill="#83823e" d="M0 0Q18 -27 52 -9Q31 13 0 0" />
      <path fill="#505c25" d="M0 0Q26 -9 52 -9Q31 13 0 0" />
      {Array.from({ length: 16 }, (_, i) => (
        <path
          key={i}
          d={`M${5 + i * 2} ${-2 - i * 0.41}l10 -7m-10 7l9 5`}
          stroke="#efe1a2"
          strokeWidth=".6"
          opacity=".5"
        />
      ))}
    </g>
  );
}

function Fruit({ colour }: { colour: string }) {
  return (
    <g>
      <path
        fill="none"
        stroke="#70532d"
        strokeWidth="2"
        d="M40 42 Q41 25 68 7"
      />
      <Leaf x={55} y={18} a={180} s={0.83} />
      <Leaf x={50} y={23} a={57} />
      <path
        fill={colour}
        d="M31 31C49 12 80 52 52 72S-1 58 18 38Q25 31 31 31"
      />
      <path
        fill="#674812"
        opacity=".32"
        d="M49 30C85 62 26 101 13 58 Q56 79 49 30"
      />
      {Array.from({ length: 240 }, (_, i) => {
        const r = 23 * Math.sqrt(i / 240);
        return (
          <circle
            key={i}
            cx={37 + r * Math.cos(i * 2.4)}
            cy={52 + r * Math.sin(i * 2.4)}
            r={0.25 + (i % 3) * 0.28}
            fill={i % 3 ? "#fff9cf" : "#726425"}
            opacity=".58"
          />
        );
      })}
    </g>
  );
}

function Bud({ colour }: { colour: string }) {
  return (
    <g>
      <Leaf x={49} y={52} a={45} s={0.83} />
      <Leaf x={45} y={48} a={139} />
      {Array.from({ length: 32 }, (_, i) => (
        <g
          key={i}
          transform={`rotate(${137 * i} 44 37) translate(44 37) scale(${1 - i * 0.024})`}
        >
          <path
            fill={colour}
            stroke="#8a3929"
            strokeWidth=".45"
            d="M0 0 Q-28 -22 -15 -32 Q-9 -39 -4 -34 Q13 -42 17 -29 Q22 -12 0 0"
          />
          <path
            fill="#fff1d9"
            opacity=".58"
            d="M-14 -12Q-27 -28 -12 -34Q-7 -37 -4 -34 Q14 -41 17 -29 Q6 -33 4 -29Q-13 -34 -14 -12"
          />
          <path
            fill="#531933"
            opacity=".35"
            d="M0 0Q-15 -15 -7 -28Q-7 -14 11 -20Z"
          />
        </g>
      ))}
    </g>
  );
}

function Wood() {
  return (
    <g>
      <Leaf x={38} y={44} a={-49} />
      <Leaf x={39} y={43} a={-14} />
      {[
        [12, 55, -36],
        [23, 68, -23],
        [41, 62, -54],
      ].map(([x, y, a]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}>
          <path fill="#ab6036" d="M0 -9H50Q59 -1 51 9H0Z" />
          <path fill="#68311a" d="M0 1L54 -2L51 9H0Z" />
          {Array.from({ length: 14 }, (_, i) => (
            <path
              key={i}
              d={`M0 ${i - 7}l${50 - (i % 4) * 4} ${(i % 3) - 1}`}
              stroke={i % 2 ? "#431e0a" : "#ffce81"}
              opacity=".65"
            />
          ))}
          {[9, 6, 3].map((r) => (
            <ellipse
              key={r}
              rx={r * 0.78}
              ry={r}
              fill="#e6a664"
              stroke="#814622"
            />
          ))}
        </g>
      ))}
    </g>
  );
}

export default function Specimen({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 88 84" aria-hidden="true" className="bloom-sample">
      {name === "Bergamot" || name === "Mandarin" ? (
        <Fruit colour={name === "Bergamot" ? "#dfc335" : "#ed842d"} />
      ) : name === "Sandalwood" ? (
        <Wood />
      ) : name === "Amber" ? (
        <g fill="#bc5d08">
          <path d="M7 62L18 31L43 16L55 42L75 38L84 63L43 76Z" />
          <path
            fill="#f2ad2c"
            d="M7 62L18 31L43 16L32 44L55 42L43 76ZM55 42L75 38L84 63Z"
          />
          <path fill="#96460b" d="M7 62L32 44L43 76L55 42L84 63L43 76Z" />
        </g>
      ) : name === "Pink pepper" ? (
        <g>
          <Leaf x={65} y={13} a={90} />
          <path d="M68 8L27 65" stroke="#735021" />
          {Array.from({ length: 24 }, (_, i) => (
            <g
              key={i}
              transform={`translate(${41 + Math.cos(i * 3) * i} ${18 + 2 * i})`}
            >
              <circle r="8" fill="#932a27" />
              <circle cy="-2" r="6" fill="#cf5147" />
              <circle cx="-2" cy="-4" r="2" fill="#ffd1b1" />
            </g>
          ))}
        </g>
      ) : (
        <Bud
          colour={
            name === "Peony"
              ? "#ed686a"
              : name === "Iris"
                ? "#9e71ac"
                : name === "Marigold"
                  ? "#f69c25"
                  : "#e3cdaf"
          }
        />
      )}
    </svg>
  );
}
