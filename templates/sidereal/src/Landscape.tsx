import React from "react";

// A fixed seed keeps the ink marks in register between studies.
function pen(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}
function tree(seed: number) {
  const random = pen(seed);
  const twigs = Array(7).fill("");
  const foliage = ["", "", ""];
  function branch(
    x: number,
    y: number,
    length: number,
    angle: number,
    depth: number,
  ) {
    const endX = Math.round(x + Math.sin(angle) * length);
    const endY = Math.round(y - Math.cos(angle) * length);
    twigs[depth] += `M${x} ${y}L${endX} ${endY}`;
    if (depth) {
      for (const sign of [-1, 1])
        branch(
          endX,
          endY,
          length * (0.64 + random() * 0.27),
          angle + sign * (0.14 + random() * 0.62),
          depth - 1,
        );
    } else {
      for (let i = 0; i < 95; i++) {
        const a = random() * Math.PI * 2,
          d = Math.sqrt(random()) * 19;
        const px = Math.round(endX + Math.sin(a) * d),
          py = Math.round(endY + Math.cos(a) * d * 0.68);
        foliage[i % 3] += `M${px} ${py}l${Math.round(random() * 4 - 2)} -2`;
      }
    }
  }
  for (let i = -2; i <= 2; i++) branch(0, -43, 37 + random() * 20, i * 0.32, 5);
  return (
    <g fill="none" stroke="#414237">
      <path
        d="M-5 0Q-2 -12 -2 -42L-10 -70 -1 -48 3 -78 2 -44Q1 -13 5 0"
        fill="#706d5e"
      />
      {twigs.map((d, i) => (
        <path key={i} d={d} strokeWidth={0.4 + i * i * 0.074} />
      ))}
      {foliage.map((d, i) => (
        <path
          key={i}
          d={d}
          strokeWidth={0.65 + i * 0.37}
          opacity={0.34 - i * 0.07}
        />
      ))}
    </g>
  );
}
const trees = [tree(71), tree(4321)];
const grass = () => {
  const random = pen(246);
  let strokes = "";
  for (let i = 0; i < 930; i++) {
    const x = Math.floor(random() * 1440);
    if (x > 266 && x < 1160) continue;
    const y =
      x < 266 ? 333 + Math.max(0, 170 - x) * 0.31 : 242 - (x - 1160) * 0.22;
    strokes += `M${x} ${Math.round(y)}l${Math.round(random() * 10 - 5)} -${Math.round(random() * random() * 18)}`;
  }
  return strokes;
};
const blades = grass();
export function Landscape() {
  return (
    <g>
      <g fill="none" stroke="#898b76" strokeWidth=".85">
        {Array.from({ length: 8 }, (_, i) => (
          <path
            key={i}
            transform={`translate(0 ${i * 4})`}
            opacity={0.43 - i * 0.045}
            d="M0 254q70 -24 98 -16C224 210 262 245 380 255L1110 196Q1210 166 1240 169T1360 143L1440 109"
          />
        ))}
      </g>
      <g fill="none" stroke="#48483f" strokeWidth="1.4">
        <path d="M270 99q8 1 11 6q2 -6 10 -8m14 -22q6 0 10 5q3 -5 9 -6m-4 44q6 1 9 5q2 -5 8 -6" />
      </g>
      <g opacity=".36" transform="translate(30 376) scale(.55)">
        {trees[1]}
      </g>
      <g transform="translate(146 333) scale(1.04)">{trees[0]}</g>
      <g opacity=".45" transform="translate(1405 189) scale(.48)">
        {trees[0]}
      </g>
      <g transform="translate(1294 215) scale(.81)">{trees[1]}</g>
      <path stroke="#747261" strokeWidth=".8" d={blades} />
    </g>
  );
}
export function Ground() {
  const slope = "M-10 389L170 333H470L710 242H1160L1450 178";
  return (
    <g>
      <defs>
        <pattern id="earth" width="8" height="8" patternUnits="userSpaceOnUse">
          <path
            d="M0 8L8 0M-1 1L1 -1M7 9L9 7"
            stroke="#676455"
            strokeWidth=".7"
          />
          <circle cx="2" cy="3" r=".65" fill="#676455" />
        </pattern>
        <linearGradient id="depth" x2="0" y2="1">
          <stop stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <mask id="fade">
          <path d={slope + "V430H-10Z"} fill="url(#depth)" />
        </mask>
      </defs>
      <path d={slope + "V430H-10Z"} fill="white" />
      <path d={slope + "V430H-10Z"} fill="url(#earth)" mask="url(#fade)" />
      <path d={slope} stroke="#302f27" fill="none" strokeWidth="2" />
    </g>
  );
}
