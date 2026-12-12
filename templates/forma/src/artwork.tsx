import type { CSSProperties } from "react";

export const ink = "#151415";
export const paper = "#FFF8E5";
export const blue = "#344BFA";
export const red = "#FF5027";
export const pink = "#FFABD3";
export const green = "#B9EB42";
export const yellow = "#FFDA32";
export const colours = [ink, paper, red, yellow, green, blue, pink];
export const W = 600;
export const H = 750;
export type Layer = {
  id: string;
  kind: keyof typeof drawings;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  colour: string;
  angle: number;
  opacity: number;
  text?: string;
};
function part(
  kind: Layer["kind"],
  name: string,
  x: number,
  y: number,
  w: number,
  h: number,
  colour: string,
  text?: string,
): Layer {
  return {
    id: name,
    kind,
    name,
    x,
    y,
    w,
    h,
    colour,
    text,
    angle: 0,
    opacity: 100,
  };
}
export const label = part("type", "Text", 166, 300, 268, 72, ink, "New text");
export const shape = part("disc", "Circle", 228, 303, 144, 144, blue);
export const initial = [
  part("sky", "Sky", 0, 0, W, H, pink),
  part("clouds", "Clouds", 0, 252, 600, 195, paper),
  part("hills", "Park", 0, 502, 600, 162, green),
  part("stars", "Sparkles", 36, 185, 528, 345, ink),
  part("limbs", "Arms and legs", 70, 291, 455, 296, ink),
  part("shoes", "Trainers", 74, 474, 498, 178, blue),
  part("hands", "Gloves", 22, 184, 546, 318, paper),
  part("caption", "Festival details", 28, 18, 544, 18, ink),
  part("type", "Headline", 20, 42, 560, 145, ink, "Groove"),
  part("footer", "Ticket", 0, 658, 600, 92, paper),
  part("type", "Date", 24, 681, 203, 45, ink, "14 NOV 26"),
  part("type", "Venue", 306, 683, 136, 20, ink, "Victoria Park"),
  part("type", "Location", 306, 706, 130, 19, ink, "Naarm, VIC"),
  part("bloom", "Flower", 144, 197, 308, 308, red),
];
function bloom() {
  return (
    <>
      <path
        d={
          Array.from({ length: 12 }, (_, i) => {
            const point = (r: number, d: number) =>
              [
                150 + r * Math.cos(((i * 30 + d) * Math.PI) / 180),
                150 + r * Math.sin(((i * 30 + d) * Math.PI) / 180),
              ].join(" ");
            return (
              (i === 0 ? "M" + point(97, -15) : "") +
              " C" +
              point(175, -20) +
              " " +
              point(175, 20) +
              " " +
              point(97, 15)
            );
          }).join("") + "Z"
        }
      />
      <g transform="translate(151 150) rotate(-12)">
        <circle r="90" fill={yellow} />
        <g fill={ink}>
          <ellipse cx="-20" cy="-23" rx="9" ry="24" />
          <ellipse cx="23" cy="-23" rx="9" ry="24" />
        </g>
        <path d="M-56 7 Q-2 48 58 6 C39 75 -34 81 -56 7Z" fill={ink} />
        <path
          fill="#FF827B"
          d="M-27 43 Q-17 28 0 39 Q16 26 29 41 Q4 63 -27 43Z"
        />
        <path d="M-63 14 Q-61 4 -49 1 M50 0 Q62 3 64 12" fill="none" />
      </g>
    </>
  );
}
function limbs() {
  return (
    <g fill="none" stroke="currentColor" strokeWidth="19">
      <path d="M201 359 Q99 336 82 430 M402 371 Q526 404 503 301" />
      <path
        d="M254 449 Q253 532 189 570 M348 458 Q359 549 432 553"
        strokeWidth="29"
      />
    </g>
  );
}
function hands() {
  return (
    <>
      <g transform="translate(82 415) rotate(16)">
        <path d="M-24 10 Q-47 21 -40 57 Q-34 73 -23 68 C-19 84 0 85 4 73 Q22 84 28 66 Q41 61 32 39 Q46 50 50 39 Q54 30 39 18 L23 9Z" />
        <path
          d="M-23 68 L-24 53 M4 73 L3 57 M28 66 L23 52 M32 39 Q25 35 24 28"
          fill="none"
        />
        <rect x="-30" y="-7" width="57" height="21" rx="10" />
      </g>
      <g transform="translate(504 304) rotate(11)">
        <path d="M-24 0 C-35 -12 -44 -32 -40 -45 Q-36 -55 -22 -50 C-41 -97 -29 -108 -18 -101 Q-10 -97 1 -59 C10 -87 20 -114 33 -105 Q46 -99 25 -54 Q51 -55 44 -34 Q44 -13 24 0Z" />
        <path
          d="M-22 -50 Q12 -54 13 -39 Q16 -26 -10 -30 Q0 -21 -1 -12 M25 -54 Q8 -59 9 -47 M44 -34 Q26 -11 12 -25 Q8 -29 13 -36 L24 -40"
          fill="none"
        />
        <rect x="-28" y="-4" width="58" height="21" rx="10" />
      </g>
    </>
  );
}
function shoes() {
  return (
    <>
      {[
        "translate(216 550) rotate(-12) scale(-.9 .9)",
        "translate(392 544) rotate(-25)",
      ].map((transform, i) => (
        <g key={i} transform={transform}>
          <path d="M-18 -20 L14 -34 L27 -8 L-4 4Z" fill={paper} />
          <path d="M-25 6 Q-25 -15 -15 -12 Q7 -2 25 -22 Q34 -31 41 -18 L64 8 C125 -32 175 9 155 58 Q150 80 102 82 L-20 79 Q-39 59 -25 6Z" />
          <path d="M84 64 Q94 3 151 9 Q165 23 156 58 L152 71Z" fill={paper} />
          <path
            d="M-32 57 Q43 65 105 59 Q139 57 158 42 L159 62 Q155 87 83 88 L-31 82Z"
            fill={paper}
          />
          <path
            d="M-8 18 Q4 48 34 28 L17 49 L-9 47Z"
            fill={paper}
            stroke="none"
          />
          {[0, 1, 2].map((n) => (
            <rect
              key={n}
              width="29"
              height="10"
              rx="5"
              fill={paper}
              transform={`translate(${24 + 12 * n} ${-5 + 10 * n}) rotate(-24)`}
            />
          ))}
        </g>
      ))}
    </>
  );
}
function spark(x: number, y: number, size: number) {
  return (
    <path
      key={x}
      transform={`translate(${x} ${y}) scale(${size / 100})`}
      d="M0 -50 Q4 -4 40 0 Q4 4 0 50 Q-4 4 -40 0 Q-4 -4 0 -50Z"
    />
  );
}
const drawings = {
  bloom,
  limbs,
  hands,
  shoes,
  sky: () => <rect width="600" height="750" stroke="none" />,
  type: (t?: string) => (
    <text
      y="86"
      x="0"
      fontSize="110"
      fontFamily="Arial, sans-serif"
      fontWeight="900"
      letterSpacing={(t?.length ?? 0) > 7 ? "-2" : "-5"}
      stroke="currentColor"
      strokeWidth={(t?.length ?? 0) > 7 ? "0" : "2"}
      textLength="394"
      lengthAdjust="spacingAndGlyphs"
    >
      {t}
    </text>
  ),
  disc: () => <circle cx="50" cy="50" r="50" stroke="none" />,
  caption: () => (
    <g
      fontFamily="Arial,sans-serif"
      fontWeight="800"
      fontSize="14"
      stroke="none"
    >
      <text y="14">✳︎ OPEN AIR MUSIC FESTIVAL</text>
      <path d="M240 9H422" stroke="currentColor" strokeWidth="2" />
      <text x="544" y="14" textAnchor="end">
        VOL. 03 / 2026
      </text>
    </g>
  ),
  clouds: () => (
    <path d="M-10 21 Q24 0 40 36 C49 11 90 16 88 50 Q147 66 89 75 H-10Z M610 112 C592 100 565 114 567 135 C545 123 521 139 528 155 Q476 154 491 178 Q498 189 610 184Z" />
  ),
  stars: () => (
    <g stroke="none">
      {spark(68, 40, 68)}
      {spark(93, 13, 21)}
      {spark(391, 41, 33)}
      {spark(444, 274, 54)}
      {spark(477, 269, 17)}
      {spark(91, 309, 32)}
      {spark(23, 170, 30)}
    </g>
  ),
  hills: () => (
    <>
      <path d="M-10 9 Q126 -19 353 107 Q500 -14 610 7 V170 H-10Z" />
      <path
        d="M353 107 Q384 124 398 139 M29 74l-4 -11m5 10 7 -7 M554 32l4 -9m-3 9 -7 -7 M279 111l-5 -9m6 9 7 -10 M555 125l-3 -9m4 8 6 -7"
        fill="none"
      />
      {[
        [66, 47],
        [318, 133],
        [494, 60],
        [40, 136],
      ].map(([x, y]) => (
        <g
          key={x}
          transform={`translate(${x} ${y}) rotate(-15)`}
          strokeWidth="2.5"
        >
          <path
            d="M-6 -7C-8 -23 11 -22 7 -6C25 -11 25 11 7 7C12 22 -11 24 -7 6C-24 11 -24 -12 -6 -7Z"
            fill={paper}
          />
          <circle r="5" fill={yellow} />
        </g>
      ))}
    </>
  ),
  footer: () => (
    <>
      <rect x="-4" y="0" width="608" height="98" />
      <path
        d="M251 62l32 -32m-30 0h30v30"
        strokeWidth="6"
        strokeLinecap="square"
        fill="none"
      />
      <g stroke={ink}>
        {Array.from({ length: 35 }, (_, i) => (
          <path
            key={i}
            d={`M${470 + i * 3} 24v44`}
            strokeWidth={[1, 3, 2, 1, 1, 3, 3, 1, 2][i % 9]}
            strokeLinecap="butt"
          />
        ))}
      </g>
    </>
  ),
};
const boxes: Record<Layer["kind"], string> = {
  bloom: "0 0 300 300",
  type: "0 0 400 100",
  sky: "0 0 600 750",
  limbs: "70 291 455 296",
  hands: "22 184 546 318",
  shoes: "74 474 498 178",
  caption: "0 0 544 18",
  clouds: "0 0 600 195",
  stars: "0 0 528 345",
  hills: "0 0 600 162",
  footer: "0 0 600 92",
  disc: "0 0 100 100",
};
export function bounds(l: Layer): CSSProperties {
  return {
    left: (l.x / W) * 100 + "%",
    top: (l.y / H) * 100 + "%",
    width: (l.w / W) * 100 + "%",
    height: (l.h / H) * 100 + "%",
    transform: `rotate(${l.angle}deg)`,
  };
}
export function Print({ layer: l }: { layer: Layer }) {
  return (
    <svg
      className="forma-print"
      aria-hidden="true"
      data-layer={l.id}
      viewBox={boxes[l.kind]}
      preserveAspectRatio="none"
      style={{ ...bounds(l), color: l.colour, opacity: l.opacity / 100 }}
      fill="currentColor"
      stroke={ink}
      strokeWidth="4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {drawings[l.kind](l.text)}
    </svg>
  );
}
