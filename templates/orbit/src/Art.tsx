import React, { useId } from "react";
import { people } from "./model";
export function Portrait({ id }: { id: number }) {
  const dark = ["#241e30", "#582f24", "#291c25", "#1e2536"][id];
  const skin = ["#ffd1b2", "#e4a684", "#aa6048", "#ffcc98"][id];
  return (
    <svg
      className="orbit-face"
      role="img"
      aria-label={people[id]}
      viewBox="0 0 32 32"
    >
      <title>{people[id]}</title>
      <circle
        cx="16"
        cy="16"
        r="16"
        fill={["#b2adf3", "#88d6c2", "#f4b47d", "#97bfeb"][id]}
      />
      <path
        fill={dark}
        d={
          [
            "M5 24Q6 3 16 4T27 24Z",
            "M9 16Q3 13 8 8Q8 3 14 4Q18 0 22 5Q29 7 23 16",
            "M6 24Q1 18 6 14Q3 8 10 7Q14 0 20 5Q27 5 26 13Q32 23 25 24Z",
            "M9 17L6 10L9 5L18 3L25 6L24 16",
          ][id]
        }
      />
      <path
        d="M5 27Q16 17 27 27Q16 37 5 27"
        fill={["#584691", "#324750", "#913c29", "#354984"][id]}
      />
      <path
        d="M13 19V24Q16 27 19 24V19M9 13Q8 7 16 7T23 13Q23 22 16 22T9 13"
        fill={skin}
      />
      <path
        fill={dark}
        d={
          [
            "M8 15Q6 4 16 5Q25 5 24 15L17 8Q14 12 8 15",
            "M8 13L8 6H23V11L18 9L15 11L13 9ZM9 15Q15 21 23 15Q22 23 16 23T9 15",
            "M8 15Q7 4 16 5T24 15L18 8Z",
            "M8 12V6L23 5V10L17 9L18 11Z",
          ][id]
        }
      />
      <path
        stroke={dark}
        strokeWidth="1.6"
        strokeLinecap="round"
        d="M13 14v.6M19 14v.6"
      />
      <path
        d="M14 18Q16 20 18 18"
        fill="none"
        stroke={id === 1 ? "white" : "#723727"}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Sky() {
  const id = useId();
  return (
    <svg
      aria-hidden="true"
      className="orbit-sky"
      viewBox="0 0 700 210"
      fill="none"
    >
      <defs>
        <radialGradient id={id + "p"} cx=".24" cy=".03" r=".94">
          {[
            "#fcf8ff",
            "#cabfff",
            "#9583ed",
            "#554699",
            "#292442",
            "#141421",
            "#101018",
          ].map((c, i) => (
            <stop key={c} offset={i / 6} stopColor={c} />
          ))}
        </radialGradient>
        <radialGradient id={id + "m"} cx=".32" cy=".12" r=".9">
          <stop stopColor="#d2fff1" />
          <stop offset=".45" stopColor="#77dac7" />
          <stop offset="1" stopColor="#25394b" />
        </radialGradient>
        <filter id={id + "n"}>
          <feTurbulence
            baseFrequency=".68"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <clipPath id={id + "c"}>
          <circle cx="410" cy="136" r="106" />
        </clipPath>
      </defs>
      {Array.from({ length: 100 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 139.52) % 700}
          cy={(i * i * 17.23) % 210}
          r={i % 7 === 0 ? 1 : 0.62}
          opacity={0.25 + (i % 5) * 0.14}
          fill="white"
        />
      ))}
      <g transform="rotate(-16 410 136)" stroke="#b7acf8" strokeWidth=".85">
        {[184, 240, 310, 392].map((r, i) => (
          <ellipse
            key={r}
            cx="410"
            cy="136"
            rx={r}
            ry={36 + i * 20}
            opacity={0.8 - i * 0.15}
          />
        ))}
      </g>
      <circle
        cx="410"
        cy="136"
        r="106"
        fill={"url(#" + id + "p)"}
        stroke="#cfbfff"
        strokeWidth=".7"
      />
      <g
        clipPath={"url(#" + id + "c)"}
        opacity=".44"
        style={{ mixBlendMode: "soft-light" }}
      >
        <rect
          x="300"
          y="28"
          width="220"
          height="220"
          filter={"url(#" + id + "n)"}
        />
      </g>
      <g transform="rotate(-16 410 136)" stroke="#dfd9ff" strokeWidth="1">
        <path d="M226 136a184 36 0 0 0 368 0" />
        <path opacity=".6" d="M170 136a240 56 0 0 0 480 0" />
      </g>
      <circle cx="232" cy="70" r="17" fill={"url(#" + id + "m)"} />
      <circle cx="557" cy="116" r="8" fill={"url(#" + id + "p)"} />
      {[
        [125, 120],
        [553, 36],
        [299, 49],
        [624, 157],
      ].map(([x, y]) => (
        <path
          key={x}
          transform={"translate(" + x + " " + y + ")"}
          fill="#e2dfff"
          d="M0-6Q0 0 5 0Q0 0 0 6Q0 0-5 0Q0 0 0-6"
        />
      ))}
    </svg>
  );
}

export function Cover({ phone }: { phone: boolean }) {
  return (
    <svg
      className="orbit-cover"
      viewBox="0 0 300 106"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="300" height="106" fill={phone ? "#ad9bff" : "#a6e7cf"} />
      {Array.from({ length: 42 }, (_, i) => (
        <path
          key={i}
          transform={"translate(0 " + (i * 3 - 65) + ")"}
          d={
            phone
              ? "M-10 90Q70 -38 151 60T320 20"
              : "M-20 100C120 130 80 -40 175 36S252 119 320 8"
          }
          fill="none"
          stroke={phone ? "#5d49be" : "#207770"}
          opacity=".64"
        />
      ))}
      {phone ? (
        <g transform="translate(87 9) rotate(-11 60 60)">
          <rect
            width="124"
            height="210"
            rx="18"
            stroke="#4d465c"
            strokeWidth="3"
            fill="#171623"
          />
          <rect x="46" y="6" width="32" height="7" rx="4" fill="#050509" />
          {Array.from({ length: 12 }, (_, i) => (
            <ellipse
              key={i}
              cx="62"
              cy="48"
              rx="15"
              ry="25"
              transform={"rotate(" + i * 15 + " 62 48)"}
              stroke="#c0adff"
              strokeWidth=".9"
              fill="none"
            />
          ))}
          <text x="62" y="90" textAnchor="middle" fill="white" fontSize="12">
            Meet Nova
          </text>
        </g>
      ) : (
        <text
          x="150"
          y="68"
          textAnchor="middle"
          fontSize="56"
          fontWeight="600"
          fill="#102f2f"
          letterSpacing="-4"
        >
          nova✳
        </text>
      )}
    </svg>
  );
}
