import React from "react";
export function Portrait({ id }: { id: number }) {
  const [bg, skin, hair, shirt] = [
    ["#b9e1d8", "#f3bb93", "#292331", "#086760"],
    ["#d1e1fa", "#f7c69e", "#604033", "#486084"],
    ["#fce1c2", "#cc835a", "#542c28", "#ad5240"],
    ["#dcd6ef", "#ad6241", "#271f29", "#594d80"],
  ][id];
  const long = id % 2 === 0;
  return (
    <svg className="pulse-portrait" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="24" fill={bg} />
      {long && (
        <path
          fill={hair}
          d={
            id === 0
              ? "M7 37C14 24 3 5 23 5Q38 4 38 22Q38 32 42 37Q27 45 7 37"
              : "M8 38Q2 32 9 26Q4 19 11 15Q9 7 18 7Q24 0 31 7Q39 6 38 16Q45 19 39 27Q46 33 38 39Z"
          }
        />
      )}
      <path fill={shirt} d="M4 48Q6 35 21 34H27Q42 35 44 48Z" />
      <path fill="#fff" d="M15 35L24 46L33 35L28 33H20Z" />
      <path fill={skin} d="M20 29V35L24 39L28 35V29Z" />
      <ellipse cx="24" cy="30" rx="4" ry="4" fill="#823520" opacity=".3" />
      <path
        fill={skin}
        d="M14 21C9 17 11 28 15 26Q24 41 33 26C37 28 39 17 34 21V16Q33 8 24 9Q14 9 14 17Z"
      />
      <path
        fill={hair}
        d={
          [
            "M13 23L11 16L18 8L30 7L36 16L34 24Q33 16 26 12Q23 18 14 19Z",
            "M14 23Q8 12 14 11Q12 6 21 7Q28 3 34 6Q33 8 32 9Q39 10 34 23L31 14Q19 18 16 14Z",
            "M14 22L11 15L17 9L31 9L36 16L34 23Q32 16 29 15Q21 21 18 15Z",
            "M14 23Q9 18 12 14Q9 9 16 9Q17 3 23 6Q28 2 31 7Q37 6 36 13Q40 16 34 23L32 15Q25 17 16 15Z",
          ][id]
        }
      />
      {!long && (
        <path
          fill={hair}
          opacity={id === 1 ? ".38" : ".86"}
          d="M14 22Q16 30 22 27H26Q32 30 34 22Q33 34 24 34Q15 34 14 22"
        />
      )}
      <g stroke="#312228" strokeWidth="1.5" strokeLinecap="round">
        <path d="M19 22v1m10-1v1" />
        <path strokeWidth="1" d="M17 20q2-1 4-.5M27 19.5q2-.5 4 .5" />
        {(id === 0 || id === 3) && (
          <path
            strokeWidth="1"
            d="M15 21h8q0 5-4 5t-4-5m8 1h2m0-1h8q0 5-4 5t-4-5"
            fill="none"
          />
        )}
      </g>
      <path d="M21 28Q24 32 27 28Z" fill="white" />
    </svg>
  );
}
