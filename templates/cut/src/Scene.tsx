import React, { memo, useEffect, useRef } from "react";

export const scenes = [
  "Mount Fuji",
  "Kyoto dusk",
  "Pine valley",
  "Seto sea",
  "Tokyo lights",
  "Moonrise",
];
const skies = [
  ["#846492", "#ff8969", "#ffdf9b", "#af5b66", "#492f55", "#1c1933"],
  ["#582d58", "#f65048", "#ffb751", "#ba4048", "#591639", "#200e24"],
  ["#327b85", "#87c7ac", "#ffe6a4", "#518e83", "#164950", "#092430"],
  ["#126daa", "#5dcad9", "#fff0bf", "#338aa5", "#175178", "#08263d"],
  ["#372458", "#a84e98", "#ff9596", "#653578", "#36245b", "#160f32"],
  ["#091c48", "#265291", "#77dce2", "#224480", "#162558", "#070c24"],
];
type Ctx = CanvasRenderingContext2D;
function paint(c: Ctx, id: number) {
  let seed = 452 + id;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const [top, mid, light, far, near, ink] = skies[id];
  const night = id >= 4;
  function oval(col: string, x: number, y: number, w: number, h = w) {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    c.fill();
  }
  function poly(col: string, ...points: number[]) {
    c.fillStyle = col;
    c.beginPath();
    for (let i = 0; i < points.length; i += 2)
      c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fill();
  }
  function wash(y: number, end: number, ...colours: string[]) {
    const g = c.createLinearGradient(0, y, 0, end);
    colours.forEach((col, i) => g.addColorStop(i / (colours.length - 1), col));
    c.fillStyle = g;
    c.fillRect(0, y, 1280, end - y);
  }
  wash(0, 470, top, mid, light);
  if (night)
    for (let i = 0; i < 380; i++)
      oval("#fff9", rand() * 1280, rand() * 300, rand() * 1.5);
  const sun = [440, 395, 800, 920, 830, 668][id];
  c.shadowColor = light;
  c.shadowBlur = 68;
  oval(night ? "#fffbdc" : "#fff5bf", sun, 212, id === 0 ? 93 : 68);
  c.shadowBlur = 0;
  for (let i = 0; i < 44; i++) {
    const x = rand() * 1500 - 100,
      y = rand() * 365;
    for (let j = 0; j < 18; j++)
      oval(
        (i % 3 ? light : far) + "17",
        x + rand() * 255,
        y + rand() * 16,
        rand() * 184,
        rand() * 5,
      );
  }
  // Sample a jagged ridge at multiple frequencies.
  function ridge(
    base: number,
    height: number,
    phase: number,
    col: string,
    forest = false,
  ) {
    let drift = 0;
    for (let x = 0; x < 1280; x++) {
      drift = drift * 0.98 + rand() * 4 - 2;
      const y =
        base +
        drift +
        height *
          (Math.sin(x / 171 + phase) +
            0.26 * Math.sin(x / 48 + phase) +
            0.08 * Math.sin(x / 14));
      c.fillStyle = col;
      c.fillRect(x, y, 1, 490 - y);
      if (forest && x % 4 === 0) {
        const h = rand() * 26;
        poly(col, x - 6, y + 6, x, y - h, x + 6, y + 6);
      }
    }
  }
  ridge(373, 40, 4, far + "80");
  if (id === 0 || id === 5) {
    const peak = id ? 468 : 786;
    const slope = (d: number) =>
      154 + Math.pow(Math.max(0, (d - 33) / 470), 0.78) * 252;
    for (const sign of [-1, 1]) {
      for (let d = 550; d >= 0; d -= 2) {
        const x = peak + sign * d,
          y = slope(d) + rand() * 6;
        const shade = sign > 0 ? near : far;
        poly(
          shade,
          x - sign * 5,
          y,
          x + sign * 4,
          y,
          x + sign * 105,
          470,
          sign > 0 ? x - 144 : x,
          470,
        );
      }
      for (let j = 0; j < 420; j++) {
        const d = rand() * 176,
          x = peak + sign * d,
          y = slope(d) + rand() * 4;
        const len = (0.3 + rand()) * (182 - d);
        poly(
          sign < 0 ? "#ffb27c61" : "#35214d61",
          x,
          y,
          x + sign * rand() * 13,
          y + 6,
          x + sign * len * 1.8,
          y + len,
        );
        if (d < 111) {
          const h = rand() * (120 - d) * 0.83;
          poly(
            sign < 0 ? "#fff1ce" : "#d5b0ba",
            x - sign * 6,
            y,
            x + sign * 7,
            y + 3,
            x + sign * h * 0.8,
            y + h,
          );
        }
      }
    }
    // Shadow facets fan out from the summit, with narrow sunlit gullies.
    for (let i = 0; i < 65; i++) {
      const f = i / 65;
      const x = peak - 25 + f * 55;
      const bottom = x - 315 + f * 570;
      const y = 178 + Math.sin(i * 13) * 14;
      poly(
        i % 3 === 0 ? light + "38" : ink + "29",
        x,
        y,
        bottom,
        418,
        bottom + rand() * 38,
        430,
      );
    }
    poly(
      near + "bf",
      peak + 8,
      174,
      peak - 72,
      314,
      peak - 49,
      300,
      peak - 135,
      418,
      peak + 62,
      425,
    );
    poly(
      "#fff7de",
      peak - 23,
      158,
      peak + 1,
      154,
      peak - 71,
      248,
      peak - 47,
      205,
      peak - 100,
      238,
    );
    poly(
      "#dbbfcb",
      peak + 1,
      154,
      peak + 33,
      158,
      peak + 94,
      229,
      peak + 47,
      194,
      peak + 57,
      217,
    );
  }
  for (let i = 0; i < 46; i++)
    oval(
      light + "26",
      rand() * 1280,
      343 + rand() * 67,
      rand() * 270,
      rand() * 6,
    );
  ridge(426, 32, 1, far);
  ridge(450, 53, 3, near, true);
  if (id === 4) {
    for (let i = 0; i < 92; i++) {
      const x = rand() * 1280,
        y = 225 + rand() * 218,
        w = 20 + rand() * 51;
      c.fillStyle = i < 45 ? near : ink;
      c.fillRect(x, y, w, 486 - y);
      for (let a = x + 4; a < x + w - 4; a += 7)
        for (let b = y + 6; b < 478; b += 9) {
          if (rand() < 0.5) {
            c.fillStyle = rand() < 0.55 ? "#ffc697" : "#ea67ab";
            c.fillRect(a, b, 4, 4);
          }
        }
    }
    for (const s of [-1, 1]) {
      for (let j = 0; j < 39; j++) {
        const y = 70 + j * 10,
          x = 578 + s * (3 + j * j * 0.055);
        poly("#ff744a", x, y, x + 4, y, x + 5, y + 12, x, y + 12);
        poly("#ffad76", x, y, 1156 - x, y + 10, x, y + 3);
      }
    }
    c.fillStyle = ink;
    c.fillRect(546, 243, 64, 20);
    c.fillRect(560, 152, 36, 13);
  }
  if (id === 1) {
    c.fillStyle = ink;
    c.fillRect(856, 51, 4, 155);
    for (let i = 0; i < 5; i++) {
      const y = 132 + i * 61,
        w = 92 + i * 16;
      for (let k = 0; k < 6; k++) oval(ink, 858, 78 + k * 7, 9, 2);
      c.fillStyle = ink;
      c.fillRect(858 - w * 0.57, y + 15, w * 1.14, 80);
      for (let x = 858 - w * 0.51; x < 858 + w * 0.49; x += 16) {
        c.fillStyle = mid;
        c.fillRect(x, y + 39, 10, 18);
      }
      for (const s of [-1, 1])
        poly(
          ink,
          858,
          y - 24,
          858 + s * w * 0.68,
          y + 16,
          858 + s * w,
          y + 11,
          858 + s * w * 0.85,
          y + 26,
          858,
          y + 35,
        );
    }
  }
  const sea = 480;
  // Reflect the painted skyline in broken bands of water.
  const skyline = document.createElement("canvas");
  skyline.width = 1280;
  skyline.height = sea;
  skyline.getContext("2d")?.drawImage(c.canvas, 0, 0);
  for (let y = sea; y < 720; y++) {
    const offset = rand() * 32 - 16;
    c.drawImage(
      skyline,
      16 + offset,
      sea - 1 - (y - sea) * 1.4,
      1248,
      1,
      0,
      y,
      1280,
      1,
    );
  }
  wash(sea, 720, (id === 3 ? mid : far) + "63", near + "c9", ink);
  for (let i = 0; i < 3300; i++) {
    const x = rand() * 1280,
      y = sea + rand() * 240;
    oval(
      Math.abs(x - sun) < rand() * (y - 430) * 0.72
        ? light + "af"
        : i % 3
          ? ink + "42"
          : light + "49",
      x,
      y,
      rand() * 37,
      rand() * 1.6,
    );
  }
  function pine(x: number, y: number, h: number) {
    poly(ink, x - h * 0.023, y, x, y - h, x + h * 0.027, y);
    for (let j = 0; j < 90; j++) {
      const f = rand() * 0.86,
        w = (0.06 + f) * h * 0.24 * rand() * (j % 2 ? 1 : -1),
        b = y - h + f * h;
      poly(ink, x, b - h * 0.055, x + w, b + h * 0.085, x, b + h * 0.04);
      oval(ink, x + w, b + h * 0.065, h * 0.033, h * 0.026);
    }
  }
  for (const s of [-1, 1]) {
    const wide = s === 1 ? 369 : 202;
    for (let i = 0; i < wide; i += 3) {
      const x = (s === 1 ? 1280 : 0) - s * i,
        y = 561 - i * 0.078;
      oval(ink, x, y, 12, rand() * 10);
      if (i % 12 === 0)
        pine(x, y, rand() * (wide - i) * (id === 2 ? 1.6 : 0.38));
    }
  }
  if (id === 3) {
    c.fillStyle = "#fff7dc";
    c.fillRect(1000, 284, 55, 230);
    c.fillStyle = "#e45130";
    c.fillRect(1000, 334, 55, 55);
    c.fillRect(983, 269, 89, 19);
    poly(ink, 984, 234, 1028, 196, 1072, 234);
    c.fillStyle = ink;
    c.fillRect(995, 233, 66, 37);
    c.fillStyle = light;
    c.fillRect(1004, 239, 46, 24);
  }
  if (id === 0 || id === 2) {
    // Vermilion shrine gate
    c.save();
    c.translate(id ? 461 : 1016, 568);
    c.scale(id ? 1.1 : 0.74, id ? 1.1 : 0.74);
    for (const s of [-1, 1]) {
      poly(ink, s * 110, 0, s * 74, -318, s * 105, -318, s * 140, 0);
      poly("#d74227", s * 116, -55, s * 83, -318, s * 97, -318, s * 127, -55);
    }
    poly(
      "#be3728",
      -208,
      -319,
      0,
      -298,
      208,
      -319,
      198,
      -294,
      0,
      -272,
      -198,
      -294,
    );
    poly(ink, -227, -343, 0, -317, 227, -343, 211, -312, 0, -291, -211, -312);
    c.fillStyle = ink;
    c.fillRect(-154, -246, 308, 23);
    c.fillRect(-17, -293, 34, 59);
    c.fillStyle = "#ef552c";
    c.fillRect(-154, -244, 308, 11);
    c.restore();
  }
  for (let j = 0; j < 66; j++) {
    const x = 1280 - rand() * 405;
    oval(ink, x, 733, 56, rand() * (x - 842) * 0.28);
  }
  pine(1267, 690, id === 2 ? 635 : 372);
  if (id === 2)
    for (let i = 0; i < 17; i++) pine(rand() * 315, 755, rand() * 630);
  const pixels = c.getImageData(0, 0, 1280, 720);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const n = (rand() - 0.5) * 18;
    for (let k = 0; k < 3; k++) pixels.data[i + k] += n;
  }
  c.putImageData(pixels, 0, 0);
}
const backdrops = new Map<number, HTMLCanvasElement>();
export const looks = ["Original", "Amber", "Mono"];
export const Scene = memo(function Scene({
  scene,
  time = 1,
  scale = 100,
  look = 0,
  small = false,
}: {
  scene: number;
  time?: number;
  scale?: number;
  look?: number;
  small?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!window.CanvasRenderingContext2D) return;
    const c = ref.current?.getContext("2d");
    if (!c) return;
    let art = backdrops.get(scene);
    if (!art) {
      art = document.createElement("canvas");
      art.width = 1280;
      art.height = 720;
      const context = art.getContext("2d", { willReadFrequently: true });
      if (!context) return;
      paint(context, scene);
      backdrops.set(scene, art);
    }
    c.save();
    if (small) c.scale(0.25, 0.25);
    const zoom = scale / 100 + time * 0.012;
    c.translate(640, 360);
    c.scale(zoom, zoom);
    c.translate(-640, -360);
    c.drawImage(art, 0, 0);
    for (let i = 1; i <= 55; i++) {
      c.fillStyle =
        "rgba(255,231,179," + (0.32 + 0.3 * Math.sin(time * 3 + i)) + ")";
      c.fillRect(
        (i * 193 + time * 6) % 1280,
        485 + ((i * 71) % 208),
        8 + (i % 33),
        2,
      );
    }
    const x = 570 + time * 21;
    c.fillStyle = "#180f24";
    c.beginPath();
    c.moveTo(x - 44, 558);
    c.lineTo(x + 38, 558);
    c.lineTo(x + 22, 568);
    c.lineTo(x - 28, 568);
    c.fill();
    c.fillRect(x, 486, 2, 74);
    c.fillStyle = "#ffedc6";
    c.beginPath();
    c.moveTo(x - 3, 490);
    c.quadraticCurveTo(x - 39, 528, x - 36, 552);
    c.lineTo(x - 3, 547);
    c.fill();
    for (let i = 0; i < 8; i++) {
      const a = 143 + i * 28 + time * 32,
        b = 159 + 32 * Math.sin(i * 8) + 9 * Math.sin(time + i);
      const wing = 9 * Math.sin(time * 4 + i);
      c.strokeStyle = "#261a34";
      c.lineWidth = 2.8;
      c.beginPath();
      c.moveTo(a - 12, b - wing);
      c.quadraticCurveTo(a - 3, b - 4, a, b + 3);
      c.quadraticCurveTo(a + 3, b - 3, a + 12, b - wing);
      c.stroke();
    }
    c.restore();
  }, [scene, time, scale, small]);
  return (
    <canvas
      aria-label={scenes[scene]}
      ref={ref}
      width={small ? 320 : 1280}
      height={small ? 180 : 720}
      style={{
        filter: ["none", "sepia(.48) saturate(1.6)", "grayscale(1)"][look],
      }}
    />
  );
});
