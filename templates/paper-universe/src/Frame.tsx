import type { CSSProperties } from "react";

function Sprig({
  x,
  y,
  size,
  angle,
  colour,
  berries = false,
}: {
  x: number;
  y: number;
  size: number;
  angle: number;
  colour: string;
  berries?: boolean;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}
      fill={colour}
    >
      <path d="M-3 0Q-4 -66 9 -136Q1 -81 3 0" />
      {Array.from({ length: 5 }, (_, i) =>
        [-1, 1].map((side) => (
          <g
            key={side}
            transform={`translate(${i * i * 0.33} ${-i * 23 - 18 + (side === 1 ? 6 : 0)}) scale(${side * (1 - i * 0.09)} ${1 - i * 0.09})`}
          >
            {berries ? (
              <>
                <path d="M0 0L20 -23L0 -4" />
                <circle cx="19" cy="-22" r="9" />
              </>
            ) : (
              <>
                <path d="M0 0Q28 1 45 -36Q7 -36 0 0" />
                <path d="M0 0L45 -36Q7 -36 0 0" fill="#fff7ae" opacity=".22" />
              </>
            )}
          </g>
        )),
      )}
      <path d="M7 -118Q-6 -139 15 -156Q30 -136 7 -118" />
    </g>
  );
}

function Broadleaf({
  x,
  y,
  size,
  colour,
}: {
  x: number;
  y: number;
  size: number;
  colour: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path fill="#663b2c" d="M-9 279L-4 12L9 279Z" />
      <path
        d="M-76 19C-103 -17 -76 -69 -41 -77C-38 -122 39 -139 55 -76C102 -57 109 -7 87 23C123 67 67 123 26 108C1 147 -52 129 -58 98C-105 91 -121 43 -76 19"
        fill={colour}
      />
      <path
        d="M0 -116Q42 -120 55 -76C102 -57 109 -7 87 23C123 67 67 123 26 108L0 127Z"
        fill="#732228"
        opacity=".23"
      />
      <path
        d="M-4 160L0 -81L3 -5L56 -55L3 5L4 67L77 14L4 77L6 160M0 47L-62 -11L-1 34M0 96L-59 49L0 86"
        fill="#59282a"
      />
      <g fill="#ffdb81">
        {Array.from({ length: 32 }, (_, i) => (
          <path
            key={i}
            opacity={i % 2 ? 0.52 : 0.32}
            transform={`translate(${Math.cos(i * 5) * ((i % 4) * 13 + 34)} ${Math.sin(i * 5) * ((i % 4) * 16 + 43)}) rotate(${i * 73})`}
            d="M0 0Q-10 -6 0 -19Q9 -8 0 0"
          />
        ))}
      </g>
    </g>
  );
}

function Fir({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-12 545L0 70L11 545" fill="#43292a" />
      {[4, 3, 2, 1, 0].map((i) => (
        <g
          key={i}
          transform={`translate(0 ${i * 65}) scale(${0.67 + i * 0.2} 1)`}
        >
          <path
            d="M0 0L106 190L0 155L-106 190Z"
            fill={
              i % 2 ? "var(--paper-universe-fir)" : "var(--paper-universe-pine)"
            }
          />
          <path d="M0 0L106 190L0 155" fill="#091c2d" opacity=".42" />
          <path
            d="M-89 160L-50 148L-72 131L0 2L76 135L54 150L90 162L0 136Z"
            fill="#0a1c2f"
            opacity={i ? 0.24 : 0}
          />
          <path
            d="M-46 132L-19 108M-17 135L-8 126M25 124L45 141M11 104L25 116"
            stroke="#faeda4"
            strokeWidth="4"
            opacity=".24"
          />
        </g>
      ))}
    </g>
  );
}

