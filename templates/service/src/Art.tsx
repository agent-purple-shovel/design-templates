import React from "react";
const red = "#eb4424",
  green = "#447344",
  ink = "#482b1a",
  gold = "#ffc949",
  cream = "#fffcdf";
export function Tomato() {
  return (
    <svg
      width="47"
      height="47"
      viewBox="0 0 60 60"
      aria-hidden="true"
      stroke="#371e14"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        fill={red}
        d="M29 14C13 7 2 22 4 36C8 60 45 64 55 39C62 20 47 6 29 14Z"
      />
      <path
        fill={green}
        d="M30 12Q19 5 11 11L24 15Q16 19 17 24L30 17Q36 24 42 21L36 15L49 12Q42 7 34 11L37 3L32 2Z"
      />
      <path d="M22 28v5m14-5v5" strokeWidth="4" />
      <path d="M16 36Q28 53 43 36m-29 2 4-4m23 0 4 4" fill="none" />
      <path d="M11 29l2-4" stroke="white" strokeWidth="3" />
    </svg>
  );
}
function Leaf({
  x,
  y,
  a,
  s = 1,
}: {
  x: number;
  y: number;
  a: number;
  s?: number;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}
      stroke="#25452c"
      strokeWidth="1.3"
    >
      <path fill={green} d="M0 0Q-15-11 0-25Q14-11 0 0" />
      <path d="M0 2L-1-17" stroke="#b1c263" />
    </g>
  );
}
export function Plant() {
  return (
    <svg viewBox="-36 -36 72 72" aria-hidden="true" className="service-plant">
      <circle r="19" fill="#bc7043" stroke={ink} strokeWidth="2" />
      <circle r="14" fill={ink} />
      {[0, 135, 85, 210, 264, 313, 42, 168, 240].map((a, i) => (
        <Leaf key={a} a={a} x={0} y={0} s={i < 6 ? 1.4 : 0.86} />
      ))}
    </svg>
  );
}
function Crumbs({ colour = ink }: { colour?: string }) {
  return (
    <>
      {Array.from({ length: 42 }, (_, i) => (
        <ellipse
          key={i}
          cx={80 + Math.sin(i * 61) * ((i * 29) % 54)}
          cy={54 + Math.cos(i * 61) * ((i * 13) % 32)}
          rx={i % 3 ? 1.2 : 2.5}
          ry={1}
          fill={colour}
          transform={`rotate(${i * 43} 80 54) scale(1 .8) translate(0 11)`}
          stroke="none"
        />
      ))}
    </>
  );
}
function Pizza({ pepperoni }: { pepperoni: boolean }) {
  return (
    <g transform="rotate(-9 80 56)">
      <path fill="#c56a24" d="M14 53C22 3 146 1 146 57S11 121 14 53Z" />
      <path
        fill="#ffbd53"
        d="M14 51C17 0 143 -3 146 51C148 104 12 107 14 51Z"
      />
      <path fill={red} d="M24 51C27 14 126 3 136 49C140 87 32 100 24 51Z" />
      {[
        [39, 46],
        [60, 31],
        [87, 32],
        [116, 45],
        [105, 65],
        [73, 72],
        [53, 64],
        [78, 51],
      ].map(([x, y], i) => (
        <path
          key={x}
          transform={`translate(${x} ${y}) rotate(${i * 27})`}
          d="M-12 0Q-13-10-4-9C15-14 18 5 5 9Q-10 13-12 0"
          fill={pepperoni ? "#a92714" : cream}
          stroke={pepperoni ? ink : "#f88b2f"}
        />
      ))}
      <Crumbs />
      <Leaf x={55} y={50} a={-34} s={0.75} />
      <Leaf x={55} y={50} a={63} s={0.6} />
      <Leaf x={91} y={60} a={125} s={0.85} />
      <Leaf x={99} y={38} a={16} s={0.63} />
      <path
        d="M28 36l5-5m53-18 8 1m38 24 3 4M42 81l9 3m49 1 4-1"
        stroke="#8a411d"
        strokeWidth="3"
      />
    </g>
  );
}
function Glass({ lemon }: { lemon: boolean }) {
  return (
    <g transform="rotate(6 80 50)">
      {lemon && (
        <path d="M74 51L89 6H114" stroke={ink} fill="none" strokeWidth="6" />
      )}
      {lemon && (
        <path
          d="M74 51L89 6H114"
          stroke={red}
          fill="none"
          strokeWidth="3"
          strokeDasharray="6 4"
        />
      )}
      <path
        d="M48 25Q48 14 80 14T112 25L105 87Q80 100 55 87Z"
        fill="#fffde9"
        fillOpacity=".8"
      />
      <path
        d="M51 32L57 81Q80 93 103 81L109 32Z"
        fill={lemon ? gold : "#e74415"}
      />
      <ellipse
        cx="80"
        cy="32"
        rx="29"
        ry="8"
        fill={lemon ? "#ffef77" : "#ff9524"}
      />
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={55 + 16 * i}
          y={26 + 12 * (i % 2)}
          width={18}
          height={17}
          rx={4}
          fill="#fff"
          opacity=".58"
          transform={`rotate(${20 - i * 23} 80 33)`}
        />
      ))}
      <g transform="translate(54 27) rotate(-18)">
        <circle r="20" fill={lemon ? "#ffe12d" : "#ff711c"} />
        <circle r="16" stroke={cream} fill="none" />
        <path d="M0-16V16M-16 0H16M-11-11L11 11M11-11L-11 11" stroke={cream} />
      </g>
      {lemon && (
        <>
          <Leaf x={103} y={32} a={53} />
          <Leaf x={103} y={32} a={-16} s={0.75} />
        </>
      )}
      <path d="M61 54l2 17m32 7 2-12" stroke="white" strokeWidth="3" />
      <path d="M74 60h1m8 9h1m-2-15h1" stroke={cream} strokeWidth="3" />
    </g>
  );
}
function Plate({ dish }: { dish: number }) {
  return (
    <g>
      <ellipse cx="80" cy="60" rx="70" ry="37" fill="#e7cb96" />
      <ellipse cx="80" cy="56" rx="71" ry="37" fill="#fffefa" />
      <ellipse
        cx="80"
        cy="56"
        rx="65"
        ry="32"
        stroke="#365b8b"
        fill="none"
        strokeDasharray="12 4"
      />
      {dish === 0 && (
        <>
          {[
            [36, 54],
            [47, 34],
            [91, 28],
            [121, 41],
            [120, 64],
            [91, 75],
            [51, 71],
          ].map(([x, y], i) => (
            <g key={x + y} transform={`translate(${x} ${y}) rotate(${i * 49})`}>
              <path fill={red} d="M-18-6Q-17 16-1 13Q16 11 17-6Z" />
              <path
                stroke={gold}
                strokeWidth="3"
                d="M-8 1l3 3m6-2 1 3m6-6 1 1"
              />
            </g>
          ))}
          <path
            fill={cream}
            d="M69 30Q54 17 72 21Q74 10 85 21Q103 15 90 31C133 60 87 84 58 66Q30 51 69 30Z"
          />
          <path
            fill="none"
            stroke="#d7b26d"
            d="M59 52Q57 44 73 32M85 33Q98 48 94 56M77 39V30"
          />
          <Crumbs colour="#976826" />
          <Leaf x={101} y={39} a={37} />
          <Leaf x={53} y={68} a={-72} s={0.75} />
        </>
      )}
      {dish === 2 && (
        <>
          <ellipse cx="80" cy="56" rx="54" ry="25" fill={red} />
          {[
            [51, 42, -30],
            [80, 31, 15],
            [109, 43, 40],
            [46, 59, 15],
            [73, 53, -40],
            [96, 50, 60],
            [116, 62, -35],
            [69, 71, 20],
            [94, 70, -22],
            [61, 36, 40],
            [85, 40, -30],
          ].map(([x, y, a]) => (
            <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}>
              <rect
                x="-17"
                y="-9"
                width="34"
                height="18"
                rx="5"
                fill="#ff7c2e"
              />
              <path d="M-10-5H13M-10 0H13M-10 5H13" stroke={gold} />
              <ellipse cx="-14" rx="4" ry="8" fill="#ab3512" />
            </g>
          ))}
          <Crumbs colour={cream} />
          <Leaf x={80} y={29} a={-66} />
          <Leaf x={80} y={29} a={42} s={0.75} />
        </>
      )}
      {dish === 4 &&
        [0, 1].map((i) => (
          <g
            transform={`translate(${i * 10 - 5} ${i * -17 + 11}) rotate(${i * 21 - 7} 80 54)`}
            key={i}
          >
            <path d="M31 45L94 26L130 44V60L63 80L31 62Z" fill="#ed962d" />
            <path d="M31 45L94 26L130 44L63 63Z" fill={gold} />
            <Crumbs colour="#995123" />
            <path stroke={green} d="M62 46l11-5m14 6 9-4M84 34l6 5" />
          </g>
        ))}
      {(dish === 5 || dish === 8) && (
        <>
          {Array.from({ length: 22 }, (_, i) => {
            const x = 80 + Math.sin(i * 43) * (50 - i),
              y = 50 + Math.cos(i * 43) * (24 - i / 2);
            return dish === 5 ? (
              <Leaf key={i} x={x} y={y + 10} a={i * 45 - 20} s={1.2} />
            ) : (
              <g key={i}>
                <ellipse
                  cx={x}
                  cy={y}
                  rx={12}
                  ry={10}
                  fill={i % 3 ? "#99a33c" : "#4a3343"}
                />
                <path d={`M${x} ${y - 5}l-4 2`} stroke={cream} />
              </g>
            );
          })}
          <Crumbs colour={cream} />
          {dish === 5 &&
            [0, 1, 2, 3, 4, 5].map((i) => (
              <rect
                key={i}
                x={35 + i * 15}
                y={30 + ((i * 19) % 32)}
                width="12"
                height="12"
                fill={gold}
                transform={`rotate(${i * 9} 80 50)`}
              />
            ))}
        </>
      )}
      {dish === 6 && (
        <>
          <path d="M35 33L95 13L125 29V64L64 81L35 64Z" fill={cream} />
          <path d="M35 46L64 62L125 45V54L64 72L35 55Z" fill="#a55e34" />
          <path d="M35 33L95 13L125 29L64 48Z" fill="#874322" />
          <path d="M64 48V81" fill="none" />
          <Crumbs />
        </>
      )}
      {dish === 10 &&
        Array.from({ length: 17 }, (_, i) => (
          <rect
            key={i}
            x={40 + i * 4.6}
            y={12 + ((i * 19) % 23)}
            width={10}
            height={52}
            rx={3}
            fill={i % 2 ? gold : "#f7a32c"}
            transform={`rotate(${((i * 31) % 80) - 40} 80 58)`}
          />
        ))}
      {dish === 11 && (
        <>
          <path fill={cream} d="M110 36C155 16 138 70 110 61Z" />
          <path fill={cream} d="M42 35H118Q119 77 80 77Q42 77 42 35Z" />
          <ellipse cx="80" cy="35" rx="38" ry="14" fill="#6d3826" />
          <circle cx="80" cy="27" r="21" fill="#ffe6ac" />
          <path d="M65 20q15-18 30 1m-20 9 10 5" stroke="#b57648" fill="none" />
        </>
      )}
    </g>
  );
}
export function Food({ dish }: { dish: number }) {
  const glass = dish === 3 || dish === 7;
  return (
    <svg
      viewBox="0 0 160 106"
      aria-hidden="true"
      stroke={ink}
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <ellipse
        cx="84"
        cy="86"
        rx={glass ? 39 : 56}
        ry="11"
        stroke="none"
        fill="#743016"
        opacity=".15"
      />
      {glass ? (
        <Glass lemon={dish === 3} />
      ) : dish === 1 || dish === 9 ? (
        <Pizza pepperoni={dish === 9} />
      ) : (
        <Plate dish={dish} />
      )}
    </svg>
  );
}
