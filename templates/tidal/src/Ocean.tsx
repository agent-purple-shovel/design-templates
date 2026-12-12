import React, { useEffect, useRef } from "react";

// A repeatable height field keeps the first frame complete even without motion.
function noise(x: number, y: number) {
  const ix = Math.floor(x),
    iy = Math.floor(y);
  const hash = (i: number, j: number) => {
    let n = Math.imul(i, 374761393) + Math.imul(j, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  const u = x - ix,
    v = y - iy;
  const a = u * u * (3 - 2 * u),
    b = v * v * (3 - 2 * v);
  return (
    (hash(ix, iy) * (1 - a) + hash(ix + 1, iy) * a) * (1 - b) +
    (hash(ix, iy + 1) * (1 - a) + hash(ix + 1, iy + 1) * a) * b
  );
}

function surface() {
  const map = document.createElement("canvas");
  map.width = 1280;
  map.height = 240;
  const c = map.getContext("2d");
  if (!c) return;
  const pixels = c.createImageData(map.width, map.height);
  for (let y = 0; y < map.height; y++) {
    const v = y / map.height,
      z = 1 / (1.23 - v);
    for (let x = 0; x < map.width; x++) {
      const u = (x - 740) * z * 0.011;
      const w = z * 23;
      const warp = noise(u * 2, w * 2);
      const wave =
        noise(u + warp * 0.6, w + warp * 0.66) * 0.55 +
        warp * 0.21 +
        noise(u * 6, w * 6) * 0.16 +
        noise(u * 14, w * 14) * 0.08;
      const ridge = Math.pow(Math.max(0, 1 - Math.abs(wave - 0.54) * 9), 3);
      const intensity = Math.min(1, Math.pow(wave, 4) * 3 + ridge * 0.65);
      const i = 4 * (x + y * map.width);
      pixels.data[i] = 110 + 145 * intensity;
      pixels.data[i + 1] = 230;
      pixels.data[i + 2] = 255;
      pixels.data[i + 3] = 255 * intensity * Math.pow(1 - v, 1.6);
    }
  }
  c.putImageData(pixels, 0, 0);
  return map;
}

function paint(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  p: number,
  map?: HTMLCanvasElement,
) {
  c.clearRect(0, 0, w, h);
  const light = Math.max(0, 1 - p * 0.8);
  if (light > 0) {
    c.save();
    c.globalCompositeOperation = "lighter";
    const origin = w * 0.6;
    for (let i = 0; i < 85; i++) {
      const x =
        origin +
        (noise(i, 7) - 0.5) * w * 0.94 +
        Math.sin(i + t * 0.22) * w * 0.02;
      const dx = (x - w * 0.75) * 1.55;
      const width = (0.001 + noise(i, 4) ** 5 * 0.067) * w;
      const fade = c.createLinearGradient(x, 0, x, h * 0.93);
      fade.addColorStop(0, "#80ffff");
      fade.addColorStop(0.32, "#39eaff");
      fade.addColorStop(1, "rgba(12,114,216,0)");
      c.fillStyle = fade;
      c.globalAlpha =
        light *
        (0.02 + noise(i, 2) ** 2 * 0.12) *
        (0.72 + 0.28 * Math.sin(t * 0.74 + i));
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + width, 0);
      c.lineTo(x + dx + width * 3, h);
      c.lineTo(x + dx, h);
      c.fill();
    }
    if (map) {
      for (let y = 0; y < map.height; y += 2) {
        const ripple =
          8 * Math.sin(y * 0.16 + t * 0.95) + 13 * Math.sin(y * 0.05 - t * 0.6);
        const row = (h * 0.31) / map.height;
        c.globalAlpha = light * (0.49 + 0.23 * Math.sin(t + y * 0.1));
        c.drawImage(
          map,
          32 + ripple,
          y,
          map.width - 64,
          2,
          0,
          y * row,
          w,
          2 * row + 0.4,
        );
      }
    }
    c.restore();
  }
  // Shoals follow staggered paths through different planes of water.
  for (let i = 0; i < 120; i++) {
    const near = i < 45;
    const school = near ? 0.68 : 0.32;
    const x =
      ((((noise(i, 8) * 0.41 +
        (near ? -0.05 : 0.63) +
        1.3 -
        t * (near ? 0.024 : 0.014)) %
        1.3) +
        1.3) %
        1.3) -
      0.14;
    const y =
      school +
      Math.sin(11 * x + t * 0.36) * 0.05 +
      (noise(i, 9) - 0.5) * 0.18 -
      p * 0.25;
    const size =
      (near ? 1 : 0.6) * (0.2 + noise(i, 12)) * Math.min(40, w * 0.037);
    c.save();
    c.translate(x * w, y * h);
    c.rotate(0.14 * Math.cos(x * 13 + t * 0.31) + 0.12 * Math.sin(t * 2 + i));
    c.scale(size, size);
    c.fillStyle = near ? "#021e39" : "#005375";
    c.globalAlpha = (0.25 + noise(i, 4) * 0.6) * light;
    c.beginPath();
    c.moveTo(-0.5, 0);
    c.quadraticCurveTo(-0.25, -0.24, 0.27, -0.035);
    const tail = 0.43 + 0.05 * Math.sin(t * 6 + i);
    c.lineTo(tail, -0.15);
    c.lineTo(0.4, 0);
    c.lineTo(tail, 0.14);
    c.lineTo(0.27, 0.03);
    c.quadraticCurveTo(-0.25, 0.23, -0.5, 0);
    c.fill();
    c.restore();
  }
  c.fillStyle = "#cafbff";
  for (let i = 0; i < 440; i++) {
    const x = noise(i, 21) + Math.sin(t * 0.23 + i) * 0.012;
    const y = (((noise(i, 42) - t * 0.006 - p * 0.64) % 1) + 1) % 1;
    c.globalAlpha = 0.08 + noise(i, 6) ** 4 * 0.58;
    c.beginPath();
    c.arc(x * w, y * h, 0.38 + noise(i, 11) ** 7 * 1.65, 0, Math.PI * 2);
    c.fill();
  }
  c.globalAlpha = 1;
}

export function Ocean({
  position,
  paused,
}: {
  position: number;
  paused: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const depth = useRef(position);
  const redraw = useRef<() => void>(() => {});
  const clock = useRef(0);
  const texture = useRef<HTMLCanvasElement | undefined>(undefined);
  useEffect(() => {
    depth.current = position;
    if (paused) redraw.current();
  }, [position, paused]);
  useEffect(() => {
    const el = canvas.current;
    const c = el?.getContext("2d");
    if (!el || !c) return;
    texture.current ??= surface();
    let frame = 0,
      last = 0;
    function draw() {
      if (el && c)
        paint(
          c,
          el.clientWidth,
          el.clientHeight,
          clock.current,
          depth.current,
          texture.current,
        );
    }
    redraw.current = draw;
    const resize = () => {
      const ratio = Math.min(1.5, window.devicePixelRatio || 1);
      el.width = el.clientWidth * ratio;
      el.height = el.clientHeight * ratio;
      c.scale(ratio, ratio);
      draw();
    };
    function tick(now: number) {
      if (now - last >= 32) {
        clock.current += Math.min(66, now - last) / 1000;
        last = now;
        draw();
      }
      frame = window.requestAnimationFrame(tick);
    }
    resize();
    const observer = window.ResizeObserver && new window.ResizeObserver(resize);
    observer?.observe(el);
    window.addEventListener("resize", resize);
    if (!paused && window.requestAnimationFrame)
      frame = window.requestAnimationFrame(tick);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("resize", resize);
      redraw.current = () => {};
    };
  }, [paused]);
  return (
    <div className="tidal-water" aria-hidden="true">
      <div
        className="tidal-sun"
        style={{ opacity: Math.max(0, 1 - position * 0.81) }}
      />
      <div
        className="tidal-dark"
        style={{ opacity: Math.min(1, Math.max(0, position - 1)) }}
      />
      <canvas ref={canvas} />
    </div>
  );
}
