import React from "react";
import { Minus, Plus } from "lucide-react";

const strokes = [
  "M17 5C6 3 -1 39 9 39C21 39 26 -1 16 6",
  "M6 16L19 4L9 40",
  "M4 13C18 -9 30 12 2 36Q8 33 20 38",
  "M6 10C21 -4 27 10 10 20C32 15 12 50 2 35",
  "M16 2Q10 10 2 26L23 23M20 10L12 41",
  "M24 4L10 5L4 21C27 4 17 47 1 36",
  "M22 4C8 3 -4 41 10 39C21 37 26 13 6 25",
  "M3 7L24 3Q14 17 5 40",
  "M14 20C-3 8 24 -6 21 10C17 20 -3 26 4 37C15 48 28 27 14 20",
  "M19 17C6 31 1 14 13 6Q32 -4 8 40",
];
export function Counter({
  covers,
  change,
}: {
  covers: number;
  change: (n: number) => void;
}) {
  return (
    <div className="covers flex items-center justify-center gap-5">
      <button
        aria-label="Remove a cover"
        disabled={covers === 1}
        onClick={() => change(covers - 1)}
      >
        <Minus size={19} aria-hidden />
      </button>
      <output className="flex items-center justify-center gap-2">
        <span className="sr-only">{covers} </span>
        <svg
          aria-hidden="true"
          viewBox={covers > 9 ? "-2 0 54 46" : "-2 0 29 46"}
          height="46"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {String(covers)
            .split("")
            .map((n, i) => (
              <path
                key={i}
                d={strokes[Number(n)]}
                transform={`translate(${i * 25} 0)`}
              />
            ))}
        </svg>
        {covers === 1 ? "cover" : "covers"}
      </output>
      <button
        aria-label="Add a cover"
        disabled={covers === 99}
        onClick={() => change(covers + 1)}
      >
        <Plus size={19} aria-hidden />
      </button>
    </div>
  );
}
