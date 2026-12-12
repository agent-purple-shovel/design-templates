import { useEffect, useRef } from "react";

// An ink panorama. Draw at double resolution so the pen strokes survive scaling.
function etch(c: CanvasRenderingContext2D) {
  let seed = 293;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const { sin, cos, floor } = Math;
  const paper = "#f3f1e9",
    ink = "#22231f";
  function stroke(
    coords: number[],
    width = 0.6,
    alpha = 1,
    colour = ink,
    fill = false,
  ) {
    c.globalAlpha = alpha;
    c.strokeStyle = c.fillStyle = colour;
    c.lineWidth = width;
    c.beginPath();
    for (let i = 0; i < coords.length; i += 2)
      c.lineTo(coords[i], coords[i + 1]);
    if (fill) c.fill();
    else c.stroke();
  }
  function box(x: number, y: number, w: number, h: number, colour = ink) {
    c.fillStyle = colour;
    c.globalAlpha = 1;
    c.fillRect(x, y, w, h);
  }
  c.setTransform(2, 0, 0, 2, 0, 0);
  box(0, 0, 1000, 220, paper);
  // Long, broken clouds
  for (let i = 0; i < 1800; i++) {
    let x = random() * 1000,
      y = 20 + random() * 89;
    if (sin(x / 80 + y / 9) + cos(y / 5 + x / 61) > 0.5)
      stroke([x, y, x + random() * 92, y - random() * 2], 0.5, random() * 0.27);
  }
  for (let i = 0; i < 55000; i++) {
    const x = random() * 1000,
      y = random() * 220;
    stroke([x, y, x + 0.55, y + 0.4], 0.7, random() * 0.22);
  }
  // Successive headlands
  for (let layer = 0; layer < 3; layer++) {
    const length = [649, 482, 257][layer];
    for (let x = 0; x < length; x += 0.58) {
      const y =
        134 +
        layer * 6 -
        (1 - x / length) *
          (48 +
            layer * 4 +
            sin(x / 59 + layer * 5) * 13 +
            sin(x / 18 + layer) * 4 +
            sin(x / 7) * 2 +
            random() * 3);
      stroke([x, y, x, 149], 1, 1, paper);
      stroke(
        [x, y, x - 6, 135 + layer * 6],
        0.5,
        random() * 0.45 + 0.1 * layer,
      );
      stroke([x, y, x + 1, y], 1, 0.45);
    }
  }
  for (let i = 0; i < 3300; i++) {
    const x = random() * 1000,
      y = 134 + random() ** 1.5 * 86;
    if ((x < 255 && y < 147) || (x < 478 && y < 140)) continue;
    stroke(
      [x, y, x + random() * 24, y + random() - 0.5],
      0.25 + (y - 134) / 110,
      random() * 0.8,
    );
  }
  for (const [x, y, s] of [
    [326, 69, 1],
    [365, 54, 0.66],
    [392, 72, 0.54],
    [274, 81, 0.45],
    [525, 101, 0.35],
  ]) {
    stroke(
      [
        x - 12 * s,
        y - 4 * s,
        x - 5 * s,
        y - 4 * s,
        x,
        y,
        x + 5 * s,
        y - 6 * s,
        x + 12 * s,
        y - 8 * s,
        x + 5 * s,
        y - 4 * s,
        x,
        y + 2 * s,
        x - 5 * s,
        y - 2 * s,
      ],
      1,
      1,
      ink,
      true,
    );
  }
  // Keeper’s cottage and lantern
  box(796, 82, 51, 24);
  box(797, 83, 33, 20, paper);
  stroke([790, 84, 802, 71, 836, 71, 851, 84], 1, 1, ink, true);
  box(824, 66, 5, 9);
  for (const x of [801, 812, 823]) box(x, 89, 4, 8);
  stroke([741, 105, 750, 43, 767, 43, 776, 105], 1, 1, ink, true);
  stroke([743, 105, 751, 44, 762, 44, 764, 105], 1, 1, paper, true);
  for (let y = 45; y < 103; y += 1.2)
    stroke([760 - random() * 7, y, 768 + (y - 45) / 7, y], 0.55, 0.65);
  for (const y of [51, 68, 85]) box(754, y, 3, 5);
  box(745, 40, 27, 5);
  box(749, 26, 19, 13);
  box(751, 27, 8, 10, paper);
  stroke([746, 26, 758, 17, 771, 26], 1, 1, ink, true);
  box(758, 10, 1, 12);
  for (let x = 744; x < 774; x += 4) box(x, 34, 1, 7);
  box(743, 34, 31, 1);
  // Sheer rock with fissures and seams
  function cliff(start: number, base: number, slope: number, height: number) {
    let crack = 0,
      grain = 0;
    for (let x = start; x < 1000; x += 0.5) {
      const top =
        base -
        Math.min(height, (x - start) * slope) +
        sin(x / 38) * 6 +
        cos(x / 14) * 3 +
        sin(x / 5) * 2 +
        random() * 4;
      const bottom = base + sin(x / 28) * 4 + random() * 6;
      if (random() < 0.08) crack = random();
      if (random() < 0.3) grain = random();
      const tilt = -random() * 3 - 12;
      stroke([x, top, x + tilt, bottom], 1.5, 1, paper);
      stroke([x, top, x + tilt, bottom], 1, 0.05 + crack * 0.55 + grain * 0.53);
      stroke([x, top, x - 5, top + random() * 14], 1, random() * 0.9);
      for (let i = 0; i < 8; i++) {
        const f = random();
        stroke(
          [
            x + tilt * f,
            top + (bottom - top) * f,
            x + tilt * f - 2,
            top + (bottom - top) * f + random() * 9,
          ],
          1,
          random() * 0.9,
        );
      }
      stroke(
        [x + tilt, bottom, x + tilt - 4, bottom + random() * 3],
        0.9,
        0.85,
      );
    }
  }
  cliff(584, 160, 0.43, 61);
  cliff(810, 195, 0.52, 103);
  cliff(936, 224, 0.65, 130);
  for (let i = 0; i < 350; i++) {
    const x = random() * 950,
      y = 153 + random() * 70;
    if (sin(x / 35) + cos(y / 9) < 1.59) continue;
    stroke([x - 9, y, x, y - random() * 7, x + 13, y], 1, 0.88, ink, true);
  }
  // Windblown marram grass
  for (let i = 0; i < 1300; i++) {
    let x = random() * 310,
      y = 182 + x * 0.17 + random() * 47,
      h = random() ** 3 * 67 * (1 - x / 310),
      bend = h * (random() - 0.28);
    stroke(
      [
        x,
        y,
        x + bend * 0.3,
        y - h * 0.62,
        x + bend,
        y - h,
        x + bend * 0.3 + 2,
        y - h * 0.6,
        x + 3,
        y,
      ],
      1,
      0.93,
      ink,
      true,
    );
    if (i % 6 === 0)
      stroke([x + bend, y - h, x + bend * 1.4, y - h - 8], 2, 0.85);
  }
}
export default function Coast() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (ctx) etch(ctx);
  }, []);
  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label="Ink drawing of gulls over a lighthouse on a rocky headland"
      width={2000}
      height={440}
      className="folio-coast"
    />
  );
}
