import { useEffect, useRef } from "react";
import { Car } from "./Car";
import { frame } from "./lap";

type Shot = ReturnType<typeof frame>;
type Pen = CanvasRenderingContext2D;
function random(i: number) {
  const n = Math.sin(i * 38.28) * 4927;
  return n - Math.floor(n);
}

function mountains(w: number, h: number) {
  const layer = document.createElement("canvas");
  layer.width = w * 2;
  layer.height = h;
  const pen = layer.getContext("2d");
  if (!pen) return;
  const unit = Math.min(w, h * 1.9);
  for (let j = 0; j < 4; j++) {
    pen.fillStyle = ["#f54c21", "#c92d16", "#8e1b11", "#481418"][j];
    pen.beginPath();
    pen.moveTo(0, h);
    for (let x = 0; x <= 2 * w; x += 2) {
      const t = (x * Math.PI) / w + 2.9 * j;
      const y =
        h * (0.506 + 0.044 * j) +
        unit *
          (0.055 * Math.sin(t * 4) +
            0.023 * Math.sin(t * 9) +
            0.015 * Math.cos(t * 19) +
            0.004 * Math.sin(t * 89) +
            0.006 * random(x));
      pen.lineTo(x, y);
      if (j > 1) {
        const tree = unit * (j === 3 ? 0.038 : 0.012) * random(x + 46);
        pen.lineTo(x + tree * 0.12, y - tree);
        pen.lineTo(x + tree * 0.22, y);
      }
    }
    pen.lineTo(w * 2, h);
    pen.fill();
  }
  return layer;
}

