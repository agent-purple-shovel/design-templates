import React, { useId } from "react";
import { colours, lessons, type Shade } from "./course";

const ink = "#112353";
const blue = "#2046ca";
const gold = "#ffa91d";
const paper = "#fff1d2";

function Tree({ x, y, h }: { x: number; y: number; h: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${h / 150})`}>
      <path fill={ink} d="M-2 0v-19C-26-20-10-116 1-150 11-120 25-19 2-19V0Z" />
      <path fill="#2848ad" d="M-6-32Q-16-55 0-129L-4-75Z" />
    </g>
  );
}
function Village() {
  return (
    <g>
      <Tree x={919} y={228} h={186} />
      <Tree x={877} y={222} h={119} />
      <Tree x={766} y={246} h={65} />
      {[
        [843, 165, 1.15],
        [789, 193, 0.9],
        [898, 207, 1],
        [738, 219, 0.85],
        [835, 223, 1.2],
        [779, 235, 0.8],
      ].map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <path fill={paper} d="M0 0H36V44H0z" />
          <path fill="#83a2dc" d="M36 0L53 4V44H36" />
          <path fill="#ed5525" d="M-3 1L9-10L46-9L37 1Z" />
          <path fill={ink} d="M37 1l9-10 10 14ZM6 20h8v24H6zm17-12h6v10h-6z" />
        </g>
      ))}
    </g>
  );
}
function Leaves() {
  return (
    <g fill={ink}>
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          transform={`translate(${i * 19 - 20} ${470 + Math.sin(i) * 24}) rotate(${((i * 43) % 100) - 50}) scale(${1.3 - i * 0.053})`}
          d="M0 0C-13-41-34-68 0-127Q22-70 0 0"
        />
      ))}
      <path d="M0 360Q85 452 245 444L451 540H0Z" />
    </g>
  );
}
export function Scene({
  index,
  fraction,
  choice,
}: {
  index: number;
  fraction: number;
  choice?: Shade;
}) {
  const id = useId();
  const lesson = lessons[index];
  const wave = Math.sin(fraction * Math.PI) ** 2;
  const cooling = Math.max(0, (wave - 0.3) / 0.7);
  const selected = choice && colours[choice];
  const sun =
    index === 2 || index === 4
      ? selected ||
        (index === 2
          ? `rgb(${255 - cooling * 202},${170 - cooling * 62},${26 + cooling * 203})`
          : "#f76c29")
      : index === 5 && fraction < 0.65
        ? "#e6d3ad"
        : gold;
  const sea =
    ((index === 0 || index === 1 || index === 5) && selected) ||
    (index === 0
      ? `hsl(${224 + 360 * fraction} 70% 50%)`
      : index === 1
        ? `hsl(221 ${80 - 76 * Math.max(0, 1 - Math.abs(fraction - 0.65) * 3)}% ${45 + 32 * Math.max(0, 1 - Math.abs(fraction - 0.33) * 3)}%)`
        : index === 5 && fraction > 0.33
          ? colours.Slate
          : blue);
  const hill =
    index === 3 ? selected || `hsl(${222 - fraction * 46} 56% 48%)` : "#779bdf";
  const beat = Math.min(2, Math.floor(fraction * 3));
  return (
    <svg
      viewBox="0 0 960 540"
      role="img"
      aria-label={
        lesson.title + ". " + (choice ? choice + " study" : lesson.beats[beat])
      }
    >
      <defs>
        <filter id={id} x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".53"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>
      <path fill={paper} d="M0 0H960V540H0z" />
      {index === 0 ? (
        <g
          transform={`translate(696 138) rotate(${-fraction * 360}) scale(4.4)`}
        >
          <Wheel />
        </g>
      ) : (
        <circle
          cx="675"
          cy={163 - 36 * fraction}
          r={index === 4 ? 65 + wave * 116 : 99}
          fill={sun}
        />
      )}
      <g
        fill={ink}
        transform={`translate(${fraction * 102} ${-fraction * 34})`}
      >
        {[
          [483, 116, 1],
          [536, 81, 0.76],
          [526, 142, 0.54],
        ].map(([x, y, s]) => (
          <path
            key={x}
            transform={`translate(${x} ${y}) scale(${s}) rotate(-13)`}
            d="M-24-11Q-10-12 0-3Q9-14 23-10Q10-9 0 4Q-6-5-24-11"
          />
        ))}
      </g>
      <path
        fill={hill}
        d="M363 322Q429 306 483 276L537 257 562 239 600 232 633 214 670 218 733 189 798 192 880 163 960 175V335Z"
      />
      <path
        fill={blue}
        d="M506 320L571 291 611 286 648 262 692 257 777 209 806 219 960 136V334Z"
      />
      <Village />
      <path
        fill={ink}
        d="M593 332L657 310 683 278 725 267 749 250 816 244 856 218 909 229 960 195V338Z"
      />
      <path fill={sea} d="M0 319Q257 314 500 319L960 326V540H0Z" />
      <path fill={ink} d="M714 343Q787 331 822 277L910 267 960 234V356Z" />
      <g transform={`translate(${Math.sin(fraction * 16) * 17} 0)`}>
        {Array.from({ length: 56 }, (_, i) => (
          <path
            key={i}
            fill={i % 4 ? "#ffedbd" : "#95bcff"}
            opacity={i % 3 ? 0.8 : 0.49}
            d={`M${160 + ((i * 173) % 740)} ${327 + ((i * 29) % 131)}l${14 + ((i * 7) % 67)} -1 -7 ${2 + (i % 3)}Z`}
          />
        ))}
      </g>
      <g transform={`translate(${545 + fraction * 95} 391)`}>
        <path fill={paper} d="M0-70L-34-7H0ZM5-55V-7H24Z" />
        <path fill={ink} d="M-37-3H29L22 5H-28Z" />
      </g>
      <path fill="#eb592d" d="M0 282Q137 296 234 385T650 540H0Z" />
      <path fill={gold} d="M0 329Q140 326 275 422L548 540H0Z" />
      <Leaves />
      <path fill={ink} d="M648 540Q764 437 862 405L960 353V540Z" />
      <Tree x={903} y={466} h={193} />
      <Tree x={852} y={466} h={116} />
      <g fill={ink}>
        <text
          x="68"
          y="92"
          fontFamily="Arial,sans-serif"
          fontWeight="bold"
          fontSize="17"
          letterSpacing="4"
        >
          LESSON 0{index + 1}
        </text>
        <path stroke={ink} strokeWidth="2" d="M222 86h68" />
        {fraction < 0.22 || choice ? (
          lesson.lines.map((line, i) => (
            <text
              key={line}
              x="64"
              y={181 + i * 80}
              fontFamily="Georgia,serif"
              fontSize={index === 1 ? 73 : 82}
              letterSpacing="-4"
            >
              {line}
            </text>
          ))
        ) : (
          <foreignObject x="66" y="122" width="394" height="173">
            <div className="academy-script">{lesson.beats[beat]}</div>
          </foreignObject>
        )}
      </g>
      <path
        filter={`url(#${id})`}
        opacity=".28"
        style={{ mixBlendMode: "multiply" }}
        d="M0 0H960V540H0z"
      />
    </svg>
  );
}
export function Thumb({ i }: { i: number }) {
  return (
    <svg className="academy-thumb" viewBox="0 0 76 54" aria-hidden="true">
      <rect
        width="76"
        height="54"
        fill={
          [paper, "#f6bb55", paper, "#f2a395", "#172a77", "#93beee", "#e6e2d8"][
            i
          ]
        }
      />
      {
        [
          <g transform="translate(38 27)">
            <Wheel />
          </g>,
          <g transform="rotate(-28 38 27)">
            {["#ffeed1", "#ff7843", "#c73625", blue, ink].map((f, j) => (
              <rect
                key={f}
                fill={f}
                x={j * 15}
                y="-20"
                width="16"
                height="100"
              />
            ))}
          </g>,
          <g>
            <circle fill={gold} cx="34" cy="19" r="14" />
            <path fill={blue} d="M0 30H76V54H0Z" />
            <path fill={ink} d="M34 33L76 16V36ZM0 27L52 54H0" />
            <Tree x={62} y={26} h={23} />
            <path fill={paper} d="M36 32v11h-6Z" />
          </g>,
          <g>
            {[ink, blue, gold, paper].map((f, j) => (
              <circle key={f} fill={f} r={38 - 8 * j} cx={31 + j * 6} cy="45" />
            ))}
          </g>,
          <g>
            <circle fill={gold} cx="29" cy="26" r="20" />
            <circle fill="#e95424" cx="47" cy="30" r="16" />
            <path fill={paper} d="M0 54L19 26 35 54" />
          </g>,
          <g>
            {[paper, gold, "#ee6021", blue, ink].map((f, j) => (
              <path
                key={f}
                fill={f}
                transform={`translate(0 ${j * 9})`}
                d="M0 13Q22 -7 39 7T76 0V60H0"
              />
            ))}
          </g>,
          <g transform="rotate(14 38 27)">
            <rect x="21" y="6" width="34" height="42" fill={paper} />
            <path
              stroke={blue}
              strokeWidth="3"
              d="M28 16h19M28 23h12M28 33l6 6 11-11"
              fill="none"
            />
          </g>,
        ][i]
      }
    </svg>
  );
}

function Wheel() {
  return (
    <g transform="translate(-38 -27)">
      {Array.from({ length: 12 }, (_, j) => (
        <path
          key={j}
          fill={`hsl(${224 + j * 30} 78% 54%)`}
          transform={`rotate(${224 + j * 30} 38 27)`}
          d="M38 4A23 23 0 0 1 49.5 7.1L42 20A8 8 0 0 0 38 19Z"
        />
      ))}
    </g>
  );
}
