import React from "react";
import type { Room, Study } from "./rooms";
import { Landscape, Ground } from "./Landscape";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const ink = "#28271f";
const roof = "M401 192L650 92V192L902 92V192L1154 92";
const shell = roof + "V242H710L470 333H401Z";
function Books() {
  return (
    <g fill="#f7f2e7" stroke="#443b2f" strokeWidth=".8">
      <rect width="119" height="55" />
      {range(4).map((row) => (
        <g key={row} transform={`translate(1 ${12 + row * 13})`}>
          {range(38).map(
            (i) =>
              (row * 9 + i) % 17 < 14 && (
                <path
                  key={i}
                  fill={
                    ["#9b896c", "#ede4cd", "#635546", "#fbf9eb"][
                      (i * 7 + row) % 4
                    ]
                  }
                  d={`M${i * 3} 0v-${7 + ((row * 7 + i * 3) % 5)}h2.5V0Z`}
                />
              ),
          )}
          <path d="M0 0H117" strokeWidth="1.8" />
        </g>
      ))}
      <path d="M39 0V55M78 0V55" strokeWidth="2" />
    </g>
  );
}
function Stair() {
  return (
    <g stroke={ink}>
      <path
        d={"M470 333" + "h16v-6".repeat(15) + "H713V254L473 344Z"}
        fill="#ceaa70"
        strokeWidth="2"
      />
      {range(5).map((i) => (
        <g key={i} transform={`translate(${470 + i * 48} ${333 - i * 18})`}>
          <path d="M0 0V-18H48V-12H0" fill="#e1bd7c" />
          <path d="M0 -16H48M1 -14H48M0 -10H40M0 -8H34" strokeWidth=".5" />
          <path d="M0 0H16V-6H32V-12H48V-18" fill="#f5dfb3" strokeWidth="1.5" />
        </g>
      ))}
      <path
        d="M457 306H477L707 219H750M477 306V333M707 219V243"
        fill="none"
        strokeWidth="1.6"
      />
      {range(13).map((i) => (
        <path
          key={i}
          strokeWidth=".7"
          d={`M${486 + 18 * i} ${303 - 6.81 * i}v24`}
        />
      ))}
      {/* A reader turned towards the valley */}
      <g transform="translate(624 261)" fill="#22221d" strokeLinecap="round">
        <circle cx="-4" cy="-28" r="4" />
        <path d="M-5 -23Q1 -26 3 -20L8 -1Q4 2 -10 1L-14 13H-22L-17 10L-15 -4L-1 -6Z" />
        <path d="M-1 -19L-5 -11L-15 -14" strokeWidth="3" fill="none" />
        <path d="M-22 -18L-15 -15L-10 -17L-12 -13L-17 -12Z" fill="white" />
      </g>
    </g>
  );
}

function Library({ study }: { study: Study }) {
  const am = study === "Morning";
  return (
    <g stroke={ink} fill="none">
      <defs>
        <clipPath id="inside">
          <path d={shell} />
        </clipPath>
        <pattern
          id="lining"
          width="5"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 0V16" stroke="#8d7961" strokeWidth=".9" />
        </pattern>
        <linearGradient id="sunbeam" x2="0" y2="1">
          <stop stopColor="#ffefc0" stopOpacity=".16" />
          <stop
            offset="1"
            stopColor={am ? "#f5b239" : "#e68e29"}
            stopOpacity=".83"
          />
        </linearGradient>
      </defs>
      <path d={shell} fill={am ? "#fffbef" : "#fff2d8"} />
      <g clipPath="url(#inside)">
        <path
          d="M400 193L650 129V192L902 129V192L1154 129V242H710L470 333H400Z"
          fill="url(#lining)"
          strokeWidth=".8"
        />
        {range(26).map((i) => (
          <path
            key={i}
            d={`M${402 + i * 30} 130V334`}
            strokeWidth={i % 4 === 0 ? 1.5 : 0.45}
            opacity=".65"
          />
        ))}
        <path d="M401 235H651V283L470 333H401Z" fill="#faf6ec" />
        <path
          d="M401 242H650M401 264H650M408 242V333M463 242V333M518 242V333M573 242V333"
          strokeWidth=".8"
        />
        {range(3).map((i) => (
          <g key={i} transform={`translate(${650 + i * 252} 0)`}>
            <path d="M-250 207L0 107V95L-250 195Z" fill="#c4ae88" />
            {range(12).map((j) => (
              <path key={j} d={`M${-20 * j} ${95 + 8 * j}v12`} />
            ))}
            <path
              d="M-9 100V192H0V96ZM-9 112H0M-9 139H0M-9 166H0"
              fill="white"
            />
            <path d="M-2 191V330" strokeWidth="4" />
            <path d="M-142 164V183M-163 183H-121" strokeWidth="1.2" />
          </g>
        ))}
        <g transform="translate(758 187)">
          <Books />
        </g>
        <g transform="translate(915 187)">
          <Books />
        </g>
        <g transform="translate(1034 187)">
          <Books />
        </g>
        {range(3).map((i) => (
          <path
            key={i}
            transform={`translate(${650 + i * 252} 0)`}
            fill="url(#sunbeam)"
            stroke="none"
            d={
              am
                ? "M-9 106L-263 335H-145L-9 186Z"
                : "M-9 105L-110 338H-36L-9 183Z"
            }
          />
        ))}
      </g>
      <path d="M256 234H469V242H256Z" fill={ink} />
      <path d="M256 231H469M274 242V333M279 242V333M365 242V333M370 242V333M288 298H295V333M295 298H364M300 298V333M349 298V333" />
      <path
        d="M372 244H405V332H372ZM376 332V249H401V332M396 288v12"
        strokeWidth="1.6"
      />
      <path
        d={
          am ? "M369 252L426 333H395L369 302Z" : "M460 251L330 333H413L460 307Z"
        }
        fill="url(#sunbeam)"
        stroke="none"
      />
      <path d="M248 333H470L710 243H1160V92" strokeWidth="9" />
      <path
        d="M268 337V351H293V337M397 337V351H422V337M725 247V262H750V247M1137 247V262H1170V243"
        fill={ink}
      />
      <path d={roof} strokeWidth="6" strokeLinejoin="bevel" />
      <path
        d="M395 187L655 83M649 185L907 83M900 185L1163 81"
        strokeWidth="1.6"
      />
      <path d="M401 193V234M461 242V333" strokeWidth="5" />
      <Stair />
    </g>
  );
}
export default function Section({
  room,
  study,
}: {
  room?: Room;
  study: Study;
}) {
  const view = room
    ? `${room.key.x - 213} ${Math.max(16, room.key.y - 155)} 426 244`
    : "0 0 1440 445";
  return (
    <svg
      className="block w-full"
      role="img"
      aria-label={`${room?.title ?? "Library section"} · ${study}`}
      viewBox={view}
    >
      <desc>
        From the covered entrance, a seated reader looks down the oak stair.
        Three sloping roof lights rise above the shelves in the hillside.
      </desc>
      <Landscape />
      <Ground />
      <Library study={study} />
    </svg>
  );
}
