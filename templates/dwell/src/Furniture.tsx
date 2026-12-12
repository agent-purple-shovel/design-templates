import React, { useId } from "react";
import { colours, items } from "./model";

const repeat = (n: number) => Array.from({ length: n }, (_, i) => i);

export default function Furniture({
  kind,
  finish,
  front = false,
}: {
  kind: number;
  finish?: string;
  front?: boolean;
}) {
  const id = "dwell-" + useId();
  const { w, h, finishes } = items[kind];
  const colour = colours[finish ?? finishes[0]];
  const paint = (name: string) => "url(#" + id + name + ")";
  const tone = (amount: number) =>
    "color-mix(in srgb, " +
    colour +
    ", " +
    (amount > 0 ? "white" : "#321709") +
    " " +
    Math.abs(amount) +
    "%)";
  const round = (
    x: number,
    y: number,
    width: number,
    height: number,
    r = 9,
    fill = paint("cloth"),
  ) => (
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={r}
      fill={fill}
      stroke="#4c2e202e"
      strokeWidth="1.2"
    />
  );
  const cushion = (
    x: number,
    y: number,
    angle: number,
    tone: string,
    size = 42,
  ) => (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size / 40})`}>
      <path
        d="M-20-19Q-16-17 0-20T20-18Q17-5 20 8L20 20Q8 17-6 20L-21 20Q-17 6-20-19"
        fill={tone}
        stroke="#54372642"
      />
      <path
        d="M-20-19Q-16-17 0-20T20-18Q17-5 20 8L20 20Q8 17-6 20L-21 20Q-17 6-20-19"
        fill={paint("shade")}
      />
      <path
        d="M-19-18l8 7M18 19l-7-8M-19 19l8-7M18-18l-7 7"
        stroke="#5a392736"
        fill="none"
      />
    </g>
  );
  const plant = (
    <g>
      {repeat(19).map((i) => (
        <g key={i} transform={`rotate(${i * 137}) scale(${1 - i * 0.033})`}>
          <path
            d="M0 2Q-18-24 -8-36Q-6-38 0-45Q18-36 9-15Z"
            fill={["#43562b", "#586d36", "#293f26", "#758448"][i % 4]}
            stroke="#2a3b25"
            strokeWidth=".6"
          />
          <path d="M0 1Q-5-32 0-44Q16-35 9-15Z" fill="#c9cc722e" />
          <path
            d="M0 1Q-4-20 0-42M-1-14l-8-10m8 4 9-10m-10 3-6-8"
            stroke="#d3c97388"
            strokeWidth="1"
            fill="none"
          />
        </g>
      ))}
    </g>
  );
  const books = (
    <g transform="rotate(12)">
      {round(-17, -14, 34, 27, 1, "#553e30")}
      {round(-18, -16, 34, 26, 1, "#e4d5ba")}
      {round(-16, -18, 29, 22, 1, "#fcf6e7")}
      <path d="M-12-14h18m-18 3h11" stroke="#422f24" strokeWidth="1.5" />
      <circle cx="6" cy="-4" r="5" fill="#b5603c" />
    </g>
  );
  const rug = (
    <g>
      <rect width="390" height="270" rx="2" fill={colour} />
      <rect width="390" height="270" fill={paint("weave")} />
      {repeat(4).map((i) => (
        <rect
          key={i}
          x={6 + i * 5}
          y={6 + i * 5}
          width={378 - i * 10}
          height={258 - i * 10}
          fill="none"
          stroke={i % 2 ? "#85523f99" : "#fff3d5"}
          strokeWidth={i === 1 ? 4 : 2}
          strokeDasharray={i === 1 ? "2 3" : undefined}
        />
      ))}
      <path
        d="M-3 1v268M393 1v268"
        stroke="#e7d5b6"
        strokeWidth="6"
        strokeDasharray="1.6 1"
      />
    </g>
  );
  function top() {
    switch (kind) {
      case 0:
        return (
          <>
            {round(0, 0, 260, 102, 14)}
            {repeat(3).map((i) => (
              <g key={i} transform={`translate(${20 + i * 73.3} 0)`}>
                {round(0, 17, 73, 84, 11)}
                {round(0, 6, 73, 28, 10)}
                <path
                  d="M7 37Q36 33 68 37"
                  stroke="#60452a40"
                  fill="none"
                  strokeWidth="3"
                />
              </g>
            ))}
            {round(0, 4, 21, 97, 10)}
            {round(239, 4, 21, 97, 10)}
            {cushion(42, 47, -16, "#a95835")}
            {cushion(77, 50, 12, "#f9efd7", 36)}
            {cushion(212, 45, 14, "#74794e")}
            {cushion(186, 43, -9, "#d7ad78", 32)}
          </>
        );
      case 1:
        return (
          <>
            {round(0, 0, 98, 98, 32)}
            {round(10, 21, 78, 76, 24)}
            <path
              d="M10 73V37Q10 11 39 11H59Q88 11 88 37V73"
              fill="none"
              stroke="#45241560"
              strokeLinecap="round"
              strokeWidth="20"
            />
            <path
              d="M10 70V37Q10 10 39 10H59Q88 10 88 37V70"
              fill="none"
              stroke={paint("cloth")}
              strokeLinecap="round"
              strokeWidth="18"
            />
            {cushion(47, 33, -7, "#f2dabc", 33)}
          </>
        );
      case 2:
      case 8:
        return (
          <g transform={`translate(${w / 2} ${w / 2})`}>
            <circle
              r={w / 2}
              fill={paint("wood")}
              stroke="#684328"
              strokeWidth="2"
            />
            {repeat(10).map((i) => (
              <ellipse
                key={i}
                cx={0}
                cy={0}
                rx={w * 0.045 * (i + 1)}
                ry={w * 0.046 * (i + 1)}
                stroke="#361a092b"
                fill="none"
                strokeWidth={i % 3 === 0 ? 1.6 : 0.7}
              />
            ))}
            {kind === 2 ? (
              <>
                <g transform="translate(-14 9)">{books}</g>
                <circle cx="15" cy="-14" r="15" fill="#69442b99" />
                <circle cx="14" cy="-17" r="14" fill="#ede0bf" />
                <g transform="translate(14 -17) scale(.34)">{plant}</g>
                <circle cx="21" cy="11" r="7" fill="#faf7e7" />
                <circle cx="21" cy="11" r="4.8" fill="#412617" />
              </>
            ) : (
              <g transform="scale(.78)">{books}</g>
            )}
          </g>
        );
      case 3:
        return (
          <>
            <circle cx="36" cy="36" r="36" fill={paint("puff")} />
            <circle
              cx="36"
              cy="36"
              r="32"
              fill="none"
              stroke="#fff6"
              strokeDasharray="2 1"
            />
            <circle cx="36" cy="36" r="3" fill="#23160044" />
          </>
        );
      case 4:
        return (
          <g transform="translate(46 46)">
            <circle r="39" fill={paint("cloth")} />
            <circle r="31" fill="#473729" />
            <g transform="scale(.88)">{plant}</g>
          </g>
        );
      case 5:
        return (
          <g transform="translate(25 25)">
            <circle r="25" fill={paint("puff")} />
            {repeat(32).map((i) => (
              <path
                key={i}
                transform={`rotate(${i * 11.25})`}
                d="M0-25V-6"
                stroke="#72553236"
              />
            ))}
            <circle r="10" fill="#ffeebf" stroke="#b78d48" />
            <circle r="6" fill="#fffdf0" />
          </g>
        );
      case 6:
        return (
          <>
            {round(0, 0, 218, 46, 2, paint("wood"))}
            {round(5, 2, 208, 4, 1, "#57371e")}
            {round(53, 20, 112, 15, 6, "#53342199")}
            {round(36, 19, 146, 6, 2, "#282921")}
            <g transform="translate(25 24) scale(.76)">{books}</g>
            <g transform="translate(194 22) scale(.49)">{plant}</g>
          </>
        );
      default:
        return rug;
    }
  }
  const legs = (x: number, y: number) => (
    <path
      d={`M${x} ${y}l-3 17h5l6-17M${160 - x} ${y}l3 17h-5l-6-17`}
      fill="#68402a"
    />
  );
  function catalogue() {
    switch (kind) {
      case 0:
        return (
          <>
            {legs(17, 74)}
            {round(9, 26, 142, 51, 12)}
            {repeat(3).map((i) => (
              <g key={i}>
                {round(19 + i * 41, 22, 40, 40, 7)}
                {round(19 + i * 41, 55, 41, 17, 5)}
              </g>
            ))}
            {round(9, 70, 142, 11, 4)}
            {round(5, 44, 17, 37, 6)}
            {round(138, 44, 17, 37, 6)}
            {cushion(35, 45, -12, "#b9613b", 23)}
            {cushion(122, 46, 14, "#8b865c", 23)}
          </>
        );
      case 1:
        return (
          <>
            {legs(46, 74)}
            {round(35, 14, 90, 66, 24)}
            {round(46, 18, 68, 44, 14)}
            {round(46, 51, 68, 27, 11)}
            {round(32, 36, 18, 45, 8)}
            {round(110, 36, 18, 45, 8)}
          </>
        );
      case 2:
      case 8:
        return (
          <g
            transform={
              kind === 8 ? "translate(24 -10) scale(.7 1.1)" : undefined
            }
          >
            <ellipse cx="80" cy="83" rx="37" ry="10" fill={paint("wood")} />
            {round(43, 48, 74, 37, 3, paint("wood"))}
            {repeat(25).map((i) => (
              <path
                key={i}
                d={`M${44 + i * 3} 48v${36 + 8 * Math.sin((i / 24) * Math.PI)}`}
                stroke="#35190180"
                strokeWidth="1.6"
              />
            ))}
            <ellipse cx="80" cy="50" rx="62" ry="17" fill="#57311c" />
            <ellipse cx="80" cy="44" rx="62" ry="17" fill={paint("wood")} />
            <ellipse cx="80" cy="43" rx="59" ry="15" fill="#fff2" />
          </g>
        );
      case 3:
        return (
          <>
            {round(36, 32, 88, 59, 24)}
            <ellipse
              cx="80"
              cy="45"
              rx="42"
              ry="17"
              fill={paint("cloth")}
              stroke="#35352366"
            />
            <ellipse cx="80" cy="44" rx="5" ry="2" fill="#0002" />
          </>
        );
      case 4:
        return (
          <>
            <path
              d="M80 80V23M80 65L57 33M80 60L105 31"
              stroke="#624e24"
              strokeWidth="3"
            />
            {[
              [-18, 37],
              [18, 33],
              [0, 20],
              [0, 48],
            ].map(([x, y]) => (
              <g key={y} transform={`translate(${80 + x} ${y}) scale(.53)`}>
                {plant}
              </g>
            ))}
            <path d="M60 63h40l-5 31H65Z" fill={paint("cloth")} />
          </>
        );
      case 5:
        return (
          <>
            <ellipse cx="80" cy="94" rx="22" ry="4" fill="#7e5d36" />
            <path d="M80 27V94" stroke="#9e753d" strokeWidth="4" />
            <path
              d="M49 40L59 6H101L111 40Z"
              fill={paint("cloth")}
              stroke="#b59a75"
            />
            <ellipse cx="80" cy="40" rx="31" ry="4" fill="#edcf9c" />
          </>
        );
      case 6:
        return (
          <>
            {legs(17, 76)}
            {round(6, 33, 148, 46, 3, paint("wood"))}
            {repeat(34).map((i) => (
              <path
                key={i}
                d={`M${13 + i * 4} 37v38`}
                stroke="#502b1b88"
                strokeWidth="2"
              />
            ))}
          </>
        );
      default:
        return <g transform="matrix(.31 0 -.1 .23 33 26)">{rug}</g>;
    }
  }
  return (
    <svg
      aria-hidden="true"
      viewBox={front ? "0 0 160 110" : `0 0 ${w} ${h}`}
      width="100%"
      height="100%"
      overflow="visible"
    >
      <defs>
        <linearGradient id={id + "cloth"} x2=".14" y2="1">
          <stop stopColor={tone(38)} />
          <stop offset=".14" stopColor={colour} />
          <stop offset=".76" stopColor={colour} />
          <stop offset="1" stopColor={tone(-32)} />
        </linearGradient>
        <linearGradient id={id + "wood"}>
          <stop stopColor={colour} />
          <stop offset=".12" stopColor={tone(20)} />
          <stop offset=".5" stopColor={colour} />
          <stop offset="1" stopColor={tone(-45)} />
        </linearGradient>
        <radialGradient id={id + "puff"} cx=".38" cy=".3" r=".7">
          <stop stopColor={colour} />
          <stop offset=".7" stopColor={colour} />
          <stop offset="1" stopColor={tone(-48)} />
        </radialGradient>
        <radialGradient id={id + "shade"}>
          <stop stopColor="white" stopOpacity=".25" />
          <stop offset=".72" stopColor="#fff0" />
          <stop offset="1" stopColor="#30180744" />
        </radialGradient>
        <pattern
          id={id + "weave"}
          patternUnits="userSpaceOnUse"
          width="64"
          height="48"
        >
          <path
            d="M0 24L32 0L64 24L32 48Z"
            stroke="#fff0d2"
            strokeWidth="5"
            fill="none"
          />
          <path
            d="M16 24L32 12L48 24L32 36Z"
            stroke="#966446aa"
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M0 0H64V48H0Z"
            fill="none"
            stroke="#79513840"
            strokeDasharray="1 1"
            strokeWidth="64"
          />
        </pattern>
      </defs>
      {front && (
        <ellipse
          cx="80"
          cy="92"
          rx="54"
          ry="5"
          fill="#603a1e25"
          style={{ filter: "blur(4px)" }}
        />
      )}
      {front ? catalogue() : top()}
    </svg>
  );
}
