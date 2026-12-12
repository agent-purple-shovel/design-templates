import React, { useId } from "react";

export function Mark() {
  return (
    <svg
      aria-hidden="true"
      width="37"
      height="37"
      viewBox="0 0 40 40"
      fill="none"
    >
      <path
        fill="#6842dc"
        d="M3 18C3 8 10 2 21 2c10 0 17 7 17 16s-7 16-17 16h-7L4 39l2-11Q3 24 3 18"
      />
      <path
        stroke="white"
        strokeWidth="3.7"
        strokeLinecap="round"
        d="m11 21 6-8m0 11 8-11m0 9 4-5"
      />
    </svg>
  );
}

const looks = [
  ["#ffc6ab", "#ffdbba", "#42232c", "#fa6548"],
  ["#aedede", "#e5a376", "#212336", "#407a67"],
  ["#f8c3de", "#a85f40", "#321e2b", "#f5bc48"],
  ["#ffda8d", "#f9be92", "#92462f", "#5864ba"],
  ["#c4d1ff", "#ffce9c", "#252439", "#f87d9a"],
  ["#d9d4fe", "#8f4d35", "#2d2026", "#faf1db"],
  ["#b8dfb5", "#ffdcc4", "#ba5427", "#286983"],
  ["#f2c29f", "#ebae87", "#622e20", "#8ca7cb"],
  ["#d2baff", "#ffd2a8", "#262037", "#7862ed"],
];

// A set of hand-drawn portraits with the same proportions at thumbnail size.
export function Avatar({ id, size = 40 }: { id: number; size?: number }) {
  const [paper, skin, hair, shirt] = looks[id];
  const curls = id === 2 || id === 5;
  const long = [0, 4, 6, 8].includes(id);
  return (
    <svg
      className="relay-avatar"
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill={skin}
      stroke="#291d29"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="80" height="80" stroke="none" fill={paper} />
      {long && (
        <path
          fill={hair}
          d="M16 65C5 56 16 43 14 33 12 11 33 2 48 8c17 4 16 22 19 32 0 9 13 17-2 26Z"
        />
      )}
      {curls && (
        <path
          fill={hair}
          d="M16 41Q3 36 12 24 8 14 22 13 24 1 37 7 49-2 55 12 70 9 67 25 78 34 65 41Z"
        />
      )}
      {id === 8 && <circle cx="24" cy="16" r="14" fill={hair} />}
      <path fill={shirt} d="M8 83q1-17 26-22h12q23 3 26 22" />
      <path d="M34 52v9l-4 2q9 13 21 0l-4-2V50" />
      <path d="M22 36C11 31 15 50 25 47c5 16 27 18 33-1 8 0 9-14 1-10C62 6 19 4 22 36Z" />
      <g fill={hair}>
        {long ? (
          id === 4 ? (
            <path d="M19 39q-2-32 23-29 20 0 20 27l-6-9v3H39l-3-8-1 8h-9l-4 14Z" />
          ) : (
            <path d="M20 36Q15 9 40 10q22-1 22 26c-10-1-14-13-15-17q-4 13-23 16l-1 8Z" />
          )
        ) : curls ? (
          <path d="M19 33Q15 7 47 11q19 1 15 24l-4 4-4-15q-8 5-13 0-5 7-13 2l-5 14Z" />
        ) : (
          <path d="M21 38Q10 22 22 18l-4-6q12 2 18-4 12-7 21 5 12 1 3 25l-6-16q-12 9-28 6l-2 12Z" />
        )}
        {id === 3 && (
          <path d="M22 41q6 13 15 6 5-2 10 1 7 4 12-9-2 24-17 24T22 41" />
        )}
      </g>
      <path strokeWidth="2.2" fill="none" d="M29 34q3-2 6-1m12 0q4-1 6 1" />
      <g fill="#291d29" stroke="none">
        <ellipse cx="33" cy="39" rx="1.9" ry="2.6" />
        <ellipse cx="50" cy="39" rx="1.9" ry="2.6" />
      </g>
      <path fill="none" d="m42 39 2 5-3 1" />
      <path fill="white" d="M36 48q6 2 12-1c-1 7-9 8-12 1Z" />
      <g stroke="none" fill="#f56458" opacity=".5">
        <ellipse cx="29" cy="45" rx="4.2" ry="2.2" />
        <ellipse cx="54" cy="45" rx="4" ry="2.2" />
      </g>
      {[1, 6, 8].includes(id) && (
        <g fill="none" strokeWidth="2">
          <circle cx="32" cy="40" r="8" />
          <circle cx="51" cy="40" r="8" />
          <path d="M40 39h3" />
        </g>
      )}
      {(long || id === 2) && (
        <g fill="#ffdc58">
          <circle cx="21" cy="49" r="3.5" />
          <circle cx="60" cy="49" r="3.5" />
        </g>
      )}
      {[0, 6].includes(id) && (
        <path stroke="#ffd571" strokeWidth="3" d="m20 22 6-6m-3 11 7-6" />
      )}
      <path d="m22 80-1-6m37 6 1-6" fill="none" />
    </svg>
  );
}

export function Product({ speaker }: { speaker: boolean }) {
  const id = useId();
  const paint = "url(#" + id + ")";
  return (
    <svg width="64" height="64" aria-hidden="true" viewBox="0 0 100 100">
      <defs>
        <linearGradient id={id} x2="0.3" y2="1">
          {(speaker
            ? ["#ffbc92", "#e86f46", "#ac4733"]
            : ["#fff3ad", "#ffcf55", "#c48015"]
          ).map((colour, i) => (
            <stop key={colour} offset={i / 2} stopColor={colour} />
          ))}
        </linearGradient>
      </defs>
      <rect
        width="100"
        height="100"
        rx="18"
        fill={speaker ? "#fce4dc" : "#fff0c9"}
      />
      <ellipse cx="52" cy="86" rx="30" ry="4" fill="#6b4118" opacity=".13" />
      {speaker ? (
        <g transform="rotate(-12 50 50)">
          <rect x="19" y="16" width="62" height="68" rx="19" fill={paint} />
          <circle fill="#953d2d" cx="50" cy="53" r="23" />
          <circle fill={paint} cx="50" cy="53" r="12" />
        </g>
      ) : (
        <g transform="rotate(-23 50 50)">
          <path
            fill="none"
            stroke={paint}
            strokeWidth="11"
            d="M18 55V46a32 32 0 0 1 64 0v10"
          />
          <path
            fill="none"
            stroke="#ffed97"
            strokeWidth="3"
            d="M16 43a34 34 0 0 1 67-4"
          />
          {[false, true].map((right) => (
            <g
              key={String(right)}
              transform={right ? "translate(100 0) scale(-1 1)" : ""}
            >
              <rect x="11" y="48" width="25" height="33" rx="12" fill={paint} />
              <rect
                x="23"
                y="43"
                width="17"
                height="41"
                rx="8"
                fill="#bc7716"
              />
              <rect x="25" y="43" width="16" height="40" rx="8" fill={paint} />
              <rect x="14" y="54" width="6" height="15" rx="3" fill="#ffe588" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