function sky(p: Pen, w: number, h: number) {
  const gradient = p.createLinearGradient(0, 0, 0, h * 0.64);
  gradient.addColorStop(0, "#9e140d");
  gradient.addColorStop(0.34, "#ed3010");
  gradient.addColorStop(0.82, "#ff672a");
  gradient.addColorStop(1, "#ffac5c");
  p.fillStyle = gradient;
  p.fillRect(0, 0, w, h);
  const sunX = w * 0.762,
    sunY = h * (w < h * 1.25 ? 0.5 : 0.37),
    r = Math.min(w * 0.157, h * (w < h * 1.25 ? 0.145 : 0.25));
  const glare = p.createRadialGradient(sunX, sunY, 0, sunX, sunY, 2 * r);
  glare.addColorStop(0.48, "#ffe171aa");
  glare.addColorStop(1, "#ff781600");
  p.fillStyle = glare;
  p.fillRect(0, 0, w, h);
  p.fillStyle = "#ffdfa0";
  p.beginPath();
  p.arc(sunX, sunY, r, 0, Math.PI * 2);
  p.fill();
  for (let i = 0; i < 100; i++) {
    const x = w * random(i),
      y = h * (0.19 + 0.37 * random(i + 2));
    p.fillStyle = i % 3 ? "#ffbe771c" : "#ff663330";
    p.beginPath();
    p.moveTo(x - w * 0.14, y);
    p.lineTo(x, y - h * 0.006 * random(i + 4));
    p.lineTo(x + w * 0.13, y);
    p.fill();
  }
}
function road(p: Pen, w: number, h: number, shot: Shot) {
  const { camera, metres, speed } = shot;
  const side = camera === 1;
  const horizon = h * (side ? 0.66 : 0.54);
  p.save();
  if (side) {
    p.translate(0, h * 0.073);
    p.transform(1, (-0.118 * h) / w, 0, 1, 0, 0);
    p.fillStyle = "#21191b";
    p.fillRect(0, horizon - h * 0.062, w, h * 0.1);
    for (let i = 0; i < 9; i++) {
      p.fillStyle = i % 2 ? "#120f12" : "#7c4537";
      p.fillRect(0, horizon - h * 0.06 + i * h * 0.006, w, h * 0.002);
    }
    for (let i = -1; i < 12; i++) {
      const x = (i + ((metres / 20) % 1)) * w * 0.095;
      p.fillStyle = "#ff5b2b";
      p.fillRect(x, horizon - h * 0.019, w * 0.07, h * 0.008);
      p.fillStyle = "#191414";
      p.fillRect(x, horizon - h * 0.147, w * 0.004, h * 0.09);
    }
    p.fillStyle = "#171315";
    p.fillRect(0, horizon - h * 0.133, w, 2);
  }
  const asphalt = p.createLinearGradient(0, horizon, 0, h);
  asphalt.addColorStop(0, "#935343");
  asphalt.addColorStop(0.11, "#462d2a");
  asphalt.addColorStop(0.39, "#231e21");
  asphalt.addColorStop(1, "#0c0b0e");
  p.fillStyle = asphalt;
  p.fillRect(0, horizon, w, h);
  if (side) {
    for (let i = 1; i <= 420; i++) {
      const d = random(i);
      p.fillStyle = i % 3 ? "#08070c44" : "#fac9a42e";
      p.fillRect(
        w * (((random(i + 8) + metres * d * 0.009) % 1.5) - 0.5),
        horizon + d * h * 0.39,
        w * random(i + 10) * speed * 0.0014,
        d * h * 0.003,
      );
    }
    p.fillStyle = "#ffbb88";
    p.fillRect(0, h * 0.704, w, h * 0.005);
    p.fillStyle = "#ff3d11";
    p.fillRect(0, h * 0.855, w, h * 0.049);
    for (let i = -1; i < 6; i++) {
      const x = w * (i + ((metres / 8) % 1)) * 0.235;
      p.fillStyle = "#ffc793";
      p.beginPath();
      p.moveTo(x, h * 0.855);
      p.lineTo(x + w * 0.113, h * 0.855);
      p.lineTo(x + w * 0.03, h * 0.904);
      p.lineTo(x - w * 0.115, h * 0.904);
      p.fill();
    }
  } else {
    const bend = Math.sin(metres / 136) * 0.23 + Math.sin(metres / 54) * 0.1;
    const centreAt = (z: number) => w * (0.5 + bend * (1 - z) ** 3);
    for (let y = 0; y < h * 0.47; y++) {
      const z = y / (0.47 * h);
      const centre = centreAt(z),
        span = z * w * 0.86;
      const stripe = (metres + 9 / (z + 0.001)) % 10;
      for (const direction of [-1, 1]) {
        p.fillStyle = "#29151a";
        p.fillRect(centre + direction * span, horizon + y, direction * w, 2);
        p.fillStyle = stripe > 5 ? "#ff391a" : "#ffddbd";
        p.fillRect(
          centre + direction * span,
          horizon + y,
          direction * span * 0.17,
          3,
        );
        p.fillStyle = "#ffdab4";
        p.fillRect(
          centre + direction * span * 0.97,
          horizon + y,
          direction * span * 0.018,
          3,
        );
        if (stripe < 5)
          p.fillRect(
            centre + direction * span * 0.74,
            horizon + y,
            direction * span * 0.012,
            3,
          );
      }
    }
    // Project rails and direction boards from far to near along both shoulders.
    for (const direction of [-1, 1]) {
      const edge = (z: number) => centreAt(z) + direction * w * z * 1.24;
      for (let i = 80; i > 0; i--) {
        const a = (i - 1) / 80,
          b = i / 80;
        p.fillStyle = "#25181a";
        p.beginPath();
        p.moveTo(edge(a), horizon + h * a * 0.27);
        p.lineTo(edge(b), horizon + h * b * 0.27);
        p.lineTo(edge(b), horizon + h * b * 0.47);
        p.lineTo(edge(a), horizon + h * a * 0.47);
        p.fill();
      }
      for (const band of [0.27, 0.31, 0.37, 0.43]) {
        p.beginPath();
        for (let i = 0; i <= 80; i++) {
          const z = i / 80;
          p.lineTo(edge(z), horizon + h * z * band);
        }
        p.strokeStyle = band === 0.27 ? "#ff8b4c" : "#854136";
        p.lineWidth = band === 0.27 ? 3 : 1;
        p.stroke();
      }
      for (let i = 14; i > 0; i--) {
        const z = 9 / (i * 24 - (metres % 24));
        if (z > 0.85) continue;
        p.save();
        p.translate(edge(z), horizon + h * z * 0.27);
        const unit = Math.min(w * 0.23, h * 0.34) * z;
        p.scale(-direction * unit, unit);
        p.fillStyle = "#0b0b10";
        p.fillRect(-0.04, -0.52, 0.08, 0.55);
        p.fillRect(-0.6, -1.36, 1.1, 1.1);
        p.fillStyle = "#ff5420";
        p.beginPath();
        p.moveTo(-0.45, -1.27);
        p.lineTo(-0.04, -1.27);
        p.lineTo(0.39, -0.81);
        p.lineTo(-0.04, -0.35);
        p.lineTo(-0.45, -0.35);
        p.lineTo(-0.03, -0.81);
        p.fill();
        p.restore();
      }
    }
    for (let i = 1; i < 60; i++) {
      const z = (metres / 75 + random(i)) % 1;

      const d = (random(i + 7) - 0.5) * 2;
      p.beginPath();
      p.moveTo(w * (0.5 + d * z), horizon + z * h * 0.42);
      const end = z + (z * z * speed) / 1800;
      p.lineTo(w * (0.5 + d * end), horizon + end * h * 0.42);
      p.strokeStyle = "#ffcca044";
      p.stroke();
    }
  }
  p.restore();
}
function draw(p: Pen, layer: HTMLCanvasElement, shot: Shot) {
  const { width: w, height: h } = p.canvas;
  sky(p, w, h);
  p.drawImage(layer, -w * (1 - ((shot.metres / 1180) % 1)), 0);
  road(p, w, h, shot);
}

