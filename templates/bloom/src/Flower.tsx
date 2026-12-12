import React, { useLayoutEffect, useRef, useState } from "react";

const { sin, cos, PI, pow } = Math;
function sequence(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

type Brush = CanvasRenderingContext2D;
type Point = [number, number];

function gradient(g: CanvasGradient, colours: string[]) {
  colours.forEach((c, i) => g.addColorStop(i / (colours.length - 1), c));
  return g;
}

const silks = [
  ["#65051b", "#c91237", "#f74556", "#ff827a", "#ffd4bd"],
  ["#351045", "#581458", "#a7549a", "#cb8cc5", "#f8dce9"],
  ["#94390f", "#e98132", "#ffb559", "#ffda8d", "#fff6cf"],
];

function petal(
  c: Brush,
  rand: () => number,
  angle: number,
  length: number,
  width: number,
  heart: number,
  ring: number,
) {
  c.save();
  c.rotate(angle);
  const phase = rand() * 6,
    twist = rand() * 0.42 - 0.21;
  // Trace fibres from the throat to a fluted, uneven lip. Neighbouring
  // fibres share folds but separate slightly as the petal fans out.
  function fibre(u: number) {
    const arc = 1 - u * u;
    const fold =
      sin(10 * u + phase) +
      0.4 * sin(23 * u - phase) +
      0.18 * sin(63 * u + phase);
    const reach =
      length *
      (0.43 +
        0.57 * pow(Math.max(0, arc), 0.36) +
        0.066 * fold +
        0.012 * sin(105 * u) +
        0.006 * sin(214 * u + phase) +
        twist * u);
    const side = width * (u + 0.05 * fold + twist);
    const end: Point = [reach, side];
    const a: Point = [
      length * (0.22 + 0.18 * u * twist),
      width * (0.28 * u - 0.45 * twist),
    ];
    const b: Point = [
      reach * (1.04 - 0.12 * arc),
      width * (1.32 * u + 0.22 * twist + 0.04 * fold),
    ];
    return { a, b, end, fold };
  }
  const path = new Path2D();
  path.moveTo(0, 0);
  const first = fibre(-1);
  path.bezierCurveTo(...first.a, ...first.b, ...first.end);
  for (let i = 1; i <= 700; i++) path.lineTo(...fibre(i / 350 - 1).end);
  const last = fibre(1);
  path.bezierCurveTo(...last.b, ...last.a, 0, 0);
  path.closePath();
  const light = cos(angle + 2.1);
  c.fillStyle = gradient(
    c.createLinearGradient(0, 0, length * 1.09, 0),
    silks[heart],
  );
  c.globalAlpha = 0.82 + ring * 0.045;
  c.shadowColor = "rgba(83,6,26,.38)";
  c.shadowBlur = length * 0.075;
  c.shadowOffsetY = length * 0.045;
  c.fill(path);
  c.shadowColor = "transparent";
  c.clip(path);
  c.globalAlpha = 1;
  const shadow = gradient(c.createLinearGradient(0, -width, 0, width), [
    "#63082c80",
    "#9a02260d",
    "#fff4d92e",
    "#5804276b",
  ]);
  c.fillStyle = shadow;
  c.fill(path);
  for (let i = 0; i < 640; i++) {
    const u = i / 320 - 1;
    const { a, b, end, fold } = fibre(u);
    const shade =
      fold * 0.53 +
      0.34 * cos(u * 10 + phase) +
      0.24 * sin(u * 39) +
      0.1 * sin(u * 91 + phase) +
      light * 0.38 +
      0.6 * (rand() - 0.5);
    c.strokeStyle = shade > 0 ? "#fff9dc" : "#58032c";
    c.globalAlpha = Math.min(0.65, Math.abs(shade) * 0.26 + rand() * 0.08);
    c.lineWidth = width * (rand() > 0.93 ? 0.009 : 0.004);
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(...a, ...b, ...end);
    c.stroke();
  }
  c.globalAlpha = 0.79;
  c.lineWidth = 1.7;
  c.strokeStyle = "#fff4d7";
  c.stroke(path);
  c.restore();
}

function centre(c: Brush, top: number) {
  const rand = sequence(44 + top);
  const gold = ["#ffc140", "#f0e7ab", "#f0883d"][top];
  c.fillStyle = gradient(c.createRadialGradient(0, 0, 1, 0, 0, 144), [
    "#330916",
    "#630e24",
    "#6a001100",
  ]);
  c.fillRect(-145, -145, 290, 290);
  for (let i = 0; i < 350; i++) {
    const angle = i * 2.4;
    const r = 142 - i * 0.22 + rand() * 40;
    const x = r * cos(angle),
      y = 0.79 * r * sin(angle) - 20;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(x * 0.64 + rand() * 20, y * 0.16, x, y);
    c.lineWidth = 1 + rand() * 2.4;
    c.strokeStyle = rand() > 0.4 ? "#ffe189bb" : "#511024bb";
    c.stroke();
    c.save();
    c.translate(x, y);
    c.rotate(angle + rand() * 1.6);
    c.fillStyle = gradient(c.createLinearGradient(-6, -3, 5, 3), [
      "#fff4bc",
      gold,
      "#af4b09",
      "#521728",
    ]);
    c.beginPath();
    c.ellipse(0, 0, 4 + rand() * 7, 2 + rand() * 4, 0, 0, PI * 2);
    c.fill();
    for (let j = 0; j < 6; j++) {
      c.fillStyle = rand() > 0.5 ? gold : "#fff9c6";
      c.fillRect(rand() * 15 - 8, rand() * 9 - 5, 1.6, 1.6);
    }
    c.restore();
  }
  for (let i = 400; i >= 0; i--) {
    const a = 2.4 * i,
      r = Math.sqrt(i) * 2.65;
    const x = r * cos(a),
      y = r * sin(a) * 0.78 - 13;
    c.fillStyle = gradient(c.createRadialGradient(x - 2, y - 3, 0, x, y, 7), [
      "#ffcb6b",
      "#9c4413",
      "#420b20",
    ]);
    c.beginPath();
    c.arc(x, y, 6, 0, PI * 2);
    c.fill();
  }
}

function paint(c: Brush, index: number, choice: number) {
  c.clearRect(0, 0, 1500, 1500);
  c.save();
  c.translate(750, 750);
  c.transform(1, -0.19, 0.13, 0.82, 0, 0);
  if (index === 3) centre(c, choice);
  else {
    const rand = sequence(211 + choice * 39 + index);
    const count = [7, 8, 10][index] + choice;
    for (let i = 0; i < count; i++) {
      const angle = ((i + rand() * 0.32) * 2 * PI) / count + index * 1.9;
      const length = [624, 488, 313][index] * (0.85 + rand() * 0.24);
      petal(
        c,
        rand,
        angle,
        length,
        length * (0.47 + rand() * 0.24 - choice * 0.06),
        choice,
        index,
      );
    }
  }
  c.restore();
}

function Layer({
  paused,
  index,
  choice,
  failed,
}: {
  index: number;
  paused: boolean;
  choice: number;
  failed: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [stillAtMount] = useState(paused);
  useLayoutEffect(() => {
    if (!window.CanvasRenderingContext2D || !window.Path2D) {
      failed();
      return;
    }
    const brush = ref.current?.getContext("2d");
    if (!brush) {
      failed();
      return;
    }
    paint(brush, index, choice);
  }, [index, choice, failed]);
  return (
    <canvas data-still={stillAtMount} ref={ref} width="1500" height="1500" />
  );
}

const pollen = sequence(16);
const motes = Array.from({ length: 90 }, () => ({
  left: pollen() * 100 + "%",
  top: pollen() * 96 + "%",
  width: 1 + pollen() * 4,
  animationDelay: -pollen() * 17 + "s",
  animationDuration: 8 + pollen() * 9 + "s",
}));

export default function Flower({
  paused,
  top,
  heart,
  base,
}: {
  top: number;
  paused: boolean;
  heart: number;
  base: number;
}) {
  const [fallback, setFallback] = useState(false);
  const failed = React.useCallback(() => setFallback(true), []);
  return (
    <div className="bloom-art" aria-hidden="true">
      <svg className="bloom-stem" viewBox="0 0 800 800">
        <path
          d="M398 404 Q582 560 419 858l-400 850"
          fill="none"
          stroke={["#68703b", "#515728", "#829164"][base]}
          strokeWidth="12"
        />
        <path
          d="M395 404 Q574 560 415 858l-400 850"
          fill="none"
          stroke="#bcbc72"
          strokeWidth="3"
        />
        {[
          [487, 699, 146],
          [475, 746, 30],
          [496, 638, 8],
        ].map(([x, y, a]) => (
          <g
            key={y}
            transform={`translate(${x} ${y}) rotate(${a - 65}) scale(${1 + base * 0.12})`}
          >
            <path
              d="M0 0Q114 -81 234 -20 Q174 -14 106 13 Q64 29 0 0"
              fill="#656f39"
            />
            <path d="M0 0Q114 -81 234 -20 Q121 -39 0 0" fill="#929950" />
            {Array.from({ length: 55 }, (_, i) => (
              <path
                key={i}
                d={`M${i * 3} ${-i * 0.43}l38 -19`}
                stroke="#fff7bd"
                opacity=".22"
              />
            ))}
          </g>
        ))}
      </svg>
      <div
        className="bloom-head"
        style={{
          transform: `rotate(${[0, 9, -7][base]}deg) scale(${[1, 0.94, 1.02][top] * (heart === 0 ? 1 : 0.85)})`,
        }}
      >
        {fallback ? (
          <svg viewBox="0 0 400 400">
            {Array.from({ length: 28 }, (_, i) => (
              <ellipse
                key={i}
                transform={`rotate(${i * 137} 200 200)`}
                cx="200"
                cy={110 + i * 2}
                rx={49 - i * 0.6}
                ry={87 - i * 1.7}
                fill={silks[heart][(i % 4) + 1]}
                opacity=".65"
              />
            ))}
            <circle
              cx="200"
              cy="200"
              r="25"
              fill={["#e8b434", "#fff2ba", "#c65e28"][top]}
            />
          </svg>
        ) : (
          [heart, heart, heart, top].map((choice, index) => (
            <Layer
              paused={paused}
              key={`${index}-${choice}`}
              index={index}
              choice={choice}
              failed={failed}
            />
          ))
        )}
      </div>
      <div className="bloom-pollen">
        {motes.map((style, i) => (
          <i style={style} key={i} />
        ))}
      </div>
    </div>
  );
}
