import { useEffect, useRef, useState, type RefObject } from "react";
import { sets } from "./audio";

const { sin, cos, PI } = Math;
const tau = 2 * PI;

// Project a twisted tube of luminous filaments. Add density before mapping it
// through a phosphor palette so crossing strands burn almost white.
function createField(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const w = canvas.width,
    h = canvas.height;
  const pixels = ctx.createImageData(w, h);
  const energy = new Float32Array(w * h);
  const palette = new Uint32Array(1024);
  for (let i = 0; i < 1024; i++) {
    const x = i / 255;
    const red = Math.min(255, Math.floor(193 * x ** 1.38));
    const green = Math.min(255, Math.floor(255 * x ** 0.86));
    const blue = Math.min(255, Math.floor(18 * x * x));
    palette[i] = i === 0 ? 0 : (255 << 24) | (blue << 16) | (green << 8) | red;
  }
  const output = new Uint32Array(pixels.data.buffer);
  let seed = 25;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const strands = 240,
    samples = 1500;
  const noise = Float32Array.from(
    { length: strands * samples },
    () => random() - 0.5,
  );
  const section = Array.from({ length: strands }, (_, j) => {
    const angle = (tau * j) / strands;
    const spray = j % 6 === 0;
    const r =
      0.47 +
      0.06 * cos(5 * angle) +
      0.03 * sin(9 * angle) +
      (spray ? random() * 0.18 : 0);
    return {
      x: cos(angle) * r,
      y: sin(angle) * r,
      weight: spray ? 0.34 : 0.49 + random() ** 2,
      scatter: spray ? 0.24 : 0.009,
    };
  });
  return (time: number, index: number, bass: number, treble: number) => {
    energy.fill(0);
    const phase = time * 0.4 + index * 1.1;
    const scale = w * 0.247;
    for (let i = 0; i < samples; i++) {
      const u = (tau * i) / samples;
      const a = cos(u),
        b = sin(u);
      const twist = 2 * u + phase + 0.55 * sin(3 * u - phase);
      const c = cos(twist),
        s = sin(twist);
      const wave =
        0.34 * sin((3 + (index % 2)) * u + phase + 0.45) +
        0.1 * cos(5 * u - phase);
      const breadth =
        1 +
        0.23 * sin(3 * u - phase) +
        bass * 0.16 +
        treble * 0.09 * sin(25 * u);
      const light = 0.75 + 0.25 * cos(u * 3 + phase);
      for (let j = 0; j < strands; j++) {
        const strand = section[j];
        const n = noise[i * strands + j];
        const offset = strand.scatter * n;
        const radial = (strand.x * c - strand.y * s) * breadth + offset;
        const height = (strand.x * s + strand.y * c) * breadth + offset;
        const x = (1.23 + radial) * a;
        const y = (0.68 + radial * 0.52) * b + 0.84 * height + wave;
        const fx = w * 0.5 + scale * (x * 0.96 + y * 0.28),
          px = Math.floor(fx);
        const fy = h * 0.5 + scale * (y * 0.88 - x * 0.31),
          py = Math.floor(fy);
        if (px < 1 || px >= w - 1 || py < 1 || py >= h - 1) continue;
        const k = py * w + px;
        const power =
          (1 + n * 1.1) *
          strand.weight *
          light *
          (1.1 + radial * 0.7) *
          scale *
          1.16;
        const dx = fx - px,
          dy = fy - py;
        energy[k] += power * (1 - dx) * (1 - dy);
        energy[k + 1] += power * dx * (1 - dy);
        energy[k + w] += power * (1 - dx) * dy;
        energy[k + w + 1] += power * dx * dy;
      }
    }
    for (let i = 0; i < output.length; i++)
      output[i] = palette[Math.min(1023, energy[i] | 0)];
    ctx.putImageData(pixels, 0, 0);
  };
}

export function Sculpture({
  selected,
  paused,
  analyser,
}: {
  selected: number;
  paused: boolean;
  analyser: RefObject<AnalyserNode | null>;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);
  const clock = useRef(0);
  const field = useRef<ReturnType<typeof createField> | null>(null);
  const previous = useRef<number | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = window.CanvasRenderingContext2D && canvas.getContext("2d");
    if (!ctx) {
      setFallback(true);
      return;
    }
    if (paused && previous.current === selected) return;
    previous.current = selected;
    const draw = (field.current ??= createField(canvas, ctx));
    const bins = new Uint8Array(512);
    let frame = 0,
      last = 0;
    const beat = (sets[selected].bpm / 60) * tau;
    function render(now: number) {
      if (!paused) frame = window.requestAnimationFrame(render);
      if (last && now - last < 40) return;
      if (last) clock.current += Math.min(now - last, 100) / 1000;
      last = now;
      const t = clock.current;
      const meter = analyser.current;
      meter?.getByteFrequencyData(bins);
      draw(
        t,
        selected,
        meter ? Math.max(bins[1], bins[2]) / 255 : 0.12 * (1 + sin(t * beat)),
        meter ? Math.max(bins[8], bins[12], bins[16]) / 255 : 0,
      );
    }
    render(0);
    const observer =
      !paused && window.IntersectionObserver
        ? new window.IntersectionObserver(([entry]) => {
            window.cancelAnimationFrame(frame);
            if (entry.isIntersecting) {
              last = 0;
              frame = window.requestAnimationFrame(render);
            }
          })
        : null;
    observer?.observe(canvas);
    return () => {
      observer?.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [selected, paused, analyser]);
  return fallback ? (
    <div
      className="frequency-fallback"
      style={{
        animationPlayState: paused ? "paused" : "running",
        rotate: selected * 15 + "deg",
      }}
      aria-hidden="true"
    />
  ) : (
    <canvas aria-hidden="true" ref={ref} width="1200" height="940" />
  );
}