export function Scene({ shot, motion }: { shot: Shot; motion: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const current = useRef(shot);
  const painter = useRef<() => void>(() => {});
  useEffect(() => {
    const surface = canvas.current;
    if (!surface || !window.CanvasRenderingContext2D) return;
    const pen = surface.getContext("2d");
    if (!pen) return;
    function resize() {
      if (!surface || !pen) return;
      const ratio = Math.min(
        2,
        window.devicePixelRatio || 1,
        1920 / (surface.clientWidth || 1),
      );
      surface.width = Math.round(surface.clientWidth * ratio);
      surface.height = Math.round(surface.clientHeight * ratio);
      if (!surface.width || !surface.height) return;
      const layer = mountains(surface.width, surface.height);
      if (layer) {
        painter.current = () => draw(pen, layer, current.current);
        painter.current();
      }
    }
    resize();
    const observer = window.ResizeObserver
      ? new ResizeObserver(resize)
      : undefined;
    observer?.observe(surface);
    window.addEventListener("resize", resize);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", resize);
      painter.current = () => {};
    };
  }, []);
  useEffect(() => {
    current.current = shot;
    painter.current();
  }, [shot]);
  const side = !motion || shot.camera === 1;
  return (
    <div aria-hidden="true" className="redline-scene">
      <canvas ref={canvas} />
      {side ? (
        <div
          className="redline-profile"
          style={{
            transform: motion
              ? `translateX(${(shot.speed - 247) * 0.018}%) scale(${1 + (shot.speed - 247) * 0.00045})`
              : "none",
          }}
        >
          <Car />
        </div>
      ) : shot.camera === 2 ? (
        <svg className="redline-rear" viewBox="0 0 540 240">
          <ellipse cx="270" cy="218" rx="270" ry="20" />
          <path
            d="M25 200 20 102 89 81 152 19 Q270 -4 388 19 L451 81 520 102 515 200 469 215H71Z"
            fill="#f32d0e"
            stroke="#601d10"
            strokeWidth="5"
          />
          <path
            d="M124 74 161 25 Q270 5 379 25 L416 74Z M27 129H513V218H27Z"
            fill="#161319"
          />
          <path
            d="M0 28H540V55H344V105H324V55H216V105H196V55H0Z"
            fill="#08070b"
          />
          <path d="M5 31H535" stroke="#e65228" strokeWidth="4" />
          <text
            x="270"
            y="48"
            textAnchor="middle"
            fill="ivory"
            fontWeight="900"
            letterSpacing="12"
            fontSize="18"
          >
            VECTOR
          </text>
          <path d="M24 101H516L500 153H40Z" fill="#280c0c" />
          <path
            d="M36 116H504L480 139H374M166 139H60L36 116"
            stroke="#ff2500"
            strokeWidth="11"
            fill="none"
            style={{ filter: "drop-shadow(0 0 7px red)" }}
          />
          <path d="M36 116H504" stroke="#ffae67" strokeWidth="3" />
          <path
            d="M17 170H523L467 212H73Z"
            fill="#08070c"
            stroke="#c7300c"
            strokeWidth="6"
          />
          {[89, 123, 417, 451].map((x) => (
            <circle
              key={x}
              cx={x}
              cy="188"
              r="12"
              stroke="#735e53"
              strokeWidth="4"
            />
          ))}
          <text
            x="270"
            y="197"
            textAnchor="middle"
            fill="ivory"
            fontSize="26"
            fontWeight="900"
          >
            06
          </text>
        </svg>
      ) : (
        <svg
          className="redline-hood"
          viewBox="0 0 1000 160"
          preserveAspectRatio="none"
        >
          <path
            d="M0 25Q84 0 210 63Q500 30 790 63Q916 0 1000 25V160H0Z"
            fill="#e3240a"
          />
          <path
            d="M0 45 237 104 0 89 M1000 45 763 104 1000 89 M460 50H540L605 160H395Z"
            fill="#101013"
          />
          <path
            d="M434 55 353 160M566 55 647 160"
            stroke="#fff2de"
            strokeWidth="20"
          />
        </svg>
      )}
      <svg className="redline-noise" width="100%" height="100%">
        <filter id="redline-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".7"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#redline-grain)" />
      </svg>
    </div>
  );
}
