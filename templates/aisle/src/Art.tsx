import { Sculpture } from "./Sculpture";
import { useId } from "react";
import type { Product, Variant } from "./collection";

// Mix the finish towards warm studio light or shadow.
function tint(hex: string, amount: number) {
  const target = amount > 0 ? [255, 253, 245] : [20, 10, 5];
  return (
    "rgb(" +
    target
      .map((end, i) => {
        const c = parseInt(hex.slice(i * 2 + 1, i * 2 + 3), 16);
        return Math.round(c + (end - c) * Math.abs(amount));
      })
      .join(",") +
    ")"
  );
}
export function Art({
  product,
  variant,
}: {
  product: Product;
  variant: Variant;
}) {
  const prefix = "aisle-" + useId();
  const id = (key: string) => prefix + key;
  const paint = (key: string) => "url(#" + id(key) + ")";
  const { shape, background } = product;
  const colour = variant.colour;
  const tone = (v: number) => tint(colour, v);
  function stops(values: number[], base = colour) {
    return values.map((value, i) => (
      <stop
        key={i}
        offset={i / (values.length - 1)}
        stopColor={tint(base, value)}
      />
    ));
  }
  function linear(
    key: string,
    values: number[],
    vertical = false,
    base = colour,
  ) {
    return (
      <linearGradient
        key={key}
        id={id(key)}
        x2={vertical ? 0 : 1}
        y2={vertical ? 1 : 0}
      >
        {stops(values, base)}
      </linearGradient>
    );
  }
  const metal = [
    -0.44, -0.16, 0.09, 0.23, 0.07, 0, -0.16, -0.42, -0.69, -0.78, -0.74, -0.56,
    -0.46,
  ];
  const rock = product.material === "Travertine";
  const floor = 350;
  function shadow(x: number, w: number, h: number) {
    return (
      <>
        <ellipse
          cx={x + w * 0.58}
          cy={floor - 6}
          rx={w * 1.36}
          ry={h * 1.55}
          fill="#462d19"
          opacity=".32"
          filter={paint("soft")}
        />
        <ellipse
          cx={x + w * 0.23}
          cy={floor}
          rx={w * 1.13}
          ry={h}
          fill="#3b2112"
          opacity=".52"
          filter={paint("blur")}
        />
        <ellipse
          cx={x}
          cy={floor - 1}
          rx={w}
          ry={h * 0.77}
          fill="#291509"
          opacity=".88"
          filter={paint("small")}
        />
      </>
    );
  }
  const width: Record<string, number> = {
    dome: 48,
    bowl: 65,
    arch: 144,
    blocks: 145,
    jug: 74,
  };
  return (
    <div className="aisle-art" aria-hidden="true">
      <svg width="100%" height="100%">
        <defs>
          {linear(
            "body",
            [-0.15, 0.12, 0.27, 0.2, 0, -0.27, -0.47, -0.6, -0.48],
          )}
          {linear("metal", metal)}
          {linear("brass", metal, false, "#b39052")}
          {linear("lip", [0.28, 0.72, 0.48, 0.16])}
          {linear("inside", [-0.94, -0.85, -0.64, -0.31])}
          {linear("concave", [-0.51, -0.26, 0.01, 0.35])}
          {linear(
            "glass",
            [
              -0.8, -0.12, 0.54, 0.24, 0.46, 0.53, 0.52, 0.38, -0.32, 0.12,
              -0.83,
            ],
          )}

          {linear("rib", [-0.77, 0.25, 0.06, -0.25, -0.65])}
          <linearGradient id={id("under")} x2="0" y2="1">
            <stop stopColor="#170900" stopOpacity=".94" />
            <stop offset=".53" stopColor="#2d180f" stopOpacity=".22" />
            <stop offset="1" stopColor="#492611" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={id("mask")} x2="0" y2="1">
            <stop stopColor="white" />
            <stop offset="1" />
          </linearGradient>
          <mask id={id("fade")}>
            <rect x="130" y="60" width="140" height="50" fill={paint("mask")} />
          </mask>
          <radialGradient id={id("studio")} cx=".21" cy=".85" r="1.06">
            {stops([0.52, 0.35, 0.18, 0, -0.05], background)}
          </radialGradient>
          <radialGradient id={id("round")} cx=".25" cy=".32" r=".8">
            {stops([0.62, 0.42, 0.25, 0.07, -0.13, -0.36, -0.55, -0.4])}
          </radialGradient>
          <radialGradient id={id("opal")} cx=".29" cy=".28" r=".76">
            {stops([1, 0.92, 0.76, 0.41, -0.07, 0.18], "#dbccb1")}
          </radialGradient>
          <radialGradient id={id("oak")} cx=".28" cy=".48" r=".75">
            {stops([0.32, 0.03, -0.36, -0.78, -0.6], "#9c6338")}
          </radialGradient>
          <radialGradient id={id("woodShade")} cx=".23" cy=".4" r=".75">
            <stop stopColor="#fff4de" stopOpacity=".09" />
            <stop offset=".72" stopColor="#150700" stopOpacity=".61" />
            <stop offset=".9" stopColor="#150700" stopOpacity=".71" />
            <stop offset="1" stopColor="#291102" stopOpacity=".46" />
          </radialGradient>
          <radialGradient id={id("stone")} cx=".25" cy=".1" r=".79">
            {stops([0.57, 0.35, 0.13, -0.18, -0.42, -0.61])}
          </radialGradient>
          <radialGradient id={id("gloss")} cx=".29" cy=".48" r=".72">
            {stops([0.34, 0.14, 0.035, 0, -0.25, -0.55, -0.79, -0.54])}
          </radialGradient>
          <radialGradient id={id("hole")} cx=".60" cy=".48" r=".39">
            <stop stopColor={tone(-0.76)} />
            <stop offset=".52" stopColor={tone(-0.69)} />
            <stop offset=".76" stopColor={tone(-0.24)} stopOpacity=".54" />
            <stop offset="1" stopColor={colour} stopOpacity="0" />
          </radialGradient>
          {["small", "blur", "soft"].map((k, i) => (
            <filter
              key={k}
              id={id(k)}
              x="-80%"
              y="-200%"
              width="260%"
              height="500%"
            >
              <feGaussianBlur stdDeviation={[1.3, 4, 13][i]} />
            </filter>
          ))}
          <filter id={id("texture")} colorInterpolationFilters="sRGB">
            <feTurbulence
              type="fractalNoise"
              baseFrequency={
                rock ? "0.099 0.39" : shape === "flute" ? "0.7 0.09" : ".51"
              }
              numOctaves="3"
              seed="4"
            />
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncR type="linear" slope="3" intercept="-1" />
              <feFuncG type="linear" slope="3" intercept="-1" />
              <feFuncB type="linear" slope="3" intercept="-1" />
              <feFuncA type="linear" slope="1" intercept=".5" />
            </feComponentTransfer>
            <feComposite in2="SourceGraphic" operator="in" />
          </filter>
          <filter id={id("grain")}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency=".72"
              numOctaves="2"
            />
          </filter>
          <g id={id("piece")}>
            <Sculpture shape={shape} id={id} paint={paint} tone={tone} />
          </g>
        </defs>
        <rect width="100%" height="100%" fill={paint("studio")} />
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 400 440"
          overflow="visible"
        >
          <path
            d="M170 351Q232 271 660 282V363L245 358Z"
            fill="#5d4633"
            opacity=".21"
            filter={paint("soft")}
          />
          {shadow(200, width[shape] ?? 56, 12)}
          <use href={"#" + id("piece")} />
          <use
            href={"#" + id("piece")}
            filter={paint("texture")}
            opacity={
              rock
                ? 0.24
                : ["dome", "jug", "orb"].includes(shape)
                  ? 0.032
                  : 0.095
            }
            style={{ mixBlendMode: "multiply" }}
          />
        </svg>
        <rect
          width="100%"
          height="100%"
          filter={paint("grain")}
          opacity=".17"
          style={{ mixBlendMode: "multiply" }}
        />
      </svg>
    </div>
  );
}
