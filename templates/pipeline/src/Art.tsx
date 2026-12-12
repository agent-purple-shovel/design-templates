import React from "react";
import { owners } from "./model";

const marks = [
  <g transform="rotate(-35 18 18)" fill="none" strokeWidth="5">
    <ellipse cx="18" cy="13" rx="14" ry="8" stroke="#6754ff" />
    <ellipse cx="18" cy="23" rx="14" ry="8" stroke="#9387ff" />
    <path d="M4 13a14 8 0 0 0 28 0" stroke="#6754ff" />
  </g>,
  <>
    <path fill="#ff512d" d="M1 14 35 2 23 35l-9-13z" />
    <path fill="#ffab68" d="M14 22 35 2 9 19 8 31z" />
    <path fill="#c53426" d="M8 31l6-9 4 6z" />
  </>,
  <g fill="#00ac76">
    <path d="M16 33C3 32 0 24 1 11q14 1 15 22M20 33Q17 13 35 10q1 22-15 23" />
    <path d="M18 20Q7 8 18 1q11 8 0 19" fill="#7cd043" />
  </g>,
  <path d="M4 3h10v13L24 3h12L22 19l13 14H22l-8-10v10H4z" fill="#126ef3" />,
  <g fill="#ff5227">
    {[0, 1, 2].map((i) => (
      <path
        key={i}
        transform={"translate(" + i * 10 + " 0)"}
        d="M1 30V14L15 5v16z"
      />
    ))}
  </g>,
  <path
    d="M3 20v-4m6 10V10m6 21V5m6 22V9m6 15V12m6 8v-4"
    stroke="#1178fc"
    strokeLinecap="round"
    strokeWidth="4"
  />,
  <g fill="#f4a500">
    {Array.from({ length: 10 }, (_, i) => (
      <rect
        key={i}
        transform={"rotate(" + 36 * i + " 18 18)"}
        x="15.5"
        y="1"
        width="5"
        height="14"
        rx="2"
      />
    ))}
  </g>,
  <g fill="#008d82">
    <path d="M2 31V16Q2 3 15 4v15Q14 31 2 31M13 31V16Q13 3 25 4v15Q25 31 13 31" />
    <path d="M23 31V16Q23 3 35 4v15Q35 31 23 31" fill="#21c4a0" />
  </g>,
  <>
    <path fill="#8852eb" d="m2 10 16-9 16 9v17l-16 9-16-9z" />
    <path fill="#b297ff" d="m2 10 16 9 16-9-16-9z" />
    <path fill="#5632b2" d="M18 19v17l16-9V10z" />
  </>,
  <path
    fill="#48983c"
    d="M16 34V20Q0 19 1 4q15-1 16 13Q18 0 34 1q0 16-14 18 2 14-4 15m6-1q0-13 13-12 0 12-13 12"
  />,
  <path
    fill="none"
    stroke="#1da5e1"
    strokeWidth="6"
    d="M2 13Q18-4 34 13M2 23q16-17 32 0M2 33q16-17 32 0"
  />,
  <>
    {["#2043d8", "#4275fe", "#76b3ff"].map((fill, i) => (
      <path
        key={i}
        transform={"translate(0 " + (16 - 8 * i) + ")"}
        fill={fill}
        d="m1 10 17-9 17 9-17 9z"
      />
    ))}
  </>,
  <>
    <path d="M1 23a17 17 0 0 1 34 0" fill="#ff991e" />
    <path d="M3 27h30M9 32h18" stroke="#ff6635" strokeWidth="3" />
  </>,
  <path fill="#163f89" d="m0 31 13-26 5 10-8 16zm15 0L26 9l10 22z" />,
  <>
    <path fill="#ff4281" d="M1 30 17 2l17 28z" />
    <path fill="#9c40de" d="M12 30 23 11l11 19z" />
    <path fill="#ff8459" d="M1 30h11l5-28z" />
  </>,
  <g fill="#12b58c">
    {[0, 90, 180, 270].map((a) => (
      <path
        key={a}
        transform={"rotate(" + a + " 18 18)"}
        d="M17 17Q0 18 2 2q16-2 15 15"
      />
    ))}
  </g>,
  <path d="M2 22 18 3l16 19-16-8zM2 33l16-15 16 15-16-6z" fill="#2471e7" />,
];
export function Mark({ id }: { id: number }) {
  return (
    <svg className="pipeline-mark" viewBox="0 0 36 36" aria-hidden="true">
      {marks[id % marks.length]}
    </svg>
  );
}

export function Portrait({ owner: i }: { owner: number }) {
  const skin = ["#ffce9c", "#f5ba8e", "#bd714c", "#f0a77b"][i];
  const hair = ["#222338", "#683f30", "#351d2b", "#221c28"][i];
  return (
    <svg
      className="pipeline-face"
      viewBox="0 0 40 40"
      role="img"
      aria-label={owners[i]}
    >
      <title>{owners[i]}</title>
      <circle
        cx="20"
        cy="20"
        r="20"
        fill={["#c8d8ff", "#ffdb9c", "#ffbdad", "#9ce4d6"][i]}
      />
      {i % 2 === 0 && (
        <rect
          x="6"
          y="4"
          width="28"
          height="34"
          rx={i === 0 ? 12 : 9}
          fill={hair}
        />
      )}
      <path
        fill={["#3e50c6", "#006052", "#faf3dc", "#8237bb"][i]}
        d="M2 42q1-12 18-12t18 12"
      />
      <path d="M16 24h8v8q-4 5-8 0" fill={skin} />
      <ellipse cx="20" cy="19" rx="10.5" ry="12" fill={skin} />
      <path
        fill={hair}
        d={
          [
            "M9 23Q1 4 20 4t11 19l-1-8q-9 0-13-6-1 6-7 7z",
            "M10 20Q1 10 10 8 12 1 18 5q11-5 12 4 6 1 0 12l-2-9q-6 3-16 1zM10 22q10 10 20 0-2 10-10 10T10 22",
            "M9 23Q1 9 11 7q4-8 10-3 6-4 9 4 6 6 1 16l-3-11Q18 18 13 12z",
            "M10 21Q2 4 15 6L29 3l-1 4q7 2 2 15l-3-10-15 2z",
          ][i]
        }
      />
      <path
        d="M15 19v1m9-1v1m-7 5q2 2 5 0"
        stroke="#331d25"
        fill="none"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      {i === 3 && (
        <path
          d="M10 17h8v6h-7zm12 0h8l-1 6h-7zm-4 1h4"
          fill="none"
          stroke={hair}
          strokeWidth="1.6"
        />
      )}
    </svg>
  );
}
