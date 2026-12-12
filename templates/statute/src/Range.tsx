import React from "react";

// Build the engraving once, with a repeatable grain across previews.
function engrave() {
  let seed = 96;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const n = (v: number) => Math.round(v * 10) / 10;
  function ridge(
    points: number[][],
    ink: string,
    ground: string,
    density: number,
  ) {
    let outline = "",
      shade = "",
      stone = "";
    for (let i = 1; i < points.length; i++) {
      const [start, low] = points[i - 1],
        [end, high] = points[i];
      let noise = 0;
      for (let x = start; x < end; x++) {
        const y = n(low + ((high - low) * (x - start)) / (end - start) + noise);
        outline += (outline ? "L" : "M") + x + " " + y;
        noise = noise * 0.8 + (rand() - 0.5) * 3;
        if (rand() < density) {
          const length = Math.min(154 - y, rand() * 35 + 5);
          const lean = low > high ? -1.15 : -0.58;
          shade +=
            "M" +
            x +
            " " +
            y +
            "l" +
            n(lean * length * 0.45) +
            " " +
            n(length * 0.4) +
            " " +
            n(lean * length * 0.55 - 2) +
            " " +
            n(length * 0.6);
          if (high > low || rand() < 0.15)
            stone +=
              "M" +
              x +
              " " +
              y +
              "l" +
              n(-length * 0.26) +
              " " +
              n(length * 0.57) +
              " -4 3";
        }
      }
    }
    return (
      <g stroke={ink} strokeWidth=".65">
        <path fill={ground} d={outline + "V166H" + points[0][0] + "Z"} />
        <path opacity=".55" fill="none" d={shade} />
        <path fill={ink} strokeWidth=".3" d={stone} />
      </g>
    );
  }
  function woods(
    start: number,
    end: number,
    base: number,
    slope: number,
    size: number,
    ink: string,
  ) {
    let trees = "";
    for (let x = start; x < end; x += 1.7) {
      const y = base + slope * (x - start) + Math.sin(x / 19) * 3,
        h = (0.3 + rand()) * size;
      trees += "M" + n(x) + " " + n(y - h);
      for (let j = 1; j <= 7; j++) {
        trees +=
          "L" +
          n(x + j * h * 0.021) +
          " " +
          n(y - h + (h * j) / 7) +
          "l" +
          n(-j * h * 0.01) +
          " -1";
      }
      trees += "V170h" + n(-h * 0.25) + "V" + n(y);
      for (let j = 7; j >= 1; j--)
        trees +=
          "L" +
          n(x - j * h * 0.02) +
          " " +
          n(y - h + (h * j) / 7) +
          "l" +
          n(j * h * 0.01) +
          " -1";
      trees += "Z";
    }
    return <path fill={ink} d={trees} />;
  }
  let water = "";
  for (let j = 0; j < 180; j++)
    water +=
      "M" +
      n(86 + rand() * 470) +
      " " +
      n(132 + rand() * 35) +
      "h" +
      n(rand() * 44);
  return (
    <svg viewBox="0 0 720 170" aria-hidden="true" className="statute-range">
      <circle cx="480" cy="68" r="38" fill="#e5b557" />
      {ridge(
        [
          [20, 140],
          [102, 104],
          [139, 114],
          [205, 71],
          [226, 83],
          [269, 54],
          [321, 110],
          [401, 99],
          [512, 82],
          [561, 47],
          [599, 66],
          [660, 36],
          [720, 76],
        ],
        "#a6b5a3",
        "#eef0e6",
        0.52,
      )}
      {ridge(
        [
          [65, 155],
          [162, 104],
          [177, 108],
          [246, 79],
          [270, 86],
          [339, 37],
          [350, 42],
          [370, 23],
          [397, 46],
          [406, 44],
          [434, 74],
          [450, 70],
          [517, 113],
          [597, 140],
        ],
        "#43705c",
        "#f8f8ef",
        0.77,
      )}
      {ridge(
        [
          [0, 142],
          [133, 99],
          [164, 102],
          [211, 82],
          [242, 93],
          [262, 88],
          [303, 105],
          [334, 99],
          [400, 126],
          [483, 101],
          [542, 103],
          [612, 66],
          [677, 96],
          [720, 91],
        ],
        "#58816b",
        "#c3d1bf",
        0.9,
      )}
      {woods(0, 365, 99, 0.124, 10, "#71917c")}
      {woods(390, 720, 144, -0.155, 12, "#62856f")}
      <path fill="#e3ebe0" d="M0 131H720V170H0z" />
      <path stroke="#688d78" strokeWidth=".65" d={water} />
      {woods(0, 277, 110, 0.23, 18, "#315e4a")}
      {woods(417, 720, 170, -0.235, 19, "#2f5b48")}
      {woods(535, 720, 182, -0.26, 44, "#143e30")}
      {woods(40, 211, 139, 0.25, 33, "#153f31")}
      <path
        fill="none"
        stroke="#254c3b"
        strokeWidth="1.6"
        d="M196 43q6 0 9 5q2-5 9-6m6-10q5 0 7 4q3-5 7-5m-6 23q4 0 6 3q2-4 6-4"
      />
    </svg>
  );
}
const print = engrave();
export function Range() {
  return print;
}
