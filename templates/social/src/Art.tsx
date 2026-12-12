import React, { useId } from "react";
import { media, type Channel } from "./model";

export function Flower() {
  return (
    <svg
      width="36"
      height="36"
      viewBox="-20 -20 40 40"
      fill="currentColor"
      aria-hidden="true"
    >
      {Array.from({ length: 8 }, (_, i) => (
        <rect
          key={i}
          x="-4.2"
          y="-20"
          width="8.4"
          height="23"
          rx="4.2"
          transform={`rotate(${i * 45 + 12})`}
        />
      ))}
      <circle r="4.3" fill="white" />
    </svg>
  );
}
export function Network({ channel }: { channel: Channel }) {
  const id = useId();
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      aria-label={channel}
      role="img"
    >
      {channel === "Instagram" ? (
        <>
          <linearGradient id={id} x1="0" y1="1" x2=".7" y2="0">
            <stop stopColor="#ffc532" />
            <stop offset=".48" stopColor="#ff225e" />
            <stop offset="1" stopColor="#9635dd" />
          </linearGradient>
          <rect width="24" height="24" rx="7" fill={`url(#${id})`} />
          <g stroke="white" strokeWidth="1.9" fill="none">
            <rect x="4" y="4" width="16" height="16" rx="5" />
            <circle cx="12" cy="12" r="3.8" />
          </g>
          <circle cx="17" cy="7" r="1.2" fill="white" />
        </>
      ) : channel === "Facebook" ? (
        <>
          <circle r="12" cx="12" cy="12" fill="#176bff" />
          <path
            fill="white"
            d="M10 24V14H7v-4h3V8q0-6 7-5v4q-3-.5-3 2v1h3l-.6 4H14v10Z"
          />
        </>
      ) : channel === "X" ? (
        <path
          d="M2 3h6l14 18h-6ZM21 3 3 21"
          fill="none"
          stroke="black"
          strokeWidth="2"
        />
      ) : (
        <>
          <rect width="24" height="24" rx="6" />
          {["#00fff5", "#ff215b", "white"].map((c, i) => (
            <path
              key={c}
              transform={["translate(-.9 -.5)", "translate(.9 .5)", ""][i]}
              fill={c}
              d="M12 4h3q.5 4 4.5 4v3q-3 0-4.5-1.6V15a5 5 0 1 1-5.8-5v3a2 2 0 1 0 2.8 2Z"
            />
          ))}
        </>
      )}
    </svg>
  );
}
const ink = "#211124";
const cream = "#fff7de";
const red = "#f51c30";
const blush = "#ffb9da";
const blue = "#172fbe";
function Star({
  x,
  y,
  r = 14,
  c = cream,
}: {
  x: number;
  y: number;
  r?: number;
  c?: string;
}) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${r / 20})`}
      fill={c}
      d="M0-23Q2-2 19 0Q2 2 0 23Q-2 2-19 0Q-2-2 0-23"
    />
  );
}
function Can({
  x = 100,
  y = 100,
  angle = -16,
  colour = red,
  type = cream,
  flavour = "Cherry",
  scale = 1,
}: {
  x?: number;
  y?: number;
  angle?: number;
  colour?: string;
  type?: string;
  flavour?: string;
  scale?: number;
}) {
  const id = useId();
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <linearGradient id={id}>
        {[
          "#0007",
          "#fff2",
          "#fff7",
          "#fff1",
          "#0000",
          "#0002",
          "#0006",
          "#fff3",
        ].map((s, i) => (
          <stop
            key={i}
            offset={[0, 0.08, 0.18, 0.3, 0.5, 0.75, 0.94, 1][i]}
            stopColor={s}
          />
        ))}
      </linearGradient>
      <ellipse cy="77" rx="34" ry="6" fill="#999" />
      <path
        fill={colour}
        d="M-34-76Q-34-70-42-61V65L-34 77Q0 84 34 77L42 65V-61Q34-70 34-76Z"
      />
      <ellipse
        cy="-76"
        rx="36"
        ry="4.5"
        fill="#eee"
        stroke="#999"
        strokeWidth="1.5"
      />
      <ellipse cy="-76" rx="32" ry="2.5" fill="#aaa" />
      <g fill={type} textAnchor="middle" fontWeight="900">
        <text y="-49" fontSize="6" letterSpacing="1.2">
          REAL SODA
        </text>
        <g
          transform="rotate(-10) skewX(-10)"
          fontFamily="Georgia,serif"
          letterSpacing="-5"
          stroke={type}
          strokeWidth="2"
        >
          <text y="-6" fontSize="56">
            Pip
          </text>
          <text y="29" fontSize="49">
            Pop
          </text>
        </g>
        <text y="54" fontSize="13">
          {flavour}
        </text>
        <text y="66" fontSize="6">
          330 mL
        </text>
      </g>
      <path
        fill={`url(#${id})`}
        d="M-35-76Q-34-70-42-61V65L-34 78Q0 85 34 78L42 65V-61Q34-70 35-76Z"
      />
    </g>
  );
}
function Cherries({
  x = 100,
  y = 98,
  scale = 1,
}: {
  x?: number;
  y?: number;
  scale?: number;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      stroke={ink}
      strokeWidth="3"
    >
      <path fill="none" d="M-36 30Q8 0 14-64Q17-12 33 40" />
      <path fill="#5ba835" d="M14-56Q-28-79-55-36Q-21-21 14-56Z" />
      {[-36, 36].map((x, i) => (
        <g
          key={x}
          transform={`translate(${x} ${i ? 45 : 28}) rotate(${i ? 8 : -12})`}
        >
          <circle r="34" fill={red} />
          <path
            d="M-24-8q2-10 13-13"
            stroke={cream}
            fill="none"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <ellipse rx="3" ry="7" cx="-6" cy="-4" />
          <ellipse rx="3" ry="7" cx="9" cy="-4" />
          <path d="M-13 9Q0 28 16 8" fill="none" strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
}
function Poster({
  lines,
  c,
  size = 46,
  y = 75,
}: {
  lines: string[];
  c: string;
  size?: number;
  y?: number;
}) {
  return (
    <g
      fill={c}
      stroke={c}
      strokeWidth="1.7"
      fontWeight="1000"
      letterSpacing="-3"
      textAnchor="middle"
      transform="rotate(-7 100 100)"
    >
      {lines.map((line, i) => (
        <text
          key={i}
          x="100"
          y={y + i * size * 0.87}
          fontSize={size}
          textLength={165}
          lengthAdjust="spacingAndGlyphs"
        >
          {line}
        </text>
      ))}
    </g>
  );
}
function Face({ x, y, r, c }: { x: number; y: number; r: number; c: string }) {
  return (
    <g
      transform={`translate(${x} ${y}) rotate(-16) scale(${r / 50})`}
      fill={ink}
    >
      <circle r="50" fill={c} stroke={ink} strokeWidth="3" />
      <ellipse cx="-11" cy="-10" rx="5" ry="14" />
      <ellipse cx="11" cy="-10" rx="5" ry="14" />
      <path
        d="M-32 7Q-4 55 32 7M-37 10l10-6M28 4l9 6"
        stroke={ink}
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  );
}
export function Art({ art }: { art: number }) {
  const bg = [
    blush,
    "#ffd834",
    "#d8fa46",
    "#ff662c",
    "#bcb0ff",
    red,
    "#87d8ff",
    blue,
    "#ff9ac3",
    "#ffb428",
    "#ffe29a",
    "#b9efd6",
    "#fb553e",
    "#f8acf2",
  ][art];
  const citrus = art === 2 || art === 7;
  return (
    <svg
      viewBox="0 0 200 200"
      className="social-art"
      role="img"
      aria-label={media[art]}
      fontFamily="Arial,sans-serif"
    >
      <rect width="200" height="200" fill={bg} />
      {(art === 0 || art === 10) && (
        <>
          <ellipse
            cx="98"
            cy="181"
            rx="74"
            ry="10"
            fill={art ? "#efaa5a" : "#ee6baa"}
            transform="rotate(-6 98 181)"
          />
          <Can
            flavour={art ? "Peach" : "Cherry"}
            colour={art ? "#ff744f" : red}
            angle={art ? 14 : -16}
          />
          <Star x={35} y={50} r={19} />
          <Star x={157} y={62} r={24} />
          <Star x={170} y={39} r={9} />
          {art === 0 ? (
            <Cherries x={44} y={140} scale={0.52} />
          ) : (
            <Face x={145} y={150} r={32} c={blush} />
          )}
        </>
      )}
      {art === 1 && (
        <>
          <Poster lines={["GOOD", "MOOD"]} c={blue} size={60} y={69} />
          <Face x={110} y={156} r={37} c={cream} />
        </>
      )}
      {citrus && (
        <g transform={art === 7 ? "rotate(32 100 100)" : ""}>
          {art === 7 &&
            Array.from({ length: 20 }, (_, i) => (
              <path
                key={i}
                transform={`rotate(${18 * i} 100 100)`}
                d="M100 100L82-60H112Z"
                fill="#5477ff"
              />
            ))}
          <g transform="rotate(38 100 100)" stroke={ink} strokeWidth="3">
            <path
              fill="#fff128"
              d="M40 43Q51 41 56 36C95 9 178 64 165 136Q161 147 166 158Q165 175 147 171C91 183 28 137 42 63Q29 45 40 43Z"
            />
            <path fill="#419b4b" d="M42 44Q30 2 98-6Q89 24 42 44Z" />
          </g>
          <Face x={100} y={100} r={45} c="#fff128" />
          <Star x={32} y={61} c={ink} />
          <Star x={166} y={155} c={ink} />
        </g>
      )}
      {art === 3 && (
        <>
          <circle cx="100" cy="115" r="77" fill="#ffce38" />
          <Poster lines={["Off", "Duty"]} c={cream} size={72} y={83} />
        </>
      )}
      {art === 4 && (
        <>
          <Can
            colour="#5e26cb"
            flavour="Grape"
            x={55}
            y={119}
            angle={-19}
            scale={0.93}
          />
          <Can
            colour="#ff549e"
            type="#6e1043"
            flavour="Berry"
            x={145}
            y={83}
            angle={16}
            scale={0.93}
          />
          <Star x={79} y={24} />
          <Star x={108} y={140} r={20} />
        </>
      )}
      {(art === 5 || art === 11) && (
        <>
          {Array.from({ length: 20 }, (_, i) => (
            <path
              key={i}
              fill={art === 5 ? cream : blue}
              d={`M${(i * 20) % 200} ${(i % 2) * 20 + (i >= 10 ? 160 : 0)}h20v20h-20Z`}
            />
          ))}
          <Poster
            lines={art === 5 ? ["HAPPY", "HOUR!"] : ["STAY", "COOL"]}
            c={art === 5 ? cream : blue}
            size={53}
            y={96}
          />
        </>
      )}
      {art === 6 && (
        <>
          {Array.from({ length: 7 }, (_, i) => (
            <path
              key={i}
              d={`M-30 ${i * 36 + 12}q30-30 60 0t60 0t60 0t60 0`}
              fill="none"
              stroke="#dcfaff"
              strokeWidth="5"
            />
          ))}
          <circle
            cx="105"
            cy="106"
            r="62"
            fill="none"
            stroke="#2797cf"
            strokeWidth="43"
          />
          {["#ff4d96", cream].map((c, i) => (
            <circle
              key={c}
              cx="100"
              cy="100"
              r="62"
              stroke={c}
              strokeWidth="43"
              strokeDasharray={i ? "32.46" : "none"}
              fill="none"
            />
          ))}
          <Star x={42} y={41} r={22} />
          <Star x={156} y={154} r={18} />
        </>
      )}
      {art === 8 && (
        <>
          <Cherries />
          <Star x={30} y={85} c={cream} />
          <Star x={165} y={42} r={24} />
        </>
      )}
      {art === 9 && (
        <>
          <Poster lines={["WEEKEND", "MARKET"]} c={ink} size={47} y={60} />
          <path d="M0 150l40-28 40 28 40-28 40 28 40-28V200H0Z" fill={red} />
          <text
            x="100"
            y="182"
            textAnchor="middle"
            fill={cream}
            fontSize="21"
            fontWeight="900"
          >
            SAT • 8–2
          </text>
        </>
      )}
      {art === 12 && (
        <>
          <g transform="rotate(20 100 100)">
            <path
              d="M-7 60A107 107 0 0 0 207 60"
              fill="#093"
              stroke={ink}
              strokeWidth="3"
            />
            <path d="M6 60A94 94 0 0 0 194 60" fill={blush} />
            <path d="M13 60A87 87 0 0 0 187 60Z" fill="#ff3557" />
            {[50, 82, 117, 150].map((x, i) => (
              <ellipse key={x} cx={x} cy={80 + (i % 2) * 18} rx="4" ry="8" />
            ))}
          </g>
          <Star x={164} y={42} r={23} />
          <Star x={39} y={145} />
        </>
      )}
      {art === 13 && (
        <>
          {Array.from({ length: 10 }, (_, i) => (
            <path
              key={i}
              transform={`rotate(${36 * i} 100 100)`}
              d="M100 100Q100 10 280 10L280 80Q170 30 100 100"
              fill={red}
            />
          ))}
          <Face x={100} y={100} r={53} c="#ffdf1b" />
        </>
      )}
    </svg>
  );
}
