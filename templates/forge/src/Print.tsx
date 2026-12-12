import React, { memo } from "react";
import type { Scene } from "./language";

function colour(ink: string[], phase: number) {
  const position = phase * ink.length;
  const index = Math.floor(position);
  const ratio = position - index;
  const channel = (offset: number) => {
    const a = parseInt(ink[index].slice(offset, offset + 2), 16);
    const b = parseInt(
      ink[(index + 1) % ink.length].slice(offset, offset + 2),
      16,
    );
    return Math.round(a + (b - a) * ratio);
  };
  return "rgb(" + [1, 3, 5].map(channel).join(",") + ")";
}

const Layers = memo(function Layers({ scene: s }: { scene: Scene }) {
  const { cos, sin, PI } = Math;
  const r = s.tube;
  return Array.from({ length: s.copies }, (_, i) => {
    const phase = i / s.copies;
    const t = phase * 2 * PI;
    const a = t * s.turns;
    const b = t * s.lobes;
    const d = s.radius + s.wave * cos(b);
    const x = d * cos(a);
    const y = d * sin(a) * 0.85;
    const angle = ((a + (t * s.twist) / 2 + sin(b) * 0.86) * 180) / PI;
    const transform = "translate(" + x + " " + y + ") rotate(" + angle + ")";
    const stroke = colour(s.ink, phase);
    if (s.shape === "frames")
      return (
        <rect
          key={i}
          transform={transform}
          stroke={stroke}
          x={-r}
          y={-r * 0.65}
          width={2 * r}
          height={1.3 * r}
          rx={r * 0.12}
        />
      );
    if (s.shape === "rays")
      return (
        <path
          key={i}
          transform={transform}
          stroke={stroke}
          d={`M ${-r} 0 Q 0 ${r * 2} ${r} 0`}
        />
      );
    return (
      <ellipse
        key={i}
        transform={transform}
        stroke={stroke}
        rx={r}
        ry={r * 0.28}
      />
    );
  });
});

export default function Print({
  scene,
  seconds,
}: {
  scene: Scene;
  seconds: number;
}) {
  return (
    <svg
      role="img"
      aria-label="Generative drawing"
      viewBox="0 0 1200 1000"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>Forge print</title>
      <rect width="1200" height="1000" fill={scene.paper} />
      <g
        transform={`translate(600 500) rotate(${scene.tilt + (scene.spin * seconds) / 12})`}
        strokeWidth={scene.stroke}
        fill="none"
      >
        <Layers scene={scene} />
      </g>
    </svg>
  );
}
