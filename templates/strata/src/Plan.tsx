import React from "react";
export const floors = [
  {
    name: "Ground floor",
    rooms: ["Kitchen", "Dining", "Living", "Entry", "Veranda"],
  },
  {
    name: "Upper floor",
    rooms: ["Bedroom", "Bath", "Studio", "Landing", "Balcony"],
  },
  { name: "Roof terrace", rooms: ["Garden", "Skylight", "Sun deck"] },
];
export default function Plan({ floor }: { floor: (typeof floors)[number] }) {
  const roof = floor === floors[2],
    upper = floor === floors[1];
  const points = roof
    ? [
        [78, 130],
        [230, 74],
        [298, 194],
      ]
    : [
        [99, 88],
        [203, 86],
        [306, 128],
        [91, 168],
        [325, 249],
      ];
  return (
    <div className="strata-plan">
      <svg
        viewBox="-18 -18 436 306"
        role="img"
        aria-label={floor.name + " plan"}
        fill="none"
        stroke="currentColor"
      >
        <rect width="400" height="270" strokeWidth="2" />
        {roof ? (
          <>
            <rect x="24" y="32" width="107" height="193" fill="#c3c7a8" />
            {Array.from({ length: 11 }, (_, i) => (
              <circle
                key={i}
                cx={51 + (i % 3) * 25}
                cy={55 + i * 14}
                r="20"
                opacity=".45"
              />
            ))}
            <rect x="157" y="34" width="153" height="80" fill="#d0dad6" />
            <path d="M157 74h153M182 34v80M208 34v80M234 34v80M260 34v80M286 34v80M206 145h167v94H206Z" />
            <path d="M241 166h28v55h-28ZM293 166h28v55h-28Z" />
          </>
        ) : (
          <>
            <path
              strokeWidth="4"
              d={`M25 ${upper ? 214 : 205}V25H373V${upper ? 214 : 205}H308m-30 0H110m-29 0H25M150 25V150M258 25V173`}
            />
            <path
              d={
                upper
                  ? "M81 214v-29a29 29 0 0 1 29 29M308 214v-30a30 30 0 0 0 -30 30"
                  : "M81 205v-29a29 29 0 0 1 29 29M308 205v-30a30 30 0 0 0 -30 30"
              }
            />
            <path
              d="M21 21h8v8h-8ZM369 21h8v8h-8ZM8 245h8v8H8ZM384 245h8v8h-8Z"
              fill="currentColor"
            />
            {upper ? (
              <path d="M30 30H104V115H30ZM35 35H60V70H35ZM35 74H60V108H35ZM163 30H240V62H163ZM258 174H207m-30 0H150V150M177 174V144a30 30 0 0 1 30 30M300 60H369V95H300Z" />
            ) : (
              <path d="M32 34H138V55H55V135H32ZM75 70H123V142H75ZM185 52H224V117H185ZM292 51H350V135H328V71H292Z" />
            )}
            {Array.from({ length: 18 }, (_, i) => (
              <path key={i} d={`M${115 + i * 9} 219v41`} />
            ))}
            <path
              d="M115 219h153v41H115ZM126 239h128l-9 -6m9 6 -9 6"
              stroke="var(--strata-red)"
              strokeWidth="2"
            />
          </>
        )}
        {points.map(([x, y], i) => (
          <g
            transform={`translate(${x} ${y})`}
            key={i}
            fill="#bc380d"
            stroke="none"
          >
            <circle r="12" />
            <text textAnchor="middle" y={4} fill="white" fontSize="12">
              {i + 1}
            </text>
          </g>
        ))}
      </svg>
      <ol>
        {floor.rooms.map((room, i) => (
          <li key={room}>
            <span>0{i + 1}</span> {room}
          </li>
        ))}
      </ol>
    </div>
  );
}
