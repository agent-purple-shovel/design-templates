import React from "react";

// A paper-cut orchard behind a scalloped velvet proscenium.
export function View({ restricted }: { restricted: boolean }) {
  return (
    <svg
      viewBox="0 0 400 166"
      className="w-full"
      role="img"
      aria-label={
        restricted ? "Balcony rail crossing the stage" : "Full stage in view"
      }
    >
      <defs>
        <linearGradient id="dusk" x2="0" y2="1">
          <stop stopColor="#1c3942" />
          <stop offset=".62" stopColor="#7d9b93" />
          <stop offset="1" stopColor="#ffcc8a" />
        </linearGradient>
        <linearGradient id="velvet">
          <stop stopColor="#370d1b" />
          <stop offset=".5" stopColor="#a32f41" />
          <stop offset="1" stopColor="#4c0e23" />
        </linearGradient>
      </defs>
      <path fill="#30171a" d="M0 0h400v166H0z" />
      <path fill="url(#dusk)" d="M20 0h360v121H20z" />
      <circle cx="218" cy="62" r="22" fill="#ffe8af" />
      {Array.from({ length: 35 }, (_, i) => (
        <circle
          key={i}
          cx={65 + ((i * 67) % 272)}
          cy={15 + ((i * 31) % 64)}
          r={i % 4 === 0 ? 1.1 : 0.55}
          fill="#fff5cb"
        />
      ))}
      <path fill="#486764" d="M30 80Q113 64 178 98T358 61V121H30" />
      <path fill="#29484b" d="M30 116Q125 62 240 102T362 74V121H30" />
      <path fill="#183035" d="M30 98Q132 128 223 106T370 91V123H30" />
      {[
        [93, 1.2],
        [132, 0.85],
        [160, 0.52],
        [276, 0.77],
        [312, 1.15],
        [254, 0.46],
      ].map(([x, k]) => (
        <g key={x} transform={`translate(${x} 117) scale(${k})`}>
          <path
            fill="#172f33"
            d="M-5 0L-1-23L-19-40L-2-28L-4-56L2-34L22-50L3-28L4 0Z"
          />
          {[
            [0, -62],
            [-13, -48],
            [14, -51],
          ].map(([a, b]) => (
            <g key={a}>
              <circle cx={a} cy={b} r="16" fill="#173438" />
              <path
                d={`M${a - 15} ${b}q3-18 22-14`}
                stroke="#bfab72"
                fill="none"
              />
              <circle cx={a - 6} cy={b - 5} r="2" fill="#edbf74" />
            </g>
          ))}
        </g>
      ))}
      <path fill="#b5794a" d="M40 122H360L390 153H10Z" />
      {Array.from({ length: 15 }, (_, i) => (
        <path
          key={i}
          d={`M${60 + 20 * i} 122l${(i - 7) * 6} 31`}
          stroke="#71412e"
        />
      ))}
      {[false, true].map((flip) => (
        <g
          key={String(flip)}
          transform={flip ? "translate(400) scale(-1 1)" : undefined}
        >
          <path
            fill="#501124"
            stroke="#d3975b"
            strokeWidth="3"
            d="M0 0H201Q183 49 108 19Q81 49 34 41V150H0"
          />
          {[0, 13, 26, 39].map((i) => (
            <path
              key={i}
              fill="url(#velvet)"
              stroke="#481222"
              d={`M${i} 0H${65 + i} Q${54 + i} 70 ${17 + i / 2} 89L${35 + i} 146H${i}Z`}
            />
          ))}
          <path
            fill="none"
            stroke="#e2b66d"
            strokeWidth="4"
            d="M12 80Q24 95 45 86M34 90v20"
          />
          <path fill="#d0994c" d="M34 100l-5 16h10zM0 0h9v152H0" />
        </g>
      ))}
      <path fill="#dda45d" d="M200 3l7 10-7 10-7-10Z" />
      {restricted && (
        <g data-rail="" fill="#24191a">
          <rect y="108" width="400" height="12" />
          <rect y="109" width="400" height="2" fill="#936b4b" />
          {[28, 98, 168, 238, 308, 378].map((x) => (
            <path
              key={x}
              transform={`translate(${x} 120)`}
              d="M-7 0Q-2 7-6 14T-4 28L-9 46H9L4 28Q10 21 6 14T7 0Z"
            />
          ))}
        </g>
      )}
    </svg>
  );
}
