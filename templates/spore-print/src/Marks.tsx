import { CircleHelp } from "lucide-react";
import type { Trait } from "./collection";
const circle = (n: number) => Array.from({ length: n }, (_, i) => i);
export function Print() {
  return (
    <svg className="print-mark" viewBox="-50 -50 100 100" aria-hidden="true">
      {circle(180).map((i) => (
        <path
          key={i}
          transform={`rotate(${i * 2})`}
          d={`M0 ${9 + Math.sin(i) * 2} Q${Math.sin(i) * 4} 19 0 ${44 + Math.sin(i * 97) * 3}`}
          stroke="currentColor"
          opacity={0.68 + Math.sin(i * 13) * 0.3}
          fill="none"
          strokeWidth={i % 3 === 0 ? 1.6 : 0.95}
        />
      ))}
    </svg>
  );
}
const swatches: Record<string, string> = {
  Red: "#c54c2e",
  Gold: "#edaa32",
  Olive: "#818948",
  Blue: "#6489a2",
};
export function Mark({ trait, value }: { trait: Trait; value: string }) {
  if (value === "Not sure")
    return <CircleHelp size={23} strokeWidth={1.4} aria-hidden="true" />;
  return (
    <svg
      viewBox="-22 -22 44 44"
      width="38"
      height="38"
      stroke="currentColor"
      aria-hidden="true"
      fill="none"
    >
      {trait === "colour" ? (
        <circle r="14" fill={swatches[value]} />
      ) : trait === "stem" ? (
        <>
          <path d="M-8 -18Q-4 1 -11 18H11Q5 0 8 -18Z" />
          {value === "Ring" ? (
            <path
              d="M-7 -5Q-8 0 -14 4Q-7 8 0 5Q8 8 14 4Q8 0 7 -5Z"
              fill="#e2cb9f"
            />
          ) : value === "Stripes" ? (
            <path d="M-3 -17L-5 16M3 -17L5 16M0 -17V16" />
          ) : (
            circle(8).map((i) => (
              <circle
                key={i}
                cx={i % 2 ? 3 : -3}
                cy={i * 4 - 14}
                r="1.3"
                fill="currentColor"
              />
            ))
          )}
        </>
      ) : (
        <>
          <circle r="19" fill="#eadab9" />
          {value === "Pores"
            ? circle(56).map((i) => {
                const r = 6 + i * 0.2;
                return (
                  <circle
                    key={i}
                    r="1.12"
                    cx={r * Math.cos(i * 2.4)}
                    cy={r * Math.sin(i * 2.4)}
                  />
                );
              })
            : value === "Gills"
              ? circle(40).map((i) => (
                  <path
                    key={i}
                    transform={`rotate(${i * 9})`}
                    d={i % 2 ? "M0 4L0 19" : "M0 9L0 19"}
                    strokeWidth=".85"
                  />
                ))
              : circle(11).map((i) => (
                  <path
                    key={i}
                    transform={`rotate(${(i * 360) / 11})`}
                    d="M0 4Q-3 9 1 13L4 18M0 12L-3 18"
                    strokeWidth="1.7"
                  />
                ))}
          <circle r="4" fill="#fff4db" />
        </>
      )}
    </svg>
  );
}
