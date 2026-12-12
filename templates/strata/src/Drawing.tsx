import React, { memo } from "react";

type Point = [number, number, number];
const ink = "#353731";
const paper = "#f8f6ed";
const orange = "#ed501d";
const series = (n: number) => Array.from({ length: n }, (_, i) => i);
function project([x, y, z]: Point) {
  return [440 + x - y, 317 + (x + y) * 0.46 - z];
}
function path(...points: Point[]) {
  return "M" + points.map((p) => project(p).join(",")).join("L");
}
function line(a: Point, b: Point, color = ink, width = 0.85) {
  return <path d={path(a, b)} stroke={color} strokeWidth={width} fill="none" />;
}
function plane(
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  fill: string,
) {
  return (
    <path
      d={path([x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]) + "Z"}
      fill={fill}
    />
  );
}
function box(
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  top = paper,
  front = "#e0ded3",
  side = "#aba99e",
) {
  const a: Point = [x, y + d, z],
    b: Point = [x + w, y + d, z],
    c: Point = [x + w, y, z];
  const u: Point = [x, y + d, z + h],
    v: Point = [x + w, y + d, z + h],
    t: Point = [x + w, y, z + h];
  return (
    <g>
      <path fill={front} d={path(a, b, v, u) + "Z"} />
      <path fill={side} d={path(b, c, t, v) + "Z"} />
      {plane(x, y, z + h, w, d, top)}
    </g>
  );
}

