import React, { useId } from "react";

const ink = "#092e32";
const cream = "#fff1ce";
const coral = "#ef4620";
const homes = [
  [184, 98, 40, 66],
  [227, 120, 47, 57],
  [267, 158, 30, 56],
  [296, 177, 34, 41],
  [332, 200, 43, 31],
  [136, 112, 54, 89],
  [85, 83, 55, 115],
  [44, 113, 56, 100],
  [207, 160, 36, 66],
  [250, 199, 50, 44],
  [144, 194, 52, 60],
  [70, 189, 69, 64],
  [112, 233, 56, 68],
  [186, 227, 46, 60],
  [230, 253, 33, 37],
  [265, 238, 32, 31],
  [303, 224, 32, 37],
  [335, 227, 21, 27],
];
function House({
  x,
  y,
  w,
  h,
  i,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  i: number;
}) {
  const face = [cream, "#ffac73", "#ffcf49", "#fa6b40", "#fff9dc"][i % 5];
  return (
    <g transform={`translate(${x} ${y})`}>
      <path fill={face} d={`M0 0h${w}v${h}H0Z`} />
      <path
        fill={i % 2 ? "#ca492c" : "#da7751"}
        d={`M0 0l${w * 0.29} -6V${h}H0Z`}
      />
      <path fill="#ab3923" d={`M-2 0l8 -6h${w - 8}l4 7Z`} />
      <path stroke={cream} strokeWidth="2" d={`M0 1h${w}`} />
      {Array.from({ length: Math.floor(h / 16) }, (_, j) => (
        <g key={j} transform={`translate(0 ${j * 16 + 6})`}>
          <path fill={ink} d={`M${w * 0.4} 0h4v8h-4z M${w * 0.74} 0h4v8h-4z`} />
          {w > 37 && (
            <path fill={ink} d={`M${w * 0.55} 0h4v8h-4z M4 0h3v7H4z`} />
          )}
          {(i + j) % 3 === 0 && (
            <path
              stroke={ink}
              strokeWidth="1.6"
              d={`M${w * 0.34} 6h${w * 0.6}m0 3h-${w * 0.6}`}
            />
          )}
        </g>
      ))}
    </g>
  );
}

