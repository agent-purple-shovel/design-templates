import { green, red, paper, range } from "./ink";
const leaf = "#5e914f",
  lime = "#b9c85a",
  gold = "#ffb32e";
function Crown({
  x,
  y,
  r,
  fill,
}: {
  x: number;
  y: number;
  r: number;
  fill: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 55})`} fill={fill}>
      <path d="M-46 18Q-64 9-53-10Q-58-29-38-33Q-36-50-16-47Q1-67 16-49Q34-56 39-35Q63-29 51-7Q64 7 49 21Q49 38 30 38Q20 57 5 45Q-14 59-28 40Q-48 42-46 18" />
      {range(38).map((i) => (
        <path
          key={i}
          transform={`rotate(${i * 137}) translate(0 ${7 + i}) rotate(${i * 27})`}
          d="M0 0Q-6-4-1-10Q3-6 0 0"
          fill={i % 4 ? lime : paper}
          opacity={i % 3 ? 0.65 : 0.35}
        />
      ))}
    </g>
  );
}
export function Tree({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {[
        [0, -200, 78],
        [-60, -154, 59],
        [63, -157, 67],
        [-42, -215, 53],
        [39, -220, 52],
        [0, -256, 48],
      ].map(([x, y, r], i) => (
        <Crown
          key={i}
          x={x}
          y={y}
          r={r}
          fill={[green, green, green, leaf, leaf, leaf][i]}
        />
      ))}
      <path
        fill={green}
        d="M-16 0L-6-117L-71-194L-39-166L-45-212L-30-162L-2-133L-11-200L-33-231L-7-210L0-262L5-177L39-212L8-164L9-111L52-154L60-194L62-154L95-175L10-96L17 0Z"
      />
      <path
        stroke={lime}
        fill="none"
        d="M-7-5L0-116L-41-169M0-8L2-93L40-137M4-120L1-195"
        strokeWidth="3"
      />
    </g>
  );
}
export function Stall({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path
        d="M-60 358V292H60V358M-68 358H69"
        stroke={green}
        strokeWidth="5"
        fill="none"
      />
      {range(11).map((i) => (
        <path
          key={i}
          d={`M${(i - 5.5) * 10} 269h10l${(i - 4.5) * 3} 25v6q-7 10-13 0v-6Z`}
          fill={i % 2 ? paper : red}
        />
      ))}
      <path d="M-54 329H55V357H-54Z" fill={red} />
      {range(22).map((i) => (
        <circle
          key={i}
          cx={-49 + (i % 11) * 10}
          cy={328 - Math.floor(i / 11) * 7}
          r="5"
          fill={[gold, leaf, red, lime][Math.floor(i / 3) % 4]}
        />
      ))}
      <path d="M-55 332H55M-55 350H55" stroke={paper} strokeWidth="3" />
    </g>
  );
}
function Walker({
  x,
  y,
  scale,
  coat,
}: {
  x: number;
  y: number;
  scale: number;
  coat: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-6-34L-12-2H-6L5-33L12-2H18L8-36" fill={green} />
      <circle cy="-66" r="8" fill="#b2562e" />
      <path fill={green} d="M-8-60Q-13-78 5-75L10-69H0L-3-61" />
      <path d="M-14-24L-9-54Q-6-62 6-58L15-23Z" fill={coat} />
      <path d="M-5-51L-6-40L8-35" fill="none" stroke={green} strokeWidth="4" />
      <path fill={gold} d="M0-32H20L17-19H4Z" />
      <path d="M3-32Q10-44 16-32" stroke={green} fill="none" />
    </g>
  );
}
function Border({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {range(33).map((i) => (
        <path
          key={i}
          transform={`translate(${i * 6} ${-10 + Math.cos(i) * 8}) rotate(${Math.sin(i * 14) * 58}) scale(${0.6 + (i % 7) * 0.12})`}
          d="M0 6Q-28-21 1-52Q19-30 0 6"
          fill={[green, leaf, green, lime][i % 4]}
        />
      ))}
      {range(17).map((i) => (
        <g
          key={i}
          transform={`translate(${i * 11} ${Math.cos(i * 7) * 18 - 29})`}
        >
          <path d="M0 0L-3 43" stroke={green} strokeWidth="2" />
          <path
            d="M0 0Q-19-7-7-12Q-5-23 1-14Q12-19 9-8Q12-2 0 0"
            fill={i % 3 ? red : gold}
          />
          <circle cy="-8" r="2" fill={paper} />
        </g>
      ))}
    </g>
  );
}
export function Garden() {
  return (
    <>
      <path fill={paper} d="M670 355L960 355L1200 480H360Z" />
      <path fill={green} d="M0 351L634 353L391 480H0ZM931 356H1440V480H1182Z" />
      <path
        fill={leaf}
        d="M0 366L582 360L290 480H0ZM1030 368L1440 363V480H1290Z"
      />
      {range(32).map((i) => (
        <path
          key={i}
          d={`M${640 + Math.sin(i * 8) * 110 + i * 9} ${356 + i * 4}h${10 + i * 2}`}
          stroke="#d99856"
          strokeWidth="2"
        />
      ))}
      <path
        fill="none"
        stroke={red}
        strokeWidth="6"
        d="M709 356L518 480M837 356L1031 480"
      />
      <path
        fill="none"
        stroke={green}
        strokeWidth="3"
        d="M716 356L536 480M832 356L1012 480"
      />
      <Tree x={210} y={378} scale={1.18} />
      <Tree x={1352} y={393} scale={1.26} />
      <Tree x={1093} y={376} scale={0.77} />
      <path fill={red} d="M812 183L830 154H920L941 183Z" />
      <path fill={green} d="M823 183H929V224H823Z" />
      {range(6).map((i) => (
        <path
          key={i}
          d={`M${830 + i * 16} 186v15`}
          stroke={paper}
          strokeWidth="12"
        />
      ))}
      {range(10).map((i) => (
        <g key={i}>
          <path
            d={`M${i * 160 - 80} 189q80 67 160 0`}
            fill="none"
            stroke={green}
            strokeWidth="2"
          />
          {range(9).map((j) => (
            <path
              key={j}
              transform={`translate(${i * 160 - 64 + j * 16} ${189 + (134 * (j + 1) * (9 - j)) / 100}) rotate(${(j - 4) * -8})`}
              d="M-7 0H7L0 17Z"
              fill={[red, paper, gold][j % 3]}
            />
          ))}
        </g>
      ))}
      <Walker x={957} y={366} scale={0.65} coat={paper} />
      <Walker x={1176} y={367} scale={0.77} coat={gold} />
      <Walker x={773} y={382} scale={0.83} coat={leaf} />
      <Walker x={891} y={422} scale={1.29} coat={red} />
      <Walker x={934} y={423} scale={0.8} coat={gold} />
      <Walker x={536} y={410} scale={1.12} coat={red} />
      {[
        [0, 428, 2],
        [326, 391, 0.88],
        [968, 391, 1],
        [1134, 405, 1.3],
        [1300, 421, 1.2],
        [1049, 450, 1.4],
        [1250, 492, 1.8],
        [1110, 500, 1.3],
        [260, 477, 1.5],
        [620, 353, 0.49],
      ].map(([x, y, size]) => (
        <Border key={x} x={x} y={y} size={size} />
      ))}
    </>
  );
}