export function Frame({ right, scene }: { right: boolean; scene: number }) {
  return (
    <svg
      viewBox="0 0 500 800"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`paper-universe-frame paper-universe-layer ${right ? "paper-universe-right" : ""}`}
      style={{ "--paper-universe-depth": 0.8 } as CSSProperties}
    >
      <g transform={right ? "translate(500 0) scale(-1 1)" : undefined}>
        <g className="paper-universe-shadow">
          {scene === 1 ? (
            <>
              <path
                d="M-20 237L110 327L194 551L274 595L401 800H-20Z"
                fill="var(--paper-universe-soil)"
              />
              <path d="M110 327L78 629L194 551Z" fill="#431935" opacity=".38" />
              <Sprig
                x={145}
                y={575}
                size={1.7}
                angle={12}
                colour="var(--paper-universe-pine)"
              />
            </>
          ) : right ? (
            <>
              <Fir x={288} y={250} size={0.74} />
              <Fir x={95} y={37} size={1.34} />
              <Fir x={209} y={127} size={1.07} />
            </>
          ) : (
            <>
              <Broadleaf x={258} y={405} size={0.88} colour="#ffb42f" />
              <Broadleaf x={133} y={254} size={1.51} colour="#f1702c" />
              <Fir x={54} y={205} size={1} />
              <Broadleaf x={213} y={490} size={0.72} colour="#d64720" />
            </>
          )}
        </g>
        <path
          fill="var(--paper-universe-pine)"
          d="M-20 475Q15 416 84 467Q123 383 202 483Q247 445 283 527Q344 481 376 550Q414 541 435 617L513 800H-20Z"
        />
        <Sprig
          x={75}
          y={602}
          size={1.6}
          angle={-17}
          colour="var(--paper-universe-leaf)"
        />
        <Sprig
          x={110}
          y={617}
          size={1.25}
          angle={25}
          colour="#edaa33"
          berries
        />
      </g>
    </svg>
  );
}

function Mushroom() {
  return (
    <g transform="translate(218 201) rotate(-15)">
      <path d="M-12 49L-5 1H6L13 49" fill="#f6d490" />
      <path d="M-43 3Q0 -71 43 3Q0 17 -43 3" fill="#f35c2b" />
      <path d="M0 -34Q18 -37 43 3L0 10" fill="#ad1e1d" opacity=".42" />
      <g fill="#fff4c2">
        <circle cx="-18" cy="-7" r="5" />
        <circle cx="0" cy="-22" r="6" />
        <circle cx="14" cy="-6" r="4" />
      </g>
    </g>
  );
}

export function Understory({ right }: { right: boolean }) {
  return (
    <svg
      viewBox="0 0 650 360"
      aria-hidden="true"
      preserveAspectRatio="none"
      className={`paper-universe-understory paper-universe-layer ${right ? "paper-universe-right" : ""}`}
      style={{ "--paper-universe-depth": 1.25 } as CSSProperties}
    >
      <g transform={right ? "translate(650 0) scale(-1 1)" : undefined}>
        <g className="paper-universe-shadow">
          <Sprig
            x={362}
            y={260}
            size={1.12}
            angle={39}
            colour="var(--paper-universe-leaf)"
          />
          <Sprig
            x={463}
            y={293}
            size={1.2}
            angle={-6}
            colour="var(--paper-universe-pine)"
          />
          <Sprig x={434} y={265} size={1} angle={44} colour="#fec14b" berries />
          <Sprig
            x={480}
            y={354}
            size={1.27}
            angle={40}
            colour="var(--paper-universe-fir)"
          />
          <path
            fill="var(--paper-universe-bush)"
            d="M-20 99Q48 15 137 139Q196 82 272 171Q351 126 375 222Q442 170 486 258Q578 212 639 362H-20Z"
          />
          <Sprig
            x={154}
            y={266}
            size={1.64}
            angle={-24}
            colour="var(--paper-universe-fir)"
          />
          <Sprig x={98} y={246} size={1.46} angle={-53} colour="#ef9d23" />
          <Sprig
            x={348}
            y={288}
            size={1.27}
            angle={-16}
            colour="var(--paper-universe-leaf)"
          />
          <Sprig
            x={294}
            y={268}
            size={1.03}
            angle={-21}
            colour="#ef5d2b"
            berries
          />
          {!right && (
            <>
              <Mushroom />
              <g transform="translate(22 101) scale(.68)">
                <Mushroom />
              </g>
            </>
          )}
          <Sprig
            x={363}
            y={321}
            size={1.2}
            angle={34}
            colour="var(--paper-universe-pine)"
          />
          <path
            fill="var(--paper-universe-front)"
            d="M-20 188Q31 134 101 200Q179 175 203 229Q239 199 275 256Q333 216 366 274Q462 259 482 330L587 370H-20Z"
          />
        </g>
      </g>
    </svg>
  );
}

export function Grain() {
  return (
    <svg
      className="paper-universe-grain"
      width="100%"
      height="100%"
      aria-hidden="true"
    >
      <defs>
        <filter
          id="paper-universe-fibre"
          x="0"
          y="0"
          width="100%"
          height="100%"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".65"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <pattern
          id="paper-universe-sheet"
          width="160"
          height="160"
          patternUnits="userSpaceOnUse"
        >
          <rect width="160" height="160" filter="url(#paper-universe-fibre)" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#paper-universe-sheet)" />
    </svg>
  );
}
