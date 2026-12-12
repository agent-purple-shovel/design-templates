import { useEffect, useRef, useState } from "react";
import { createMetal, type View } from "./metal";

type Props = View & { paused: boolean; light: { current: number[] } };

function Illustration({ angle, left, right }: View) {
  const a = (angle * Math.PI) / 180;
  const back = Math.cos(a) < 0;
  const rx = Math.abs(Math.cos(a));
  const shade = (metal: number[], level: number) =>
    "rgb(" + metal.map((c) => Math.round(c * level)).join(",") + ")";
  return (
    <svg viewBox="-105 -105 210 210" width="100%" aria-hidden="true">
      <defs>
        {[left, right].map((colour, index) => (
          <linearGradient
            data-liquid-metal={index}
            key={index}
            id={"liquid-metal-shell" + index}
            x2=".25"
            y2="1"
          >
            {[85, 244, 160, 255, 68, 22, 231, 171, 58, 207].map((level, i) => (
              <stop key={i} offset={i / 9} stopColor={shade(colour, level)} />
            ))}
          </linearGradient>
        ))}
        <clipPath id="liquid-metal-half">
          <rect width="100" height="200" y="-100" />
        </clipPath>
        <clipPath id="liquid-metal-ball">
          <circle r="100" />
        </clipPath>
        <radialGradient id="liquid-metal-driver">
          <stop stopColor="#aaa" />
          <stop offset=".24" stopColor="#101010" />
          <stop offset=".43" stopColor="#404247" />
          <stop offset=".49" stopColor="#111" />
          <stop offset=".55" stopColor="#444" />
          <stop offset=".61" stopColor="#161616" />
          <stop offset=".95" stopColor="#303034" />
          <stop offset="1" stopColor="#000" />
        </radialGradient>
        <pattern
          id="liquid-metal-mesh"
          width="3"
          height="3"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="1.5" cy="1.5" r="1" />
        </pattern>
      </defs>
      <circle r="100" fill="url(#liquid-metal-shell0)" />
      <circle
        r="100"
        clipPath="url(#liquid-metal-half)"
        fill="url(#liquid-metal-shell1)"
      />
      <g clipPath="url(#liquid-metal-ball)">
        <g
          transform={`translate(${Math.sin(a) * (back ? -92 : 69)} -6) scale(${rx} 1)`}
        >
          <circle
            r={back ? 37 : 71}
            fill={back ? "#26262a" : "url(#liquid-metal-driver)"}
            stroke="#bebebe"
            strokeWidth="3"
          />
          <circle r={back ? 36 : 69} fill="url(#liquid-metal-mesh)" />
          <circle
            r={back ? 3 : 13}
            fill={back ? "coral" : "url(#liquid-metal-shell0)"}
          />
        </g>
      </g>
    </svg>
  );
}

export function Speaker({ paused, light, ...view }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [lost, setLost] = useState(false);
  const paint = useRef<() => void>(() => {});
  const state = useRef(view);
  const clock = useRef(0);
  const position = useRef([0, 0]);
  useEffect(() => {
    state.current = view;
    paint.current();
  }, [view.angle, view.left, view.right]);
  useEffect(() => {
    const node = canvas.current!;
    const lose = (e: Event) => {
      e.preventDefault();
      setLost(true);
      setReady(false);
    };
    const restore = () => setLost(false);
    node.addEventListener("webglcontextlost", lose);
    node.addEventListener("webglcontextrestored", restore);
    return () => {
      node.removeEventListener("webglcontextlost", lose);
      node.removeEventListener("webglcontextrestored", restore);
    };
  }, []);
  useEffect(() => {
    const node = canvas.current!;
    const renderer =
      !lost && window.WebGL2RenderingContext ? createMetal(node) : null;
    setReady(!!renderer);
    function draw() {
      const [x, y] = position.current;
      if (renderer) {
        const width = Math.max(
          1,
          Math.min(
            1500,
            Math.round(
              node.clientWidth * Math.max(1.65, window.devicePixelRatio),
            ),
          ),
        );
        renderer.draw(state.current, clock.current, x, y, width);
      } else {
        const tilt = 12 * Math.sin(clock.current) + x * 22;
        node.parentElement
          ?.querySelectorAll("[data-liquid-metal]")
          .forEach((g) =>
            g.setAttribute("gradientTransform", `rotate(${tilt} .5 .5)`),
          );
      }
    }
    paint.current = draw;
    draw();
    const resize = renderer ? new ResizeObserver(draw) : null;
    resize?.observe(node);
    return () => {
      resize?.disconnect();
      renderer?.dispose();
      paint.current = () => {};
    };
  }, [lost]);
  useEffect(() => {
    if (paused) return;
    let frame = 0,
      prev = 0;
    function tick(now: number) {
      if (now - prev >= 32) {
        clock.current += Math.min(64, now - prev) * 0.00062;
        prev = now;
        for (let i = 0; i < 2; i++)
          position.current[i] +=
            (light.current[i] - position.current[i]) * 0.14;
        paint.current();
      }
      frame = window.requestAnimationFrame(tick);
    }
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [light, paused]);
  return (
    <>
      {!ready && <Illustration {...view} />}
      <canvas ref={canvas} aria-hidden="true" hidden={!ready} />
    </>
  );
}
