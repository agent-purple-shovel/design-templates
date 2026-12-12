import React from "react";
export function Bloom({ size = 30 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="currentColor"
    >
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${30 * i} 20 20)`}
          d="M20 18 C17 12 15 1 20 1 C25 1 24 11 20 18"
        />
      ))}
    </svg>
  );
}
function ridge(y: number, slope: number, phase: number) {
  return Array.from({ length: 111 }, (_, i) => {
    const x = i * 2;
    return (
      (i ? "L" : "M") +
      x +
      " " +
      (
        y +
        slope * x +
        Math.sin(x / 23 + phase) * 5 +
        Math.sin(x / 8 + phase) * 1.7 +
        Math.cos(i * 7) * 0.9
      ).toFixed(1)
    );
  }).join("");
}
export function Coast({ light }: { light: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 100"
      preserveAspectRatio="xMidYMid slice"
      className="muse-coast"
    >
      <rect width="220" height="100" fill={light ? "#eee5d7" : "#dddff4"} />
      <circle
        cx={light ? 80 : 140}
        cy="35"
        r="22"
        fill={light ? "#eeb284" : "#fff8db"}
      />
      <path
        d={ridge(55, -0.03, 2) + "V100H0Z"}
        fill={light ? "#c5baba" : "#abaedb"}
      />
      <path
        d={ridge(38, 0.23, 4) + "V100H0Z"}
        fill={light ? "#938d9f" : "#777cbe"}
      />
      <rect
        y="62"
        width="220"
        height="38"
        fill={light ? "#cdc3ba" : "#a8afe4"}
      />
      {Array.from({ length: 64 }, (_, i) => (
        <path
          key={i}
          stroke={i % 3 ? "#fffaea" : "#56598c"}
          opacity=".85"
          strokeWidth={0.5 + (i % 3) * 0.22}
          d={`M${(i * 71) % 217} ${63 + ((i * 17) % 36)}h${6 + ((i * 7) % 39)}`}
        />
      ))}
      <g fill="#393960">
        {light ? (
          <>
            <path d={ridge(122, -0.38, 2) + "V100H0Z"} />
            <path
              d="M150 68L155 32H166L171 68Z"
              fill="#fff5de"
              stroke="#393960"
            />
            <path d="M151 33V30H170V33H165L170 65H163V33ZM154 30V21H167V30ZM152 21L160 15L169 21ZM156 45h2v5h-2Z" />
            <path d="M156 23h6v6h-6Z" fill="#ffd789" />
          </>
        ) : (
          <>
            <path d={ridge(148, -0.48, 1) + "V100H0Z"} fill="#505592" />
            <path d={ridge(49, 0.45, 4) + "V100H0Z"} />
            {Array.from({ length: 34 }, (_, i) => (
              <path
                key={i}
                d={`M${i * 3} ${31 + i * 1.4 + Math.sin(i * 13) * 7}l-4 14h2l-5 12h14l-5 -12h2Z`}
              />
            ))}
          </>
        )}
      </g>
      <g
        stroke="#363354"
        strokeLinecap="round"
        strokeWidth="1.5"
        fill="none"
        transform={light ? "translate(15 2)" : "translate(70 -1)"}
      >
        <path d="M31 24q6 0 9 5q2 -5 10 -7M16 35q4 0 6 3q2 -4 6 -4M20 17q4 0 6 3q2 -4 6 -4" />
      </g>
    </svg>
  );
}