function Cypress({ x, y, h }: { x: number; y: number; h: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${h / 100})`}>
      <path
        fill={ink}
        d="M-2 0v-14Q-10-16-7-40L-8-43Q-4-91 0-100Q4-92 6-72L5-70Q12-16 2-14V0Z"
      />
      <path fill="#326040" d="M2-24Q6-60 0-93L4-76L3-75Q9-35 2-24" />
    </g>
  );
}

function Boat({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path fill={cream} d="M-19 0L0-55V0ZM3 0V-46L15-2Z" />
      <path fill={coral} d="M2-55l9 3-9 3Z" />
      <path fill={ink} d="M-22 2L21 1L15 7H-16Z" />
      <path stroke={cream} strokeWidth="2" d="M-23 8h52m-34 5h12m-10 5h7" />
    </g>
  );
}

function Lemon({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <path
        fill="#ffd220"
        d="M-6 1Q0-5 7 1C46 9 34 69 6 78L2 84L-5 83L-8 78C-36 69-44 10-6 1"
      />
      <path fill="#ffa216" d="M11 4C49 31 18 77-3 75L0 81C29 72 47 18 11 4" />
      <path fill="#fff68c" d="M-25 37Q-27 11-6 8Q-17 15-25 37" />
      {Array.from({ length: 20 }, (_, i) => (
        <circle
          key={i}
          cx={7 + 13 * Math.sin(i * 12)}
          cy={28 + ((i * 7) % 34)}
          r=".9"
          fill="#e59010"
        />
      ))}
    </g>
  );
}

export default function Coast({
  dusk,
  label,
}: {
  dusk: boolean;
  label: string;
}) {
  const grain = useId();
  return (
    <svg viewBox="0 0 760 382" role="img" aria-label={label} width="100%">
      <defs>
        <filter id={grain}>
          <feTurbulence
            baseFrequency=".58"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <path fill={dusk ? "#ff9c7c" : "#ffe5b8"} d="M0 0H760V382H0Z" />
      <circle cx="488" cy="91" r="47" fill={dusk ? "#fff59d" : coral} />
      <path
        fill="#fffae4"
        d="M244 58l53-6q29-17 43-5q31-7 45 6l36 3ZM390 127l64-3q15-8 32-2l47 5Z"
      />
      <path
        fill="#84b4c2"
        d="M0 15L91 0l61 22 37 2 45 22 21 2 42 31 47 7 38 30 65 19 25 20 40 17H0Z"
      />
      <path
        fill="#317594"
        d="M0 0L160 54l30 10 51 7 30 26 47 11 41 22 33 6 30 23 38 10H0ZM535 171l23-9 34-5 25-13 44-8 39-30 60-22v87"
      />
      <path fill={dusk ? "#343880" : "#0758aa"} d="M0 168H760V382H0Z" />
      <path
        fill="#0084b7"
        d="M340 178l120 7-72 5 110 6-113 5 28 7-42 19 192 14-141 9 58 6-87 15 15 7-65 26-134 60Z"
      />
      <path
        fill="#1bb4b8"
        d="M322 214l63 4-51 24 65 1-27 13 41 4-52 6 4 13-54 17 49 9-81 11 17 10-131 56H0Z"
      />
      {Array.from({ length: 160 }, (_, i) => (
        <path
          key={i}
          stroke={i % 3 ? cream : "#23d5d5"}
          opacity={i % 4 === 0 ? 0.85 : 0.45}
          strokeWidth={1 + (i % 2)}
          d={`M${230 + ((i * 137) % 540)} ${172 + ((i * i * 11) % 210)}l${4 + (i % 21)} -1`}
        />
      ))}
      <path
        fill="#126354"
        d="M0 43L124 72l71 15 55 47 55 17 21 24 39 15 33 23-64 7 21 45-85 29L82 382H0Z"
      />
      <path
        fill="#bd653e"
        d="M55 164L343 232l33 14-22 5-6 17-31 3-35 26-33 5-42 32-50 8-61 40H0Z"
      />
      <path
        fill="#ffbf71"
        d="M104 302L253 282l50-18 47-8-32 12-30 24-46 13-35 30-36 5-60 42Z"
      />
      {[
        [67, 131, 118],
        [108, 125, 124],
        [169, 145, 102],
        [188, 126, 67],
        [260, 165, 56],
        [288, 182, 48],
        [370, 213, 42],
      ].map(([x, y, h]) => (
        <Cypress key={x} x={x} y={y} h={h} />
      ))}
      {homes.map(([x, y, w, h], i) => (
        <House key={i} x={x} y={y} w={w} h={h} i={i} />
      ))}
      <g transform="translate(180 142)">
        <path fill={cream} d="M0 89V0H35V89Z" />
        <path fill="#ffa44c" d="M0 89V0H10V89Z" />
        <path fill={coral} d="M-2 0Q0-22 17-30Q36-21 37 0Z" />
        <path fill="#ffb423" d="M10 0Q10-24 18-30Q30-20 30 0Z" />
        <path
          fill={ink}
          d="M16-29v-17h2v17zm-5-13h12v2H11ZM14 19V9a3 3 0 0 1 6 0v10ZM24 19V9a3 3 0 0 1 6 0v10Z"
        />
        <path stroke={coral} strokeWidth="3" d="M-2 1H37M-2 23H37M-2 47H37" />
        <circle cx="22" cy="35" r="8" fill={ink} />
        <path stroke={cream} d="M22 29V35L26 39" />
      </g>
      <Boat x={524} y={264} s={1.22} />
      <Boat x={607} y={201} s={0.47} />
      <Boat x={404} y={318} s={0.6} />
      <path fill={ink} d="M0 168L70 252l24-12 64 63 47-17 25 37-33 59H0Z" />
      <Cypress x={40} y={332} h={270} />
      <Cypress x={87} y={318} h={171} />
      <Cypress x={130} y={339} h={90} />
      {Array.from({ length: 120 }, (_, i) => (
        <circle
          key={i}
          cx={((i * 71) % 250) - 12}
          cy={310 + ((i * i) % 100) + Math.sin(((i * 71) % 250) / 26) * 25}
          r={3 + (i % 10)}
          fill={[ink, "#165a3e", "#e93426", "#fa6434", "#ffb538"][i % 5]}
        />
      ))}
      <path
        d="M768-7Q698 30 590 45M698 15Q687 76 627 130M704 23L740 165"
        fill="none"
        stroke={ink}
        strokeWidth="10"
      />
      {[
        [656, 31, -70],
        [635, 38, -116],
        [643, 43, 141],
        [706, 22, -105],
        [717, 42, -16],
        [738, 57, 48],
        [707, 99, 110],
        [734, 111, 79],
        [746, 125, 35],
        [770, 164, 104],
        [619, 60, 105],
      ].map(([x, y, r]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path fill={ink} d="M0 0Q33-42 100-11Q45 28 0 0" />
          <path fill="#196145" d="M0 0Q37-15 91-10Q45 22 0 0" />
        </g>
      ))}
      <Lemon x={610} y={40} r={26} />
      <Lemon x={679} y={79} r={-12} />
      <path
        fill={ink}
        d="M760 302q-44 3-88 80h88ZM759 350q-27-91-59-102q-14 61 59 102M746 356Q690 303 625 319Q658 363 746 356M717 378Q656 342 562 371L585 382H715"
      />
      <path
        filter={`url(#${grain})`}
        opacity=".27"
        style={{ mixBlendMode: "multiply" }}
        d="M0 0H760V382H0Z"
      />
    </svg>
  );
}
