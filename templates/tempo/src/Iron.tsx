import React, { useId } from "react";
export function Mark() {
  return (
    <svg width="38" height="30" viewBox="0 0 42 32" aria-hidden="true">
      <path
        fill="currentColor"
        d="M8 2H42L38 10H26L15 31H6L17 10H4ZM3 14H11L7 22H0Z"
      />
    </svg>
  );
}

export default function Iron() {
  const id = "tempo-" + useId().replace(/[^a-z0-9]/gi, "");
  const paint = (name: string) => "url(#" + id + name + ")";
  const gradients = {
    steel: [
      "#e2edb4",
      "#60645b",
      "#191a19",
      "#83897e",
      "#242624",
      "#101110",
      "#090909",
      "#212222",
      "#050706",
      "#41443d",
    ],
    grip: [
      "#878b7a",
      "#222",
      "#f8fff4",
      "#858883",
      "#292a29",
      "#111",
      "#555",
      "#111",
    ],
    rim: ["#f1f4ce", "#40433d", "#767971", "#181a1a", "#030504", "#44483b"],
    rubber: ["#363937", "#111312", "#282a27", "#090a09", "#141614"],
  };
  function disc(x: number, r: number, w: number) {
    return (
      <g transform={`translate(${x} 0) scale(.72 1)`}>
        <path
          d={`M0 -${r}h${w}a${r} ${r} 0 0 1 0 ${2 * r}H0Z`}
          fill={paint("steel")}
          stroke="#090b0a"
          strokeWidth="3"
        />
        <circle
          r={r}
          fill={paint("rubber")}
          stroke={paint("rim")}
          strokeWidth="4"
        />
        <circle r={r - 6} stroke="#000" fill="none" strokeWidth="2" />
      </g>
    );
  }
  return (
    <svg className="tempo-iron" viewBox="0 0 500 320" aria-hidden="true">
      <defs>
        {Object.entries(gradients).map(([key, colours]) => (
          <linearGradient
            key={key}
            id={id + key}
            x2={key === "rim" || key === "rubber" ? ".66" : "0"}
            y2="1"
          >
            {colours.map((colour, i) => (
              <stop
                key={i}
                offset={i / (colours.length - 1)}
                stopColor={colour}
              />
            ))}
          </linearGradient>
        ))}
        <pattern
          id={id + "mesh"}
          patternUnits="userSpaceOnUse"
          width="5"
          height="5"
        >
          <path d="M0 0L5 5M5 0L0 5" stroke="#000" opacity=".75" />
        </pattern>
        <filter id={id + "grain"}>
          <feTurbulence
            baseFrequency=".63"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <g transform="translate(158 232) rotate(-32)">
        {disc(387, 111, 32)}
        {disc(351, 129, 48)}
        {disc(320, 133, 42)}
        {disc(300, 62, 35)}
        <rect x="50" y="-24" width="256" height="48" fill={paint("grip")} />
        <rect x="108" y="-24" width="173" height="48" fill={paint("mesh")} />
        {[112, 119, 270, 277, 286].map((x) => (
          <ellipse
            key={x}
            cx={x}
            rx="4"
            ry="24"
            fill={paint("grip")}
            stroke="#171814"
          />
        ))}
        {disc(82, 67, 24)}
        {disc(61, 133, 37)}
        {disc(22, 134, 51)}
        {disc(0, 120, 26)}
        <g
          transform="scale(.72 1) rotate(32)"
          textAnchor="middle"
          fill="#ccff32"
          fontFamily="Arial,sans-serif"
          fontWeight="1000"
        >
          <circle r="107" stroke="#050605" strokeWidth="5" fill="none" />
          <circle
            r="103"
            stroke="currentColor"
            strokeWidth="1.3"
            opacity=".2"
            fill="none"
          />
          <circle
            r="94"
            fill="none"
            stroke="#cbff34"
            strokeWidth="6"
            strokeDasharray="118 177.31"
            transform="rotate(-36)"
          />
          <circle
            r="90"
            fill="none"
            stroke="#131512"
            strokeWidth="14"
            strokeDasharray="2 7"
            transform="rotate(-36)"
          />
          <text y="-58" fontSize="23" letterSpacing="1" fontStyle="italic">
            TEMPO
          </text>
          <circle r="52" fill={paint("rim")} />
          <circle r="50" fill="#0c0d0d" />
          <circle r="41" fill={paint("rubber")} />
          <g transform="translate(-25 -19) scale(1.3)" color="#cbff34">
            <Mark />
          </g>
          <text y="86" fontSize="34" letterSpacing="-2">
            25
            <tspan fontSize="16" letterSpacing="0">
              {" "}
              KG
            </tspan>
          </text>
        </g>
      </g>
      <rect
        width="100%"
        height="100%"
        filter={paint("grain")}
        opacity=".14"
        style={{ mixBlendMode: "screen" }}
      />
    </svg>
  );
}