// A small set of seeded branch and leaf studies shared by the site and planters.
function Crown({ variant }: { variant: number }) {
  let seed = 1783 + variant;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const leaves = [
    "#454834",
    "#65684c",
    "#858761",
    "#a3a478",
    "#c0bf95",
    "#d4d1a9",
  ];
  const marks = leaves.map(() => "");
  let limbs = "";
  for (const i of series(variant === 2 ? 27 : 68)) {
    const a = i * 2.4,
      r = Math.sqrt(random()) * 71;
    const x = Math.cos(a) * r,
      y = -154 + Math.sin(a) * r * 1.13;
    limbs +=
      "M0 -34 Q" +
      Math.round(x * 0.18) +
      " " +
      Math.round(y * 0.6) +
      " " +
      Math.round(x) +
      " " +
      Math.round(y);
    for (let j = 0; j < (variant === 2 ? 45 : 155); j++) {
      const dx = (random() + random() + random() - 1.5) * 21;
      const dy = (random() + random() + random() - 1.5) * 21;
      const shade = Math.max(
        0,
        Math.min(
          5,
          Math.floor(
            2.5 - (dx + dy) / 14 - (x + y + 154) / 65 + random() * 2 - 1,
          ),
        ),
      );
      marks[shade] +=
        "M" +
        Math.round(x + dx) +
        " " +
        Math.round(y + dy) +
        (j % 3 ? "l-2 2" : "l3 1");
    }
  }
  return (
    <g id={"strata-tree" + variant} strokeLinecap="round">
      <path d="M-3 0L-1 -90 0 -130 3 0Z" fill="#76634c" />
      <path d={limbs} fill="none" stroke="#574a38" strokeWidth=".67" />
      {marks.map((d, i) => (
        <path
          key={i}
          stroke={leaves[i]}
          strokeWidth={variant === 2 ? 7 : 2.7 - i * 0.24}
          d={d}
        />
      ))}
    </g>
  );
}
function tree(x: number, y: number, size: number, variant = 0) {
  const [u, v] = project([x, y, 0]);
  return (
    <g pointerEvents="none" transform={`translate(${u} ${v}) scale(${size})`}>
      <use
        href={"#strata-tree" + variant}
        transform="matrix(1 .04 -.85 -.22 0 0)"
        opacity=".17"
      />
      <use href={"#strata-tree" + variant} />
    </g>
  );
}
function Site() {
  return (
    <>
      <defs>
        <Crown variant={0} />
        <Crown variant={1} />
        <Crown variant={2} />
        <linearGradient id="strata-glass" x2="0" y2="1">
          <stop stopColor="#293638" />
          <stop offset=".54" stopColor="#687a77" />
          <stop offset="1" stopColor="#b0b8aa" />
        </linearGradient>
        <pattern
          id="strata-hatch"
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 4L4 0" stroke="#756952" strokeWidth=".5" />
        </pattern>
      </defs>
      <g
        pointerEvents="none"
        stroke="#827c69"
        strokeWidth=".55"
        opacity=".68"
        fill="none"
      >
        {[-45, 0, 400, 452].map((x) => (
          <path key={x} d={path([x, -130, 0], [x, 428, 0])} />
        ))}
        {[-50, 0, 270, 340].map((y) => (
          <path key={y} d={path([-124, y, 0], [545, y, 0])} />
        ))}
      </g>
      <g pointerEvents="none" stroke="#979381" strokeWidth=".52">
        {plane(-40, -45, -6, 491, 380, "#e3dfcf")}
        {series(20).map((i) => (
          <g key={i}>
            {line(
              [-40 + i * 25, -45, -6],
              [-40 + i * 25, 335, -6],
              "#b4af9f",
              0.5,
            )}
          </g>
        ))}
        {series(15).map((i) => (
          <g key={i}>
            {line(
              [-40, -45 + i * 25, -6],
              [451, -45 + i * 25, -6],
              "#b4af9f",
              0.5,
            )}
          </g>
        ))}
        <path
          d={path(
            [0, 0, 0],
            [139, -48, 0],
            [539, -48, 0],
            [539, 222, 0],
            [400, 270, 0],
          )}
          fill="#696859"
          opacity=".26"
        />
        {plane(-35, 156, 0, 80, 174, "url(#strata-hatch)")}
        {plane(335, 285, 0, 110, 44, "url(#strata-hatch)")}
      </g>
      {tree(-15, 215, 1.35)}
      {tree(-27, 296, 0.78, 1)}
      {tree(295, -75, 1.17, 1)}
      {tree(395, -48, 0.79)}
    </>
  );
}
function Glass({
  x,
  y,
  count,
  side = false,
}: {
  x: number;
  y: number;
  count: number;
  side?: boolean;
}) {
  return (
    <g
      transform={`translate(${project([x, y, 0])}) matrix(${side ? "-1" : "1"} .46 0 1 0 0)`}
    >
      {series(count).map((i) => (
        <g key={i} transform={`translate(${i * 29} 0)`}>
          <rect width="29" height="98" y="-98" fill="url(#strata-glass)" />
          <path
            d="M2 -5V-82H26V-5Z"
            fill={i % 5 === 1 ? "#ffebc4" : "#d8e9df"}
            opacity={i % 4 === 0 ? 0.27 : 0.1}
            stroke="#161f1d"
          />
          <path
            d="M1 -19H28M11 -21V-80M1 -76H28"
            fill="none"
            stroke="#202d2a"
            opacity=".59"
          />
          {i % 3 === 0 && (
            <path d="M1 -3V-34H22V-19H28V-3" fill="#293330" opacity=".67" />
          )}
          <path
            d="M2 -66L26 -94V-68L2 -40ZM2 -34L26 -62V-59L2 -31Z"
            stroke="none"
            fill="#f9fff7"
            opacity=".19"
          />
          <path
            d="M0 -98V0M0 -86H29M0 -3H29"
            stroke="#212725"
            strokeWidth="2"
          />
          <path d="M1.4 -98V0" stroke="#e8ede1" strokeWidth=".7" />
        </g>
      ))}
    </g>
  );
}
function rail(x: number, y: number, z: number, n: number, side = false) {
  const p = (i: number, h: number): Point => [
    x + (side ? 0 : i * 12),
    y + (side ? i * 12 : 0),
    z + h,
  ];
  return (
    <g>
      {line(p(0, 30), p(n, 30), ink, 1.7)}
      {line(p(0, 5), p(n, 5))}
      {series(n + 1).map((i) => (
        <g key={i}>{line(p(i, 0), p(i, 30), ink, i % 4 ? 1 : 1.7)}</g>
      ))}
    </g>
  );
}
function Stairs() {
  return (
    <g>
      {series(17).map((i) => {
        const x = 115 + i * 9,
          z = i * 6.5;
        return (
          <g key={i}>
            {box(x, 219, z, 9, 41, 3, "#ff9161", orange, "#ab401e")}
            {line([x, 260, z], [x, 260, z + 32], "#9f3918", 1.25)}
          </g>
        );
      })}
      <path
        d={
          path([115, 260, 0], [268, 260, 110], [268, 260, 99], [115, 260, -8]) +
          "Z"
        }
        fill={orange}
      />
      {line([115, 260, 32], [268, 260, 142], orange, 2.6)}
      {line([115, 219, 32], [268, 219, 142], orange, 2.6)}
    </g>
  );
}
function Floor({ upper = false }) {
  const y = upper ? 230 : 205;
  return (
    <>
      {box(0, 0, -12, 400, 270, 12)}
      {plane(5, 6, 0, 390, 258, "#d0cbbd")}
      {plane(22, 22, 1, 355, y - 22, "#a19c89")}
      {series(12).map((i) => (
        <g key={i}>
          {line([i * 31 + 24, y, 1], [i * 31 + 24, 268, 1], "#8f8876", 0.6)}
        </g>
      ))}
      {box(25, 22, 0, 348, 5, 99)}
      {box(25, 25, 0, 5, y - 25, 99)}
      {box(150, 30, 0, 5, 123, 98)}
      {box(258, 30, 0, 5, 145, 98)}
      {box(50, 80, 0, 70, 58, 13)}
      {box(191, 99, 0, 34, 67, 24)}
      {box(276, 64, 0, 78, 81, 18)}
      <Glass x={373} y={y - 174} count={6} side />
      <Glass x={25} y={y} count={12} />
      {box(24, y, 0, upper ? 54 : 74, 5, 99, paper, "#b9a48a")}
      {series(upper ? 11 : 15).map((i) => (
        <g key={i}>
          {box(24 + i * 5, y + 5, 0, 2, 5, 99, "#ddb783", "#b88350", "#684b31")}
        </g>
      ))}
      {series(15).map((i) => (
        <g key={i}>
          {box(374, 41 + i * 5, 0, 6, 2, 99, "#ddbf93", "#bf915c", "#785536")}
        </g>
      ))}
      {upper ? (
        <>
          {box(260, 230, 0, 67, 5, 99, paper, "#cdc7b7")}
          {series(13).map((i) => (
            <g key={i}>
              {box(260 + i * 5, 235, 0, 2, 5, 99, paper, "#bc8857", "#715039")}
            </g>
          ))}
          {rail(8, 264, 0, 32)}
          {rail(392, 12, 0, 21, true)}
        </>
      ) : (
        <>
          <Stairs />
          {series(6).map((i) => (
            <g key={i}>
              {box(34, 270 + i * 9, -14 - i * 2, 77, 9, 14, paper, "#c9c5b6")}
            </g>
          ))}
        </>
      )}
      {[12, 107, 287, 388].map((x) => (
        <g key={x}>{box(x, 250, 0, 5, 5, 100, paper, "#eeeadd", "#635f53")}</g>
      ))}
      {box(388, 12, 0, 5, 5, 100)}
      <g stroke="none" fill="#211f19" opacity=".22">
        <path
          d={path(
            [25, y + 14, 99],
            [373, y + 14, 99],
            [373, y + 14, 74],
            [25, y + 14, 74],
          )}
        />
      </g>
    </>
  );
}
function Roof() {
  return (
    <>
      {box(0, 0, -12, 400, 270, 12)}
      {plane(7, 7, 0, 386, 256, "#e4e0d5")}
      {series(19).map((i) => (
        <g key={i}>
          {line([10 + i * 20, 8, 0], [10 + i * 20, 263, 0], "#ada998", 0.59)}
        </g>
      ))}
      {series(10).map((i) => (
        <g key={i}>
          {line([7, 10 + i * 25, 0], [393, 10 + i * 25, 0], "#ada998", 0.59)}
        </g>
      ))}
      {box(0, 0, 0, 400, 5, 8)}
      {box(0, 5, 0, 5, 260, 8)}
      {plane(45, 15, 1, 140, 211, "#a6a597")}
      {box(24, 32, 0, 107, 193, 9)}
      {plane(28, 36, 10, 99, 185, "#98986d")}
      {series(14).map((i) => (
        <g key={i} transform={`translate(0 -10)`}>
          {tree(51 + (i % 3) * 25, 55 + i * 11, 0.14 + (i % 3) * 0.045, 2)}
        </g>
      ))}
      {plane(188, 13, 0, 169, 88, "#aaa89d")}
      {box(157, 34, 0, 153, 80, 24)}
      {plane(164, 41, 24, 139, 66, "#657876")}
      {series(7).map((i) => (
        <g key={i}>{box(164 + i * 23, 41, 24, 2, 66, 2)}</g>
      ))}
      {box(164, 73, 24, 139, 2, 2)}
      {plane(206, 145, 1, 167, 94, "#c9b197")}
      {series(22).map((i) => (
        <g key={i}>
          {line(
            [206 + i * 7.8, 145, 1],
            [206 + i * 7.8, 239, 1],
            "#8b775d",
            0.6,
          )}
        </g>
      ))}
      {[241, 293].map((x) => (
        <g key={x}>
          {box(x, 166, 3, 28, 55, 5, paper)}
          {box(x, 166, 8, 28, 20, 7, orange, "#c54820")}
        </g>
      ))}
      {rail(7, 8, 8, 32)}
      {rail(391, 8, 8, 21, true)}
      {box(0, 265, 0, 400, 5, 8)}
      {box(395, 5, 0, 5, 260, 8)}
    </>
  );
}
const Layers = memo(function Layers({ level }: { level: number }) {
  if (level === 2) return <Roof />;
  if (level === 1) return <Floor upper />;
  return (
    <>
      <Site />
      <Floor />
      {tree(390, 316, 0.65, 1)}
      {tree(435, 294, 0.49)}
      {tree(11, 326, 0.28)}
    </>
  );
});
export default function Drawing({
  amount,
  onPick,
}: {
  amount: number;
  onPick: (i: number) => void;
}) {
  const t = amount / 100;
  return (
    <div
      className="strata-drawing"
      role="img"
      aria-label={`Canopy House axonometric, ${amount}% separated`}
    >
      <div style={{ transform: `scale(${1 - 0.21 * t})` }}>
        <svg viewBox="0 0 1000 760">
          <g stroke="#888479" strokeDasharray="4 5" fill="none">
            {[
              [0, 0],
              [400, 0],
              [0, 270],
              [400, 270],
            ].map(([x, y]) => (
              <path
                key={x + "-" + y}
                d={path([x, y, -35 - t * 118], [x, y, 265 + t * 118])}
              />
            ))}
          </g>
        </svg>
        {[0, 1, 2].map((i) => (
          <svg
            key={i}
            viewBox="0 0 1000 760"
            stroke={ink}
            strokeWidth=".88"
            strokeLinejoin="round"
            style={{ transform: `translateY(${((1 - i) * t * 122) / 7.6}%)` }}
          >
            <g
              className="strata-piece"
              transform={`translate(0 ${-i * 112})`}
              onClick={() => onPick(i)}
            >
              <Layers level={i} />
            </g>
          </svg>
        ))}
      </div>
    </div>
  );
}
