import type { venues } from "./programme";
export function Mark({ mark }: { mark: (typeof venues)[number]["mark"] }) {
  return (
    <svg
      width="38"
      height="28"
      viewBox="0 0 38 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.6"
      aria-hidden="true"
    >
      {mark === "cuts"
        ? [0, 9, 18].map((x) => (
            <path
              key={x}
              transform={`translate(${x})`}
              d="M2 26 16 2"
              strokeWidth="6"
            />
          ))
        : mark === "waves"
          ? [0, 8, 16].map((y) => (
              <path
                key={y}
                transform={`translate(0 ${y})`}
                d="M1 8 Q5 0 10 6 T19 6 T28 6 T37 5"
              />
            ))
          : [10, 18, 26].map((x) => (
              <ellipse
                key={x}
                cx={x + 1}
                cy="14"
                rx="9"
                ry="12"
                strokeWidth="2.6"
              />
            ))}
    </svg>
  );
}
export function Poster() {
  return (
    <header className="poster">
      <div className="wrap flex items-center justify-between">
        <svg className="emblem" viewBox="-50 -50 100 100" aria-hidden="true">
          {Array.from({ length: 16 }, (_, i) => (
            <path
              key={i}
              transform={`rotate(${i * 22.5})`}
              d="M-4 -49 H4 L7 -12 L-4 -5Z"
            />
          ))}
          <circle r="12" />
        </svg>
        <h1>
          <svg viewBox="0 0 700 110" role="img" aria-label="Changeover">
            <text
              textLength="694"
              lengthAdjust="spacingAndGlyphs"
              x="1"
              y="102"
              fontFamily="Arial, sans-serif"
              fontWeight="1000"
              fontSize="133"
              letterSpacing="-2"
              stroke="currentColor"
              strokeWidth="4"
            >
              CHANGEOVER
            </text>
          </svg>
        </h1>
        <div className="imprint">
          <strong>SAT 16 NOV</strong>
          <span>PORT KESTREL</span>
          <div className="barcode" />
        </div>
      </div>
      <svg className="grain" aria-hidden="true" width="100%" height="100%">
        <filter id="press">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".54"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feComponentTransfer>
            <feFuncA type="linear" slope="4" intercept="-1.6" />
          </feComponentTransfer>
        </filter>
        <rect width="100%" height="100%" filter="url(#press)" />
      </svg>
      <div className="fold" />
    </header>
  );
}
