import { useId } from "react";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const walls = [
  "#fff8d9",
  "#f8ad76",
  "#fff1ce",
  "#ffce69",
  "#f39770",
  "#fffbea",
  "#f8c996",
];
function Villa({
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
  const floors = Math.max(1, Math.floor(h / 15));
  const cols = Math.max(1, Math.floor(w / 11));
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 0l${w} -2v${h}l-${w} 2z`} fill={walls[i % 7]} />
      <path
        d={`M${w} -2l12 4v${h}l-12 -4z`}
        fill={i % 3 ? "#c67154" : "#e59969"}
      />
      <path
        d={`M-2 -1l${w + 3} -2 14 4v3l-14 -4 -${w + 3} 2Z`}
        fill="#b55339"
      />
      <path d={`M2 -2l5 -5 ${w - 4} -1 11 8 -14 -3Z`} fill="#ef8250" />
      {range(floors).map((r) => (
        <g key={r} transform={`translate(0 ${(r * h) / floors})`}>
          {range(cols).map((c) => (
            <g
              key={c}
              transform={`translate(${((c + 0.5) * w) / cols - 2} ${4 - c / 3})`}
            >
              <path d="M0 0h4v7H0z" fill="#214056" />
              <path
                d="M-2 0h2v7h-2zm6 0h2v7H4z"
                fill={i % 2 ? "#33837a" : "#39617a"}
              />
            </g>
          ))}
          <path d={`M${w + 4} 4h3v6h-3z`} fill="#643d3b" />
          {(r + i) % 3 === 1 && (
            <path d={`M0 12l${w} -1v2l-${w} 1Z`} fill="#fff8db" />
          )}
        </g>
      ))}
    </g>
  );
}
function Pine({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 5Q-18 0 1 -78Q19 -5 0 5" fill="#103f3d" />
      <path d="M-4 0Q-16 -6 1 -78L-3 -32 1 -39Z" fill="#42754b" />
    </g>
  );
}
function Boat({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-26 0H25L15 6H-21Z" fill="#103b5d" />
      <path d="M-24 -4L4 -54V-4Z" fill="#fffef2" />
      <path d="M8 -46Q15 -32 24 -6H8" fill="#fff1c0" />
      <path d="M5 -54V0" stroke="#284960" strokeWidth="1.5" />
      <path
        d="M-21 8h50m-40 4h24m-11 4h16"
        stroke="white"
        opacity=".75"
        strokeWidth="2"
      />
    </g>
  );
}
function Dome() {
  return (
    <g transform="translate(1120 110)">
      <path d="M0 0Q0 -36 24 -39Q48 -36 48 0" fill="#ffb919" />
      {range(5).map((i) => (
        <path
          key={i}
          d={`M24 -39Q${i * 11 + 2} -29 ${i * 10 + 4} 0`}
          stroke={i % 2 ? "#f9f4ad" : "#31878c"}
          strokeWidth="4"
          fill="none"
        />
      ))}
      <path
        d="M20 -36v-9q4 -9 8 0v9M-3 0h54v7H-3zM0 7h48v48H0"
        fill="#fff4cc"
      />
      <path d="M24 -46v-14m-4 5h8" stroke="#4a5154" strokeWidth="2" />
      <path d="M36 6h12v46H36" fill="#eca35b" />
      {[6, 19, 32].map((x) => (
        <path key={x} d={`M${x} 24v-9a4 4 0 0 1 8 0v9z`} fill="#28545c" />
      ))}
      <path d="M-32 55v-94h18v94" fill="#fff4cd" />
      <path d="M-14 -39l7 4v90h-7" fill="#cc7151" />
      <path d="M-34 -39l11 -22 11 22Z" fill="#da6637" />
      {[-36, -15, 6].map((y) => (
        <g key={y} transform={`translate(-27 ${y})`}>
          <path d="M0 12V5a4 4 0 0 1 8 0v7" fill="#314654" />
          <path d="M-7 15h22v3H-7z" fill="#e9954b" />
        </g>
      ))}
    </g>
  );
}
export function Coast() {
  const id = useId();
  return (
    <svg
      className="roam-coast"
      viewBox="0 0 1440 270"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id + "sky"} x2=".3" y2="1">
          <stop stopColor="#9addf4" />
          <stop offset=".66" stopColor="#ffefca" />
        </linearGradient>
        <linearGradient id={id + "sea"} x2=".2" y2="1">
          <stop stopColor="#218ad1" />
          <stop offset=".6" stopColor="#007cc9" />
          <stop offset="1" stopColor="#00afbf" />
        </linearGradient>
        <linearGradient id={id + "haze"}>
          <stop stopColor="#fff4d8" />
          <stop offset=".28" stopColor="#fff5db" stopOpacity=".98" />
          <stop offset=".53" stopColor="#ffefd2" stopOpacity="0" />
        </linearGradient>
        <filter id={id + "grain"}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".66"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <path fill={`url(#${id}sky)`} d="M0 0h1440v270H0z" />
      <circle cx="800" cy="82" r="49" fill="#ffb522" />
      <path
        fill="#fff9e5"
        d="M470 65q30 -10 49 -8 49 -45 87 -7 39 -9 60 9l60 5zM859 40l46 -6q27 -22 48 -9 42 -30 80 2l46 8Z"
      />
      <path
        fill="#80b6ca"
        d="M500 170L680 132 743 139 829 118 873 92 898 94 943 63 994 77 1045 45 1124 64V187Z"
      />
      <path
        fill="#438bbb"
        d="M720 176L844 148 865 132 896 129 955 94 982 88 1032 54 1060 58 1147 0H1440V189Z"
      />
      <path
        fill="#205a8e"
        d="M837 183L910 152 956 141 980 116 1051 95 1112 38 1164 26 1199 0H1440V192Z"
      />
      <path
        fill="#2a766c"
        d="M890 184l66 -28 52 -12 59 -46 47 -6 72 -51 80 -10 48 -31h126v230Z"
      />
      <path fill={`url(#${id}sea)`} d="M0 170H1440V270H0z" />
      {range(138).map((i) => (
        <path
          key={i}
          d={`M${440 + ((i * 127) % 795)} ${172 + ((i * 37) % 98)}h${5 + ((i * 13) % 56)}l-7 1.4h-23Z`}
          fill={i % 3 ? "#e5fff9" : "#004ab1"}
          opacity={i % 5 === 0 ? 0.7 : 0.32}
        />
      ))}
      {range(24).map((i) => (
        <path
          key={i}
          d={`M${768 + ((i * 31) % 43)} ${171 + i * 3}h${((i * 19) % 52) + 11}`}
          stroke="#fff5bc"
          strokeWidth="2"
          opacity=".8"
        />
      ))}
      <Boat x={704} y={231} s={1.15} />
      <Boat x={864} y={190} s={0.47} />
      <Boat x={584} y={184} s={0.35} />
      <path
        fill="#264d5c"
        d="M894 178l36 -16 41 7 56 -39 413 -46v186h-239l-70 -32 -93 -9 -28 -27 -47 -4 -18 -16Z"
      />
      {range(4).map((r) => (
        <g key={r}>
          {range(15).map((j) => {
            const x = 927 + j * 35 + r * 34;
            const y =
              158 - (x - 927) * 0.47 + r * 22 + Math.sin(j * 5 + r * 8) * 10;
            return (
              <g key={j}>
                <Pine x={x + 7} y={y + 1} s={0.2 + ((j * 7) % 5) / 10} />
                <Villa
                  x={x}
                  y={y}
                  w={26 + ((j * 7) % 15)}
                  h={Math.min(32 + (j % 3) * 10, 184 + (x - 927) * 0.19 - y)}
                  i={j * 4 + r}
                />
              </g>
            );
          })}
        </g>
      ))}
      <path
        fill="#235743"
        d="M1160 112q22 -21 48 -7 27 -17 41 -6 23 -17 42 -8 32 -29 55 -18 42 -36 94 -28v118h-280Z"
      />
      <Dome />
      {range(9).map((i) => (
        <Villa
          key={i}
          x={1050 + i * 47}
          y={175 - i * 7 + ((i * 13) % 20)}
          w={43}
          h={i < 3 ? 32 + i * 8 : 57 + i * 4}
          i={i + 1}
        />
      ))}
      <path
        fill="#14544b"
        d="M893 177l37 -9 36 9 34 -13 40 40 49 -9 41 22 40 -22 110 -8 160 -29v112h-195l-61 -13 -44 -25 -81 -11 -44 -27 -56 -3Z"
      />
      <path
        fill="#f1bc76"
        d="M958 191l69 4 38 23 69 9 52 24 -57 -14 -74 -10 -33 -25Z"
      />
      {range(13).map((i) => (
        <path
          key={i}
          d={`M${1040 + i * 12} ${206 + Math.min(i, 4) * 4 + Math.max(0, i - 8) * 4}q6 -7 12 1Z`}
          fill={i % 2 ? "#fff5db" : "#f45834"}
        />
      ))}
      <Villa x={1206} y={146} w={55} h={72} i={1} />
      <Pine x={1304} y={237} s={2.45} />
      <Pine x={1346} y={219} s={1.84} />
      <Pine x={1280} y={227} s={1.48} />
      <Villa x={1361} y={88} w={72} h={127} i={3} />
      <path
        fill="#0a5145"
        d="M1097 270q-7 -28 58 -19 24 -51 72 -23 24 -51 89 -21 74 -82 124 -59v122Z"
      />
      {range(185).map((i) => (
        <ellipse
          key={i}
          cx={1100 + ((i * 53) % 363)}
          cy={278 - ((i * 53) % 363) * 0.32 + ((i * 29) % 82) - 25}
          rx={6 + (i % 10)}
          ry={4 + (i % 6)}
          transform={`rotate(${(i * 37) % 180} ${1100 + ((i * 53) % 363)} ${278 - ((i * 53) % 363) * 0.32 + ((i * 29) % 82) - 25})`}
          fill={["#317541", "#154632", "#578333", "#093c3f", "#86a32e"][i % 5]}
        />
      ))}
      {range(170).map((i) => {
        const x = 1175 + ((i * 73) % 288);
        const y =
          267 -
          (x - 1175) * 0.34 +
          Math.sin(x / 24) * 16 +
          ((i * 41) % 75) -
          21;
        return (
          <path
            key={i}
            transform={`translate(${x} ${y}) rotate(${i * 67})`}
            d="M0 0q-13 -5 -6 -11 7 -2 7 7 9 -9 10 1 0 5 -9 4 5 10 -3 9 -6 -1 1 -10"
            fill={["#dc2751", "#ff6e68", "#ff3667", "#ae1848"][i % 4]}
          />
        );
      })}
      <path d="M0 0h1440v270H0z" fill={`url(#${id}haze)`} />
      <g stroke="#203e51" strokeWidth="2.4" fill="none" strokeLinecap="round">
        <path d="M668 89q11 -2 17 6 5 -13 20 -15M713 64q7 0 12 5 4 -9 13 -10M622 104q9 -1 13 5 4 -8 12 -9" />
      </g>
      <path filter={`url(#${id}grain)`} opacity=".18" d="M0 0h1440v270H0z" />
    </svg>
  );
}
