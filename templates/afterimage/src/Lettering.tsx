import React from "react";
const paths = {
  ArrowLeft: "M21 12H3M11 4L3 12L11 20",
  ArrowRight: "M3 12H21M13 4L21 12L13 20",
  ArrowUpRight: "M5 19L19 5M5 5H19V19",
  MousePointer2: "M3 3L21 10L13 13L10 21Z",
  MoveHorizontal: "M2 12H22M7 7L2 12L7 17M17 7L22 12L17 17",
  Search: "M16 16L22 22M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10",
  X: "M5 5L19 19M5 19L19 5",
  Play: "M5 3V21L20 12Z",
  Pause: "M5 4H9V20H5ZM15 4H19V20H15Z",
};
export function Icon({
  name,
  size = 24,
  fill = "none",
}: {
  name: keyof typeof paths;
  size?: number;
  fill?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
const letters = [
  [108, "M0 150 30 0H78L108 150H68L64 122H42L38 150ZM46 93H60L53 39Z"],
  [83, "M0 150V0H83V33H40V62H78V94H40V150Z"],
  [96, "M0 0H96V33H68V150H28V33H0Z"],
  [84, "M0 0H84V32H40V58H79V89H40V118H84V150H0Z"],
  [
    100,
    "M0 0H53Q99 0 99 39Q99 69 78 74Q97 77 97 105V134L100 150H59L57 132V107Q57 90 45 90H40V150H0ZM40 29V60H46Q59 60 59 44Q59 29 46 29Z",
  ],
  [40, "M0 0H40V150H0Z"],
  [130, "M0 0H54L65 77L76 0H130V150H95V60L81 150H49L35 60V150H0Z"],
  [108, "M0 150 30 0H78L108 150H68L64 122H42L38 150ZM46 93H60L53 39Z"],
  [
    104,
    "M104 55H63V42Q63 29 52 29Q41 29 41 42V109Q41 122 52 122Q65 122 65 105V96H51V67H104V150H78L76 137Q66 152 43 152Q0 152 0 105V48Q0 -2 52 -2Q104 -2 104 48Z",
  ],
  [84, "M0 0H84V32H40V58H79V89H40V118H84V150H0Z"],
] as const;
export function Wordmark() {
  let x = 0;
  return (
    <h1 aria-label="Afterimage" className="afterimage-word">
      <svg
        viewBox="0 -2 1026 154"
        preserveAspectRatio="none"
        aria-hidden="true"
        fill="currentColor"
        fillRule="evenodd"
      >
        {letters.map(([width, path], i) => {
          const start = x;
          x += width + 4;
          return (
            <g transform={`translate(${start})`} key={i}>
              <path d={path} style={{ animationDelay: `${i * 0.09}s` }} />
            </g>
          );
        })}
        <circle
          cx="1002"
          cy="23"
          r="21"
          stroke="currentColor"
          strokeWidth="5"
          fill="none"
        />
        <path transform="translate(992 10) scale(.2 .17)" d={letters[4][1]} />
      </svg>
    </h1>
  );
}
