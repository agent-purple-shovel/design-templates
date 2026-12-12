import React, { useId } from "react";
import { height, width } from "./model";

const series = (n: number) => Array.from({ length: n }, (_, i) => i);
const random = (n: number) => Math.abs(Math.sin(n * 275.3) * 134.71) % 1;

export function Room({
  floor,
  dimensions,
}: {
  floor: number;
  dimensions: boolean;
}) {
  const id = "dwell-" + useId();
  const ref = (key: string) => "url(#" + id + key + ")";
  return (
    <>
      <svg className="dwell-shell" viewBox="0 0 640 440" aria-hidden="true">
        <defs>
          <filter id={id + "grain"}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency=".018 .37"
              numOctaves="3"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <pattern
            id={id + "tiles"}
            patternUnits="userSpaceOnUse"
            width="42"
            height="42"
          >
            <rect
              width="42"
              height="42"
              fill="#be704e"
              stroke="#f5cfa7"
              strokeWidth="2"
            />
          </pattern>
          <clipPath id={id + "bounds"}>
            <rect width="640" height="440" />
          </clipPath>
        </defs>
        <g clipPath={ref("bounds")}>
          {floor === 2 ? (
            <rect width="640" height="440" fill={ref("tiles")} />
          ) : (
            <>
              <rect
                width="640"
                height="440"
                fill={floor ? "#906345" : "#e7b87e"}
              />
              {series(23).map((i) => (
                <g
                  key={i}
                  transform={`translate(${-random(i) * 178} ${i * 20})`}
                >
                  {series(5).map((j) => (
                    <g key={j} transform={`translate(${j * 180} 0)`}>
                      <rect
                        width="180"
                        height="20"
                        fill={j % 2 ? "#fff6da" : "#9d552e"}
                        fillOpacity={random(i * 10 + j) * 0.32}
                        stroke="#643b2066"
                        strokeWidth=".7"
                      />
                      <path d="M0 1H180" stroke="#fff1c777" strokeWidth=".7" />
                      <path
                        d={`M0 10Q42 ${random(i + j) * 18} 80 10T180 7M0 16Q90 12 180 17`}
                        fill="none"
                        stroke="#773d191f"
                        strokeWidth=".6"
                      />
                    </g>
                  ))}
                </g>
              ))}
            </>
          )}
          <rect
            width={width}
            height={height}
            filter={ref("grain")}
            opacity=".52"
            style={{ mixBlendMode: "multiply" }}
          />
        </g>
        <g fill="#38332c" stroke="#27231d">
          <path d="M-12-12H640V0H-12ZM-12 0H0V440H-12ZM640-12H652V452H640ZM-12 440H36V452H-12ZM129 440H640V452H129Z" />
          <path d="M36 440V348H40V440Z" fill="#fff4de" />
          <path
            d="M40 348A92 92 0 0 1 129 440"
            strokeDasharray="4 2"
            fill="none"
          />
        </g>
        {[
          ["translate(118 -12)", 128],
          ["translate(378 -12)", 128],
          ["translate(-12 315) rotate(-90)", 172],
        ].map(([transform, size]) => (
          <g
            key={transform}
            transform={String(transform)}
            fill="#fffaf0"
            stroke="#524436"
            strokeWidth="1"
          >
            <rect width={size} height="12" />
            <rect y="5" height="2" width={size} />
            {[0, Number(size) / 2, Number(size) - 4].map((x) => (
              <rect key={x} x={x} width="4" height="12" />
            ))}
          </g>
        ))}
        {dimensions && (
          <g stroke="#807568" strokeWidth="1" fill="none">
            <path d="M-12 -28H652M-12-35V-21M652-35V-21M668-12V452M661-12H675M661 452H675" />
          </g>
        )}
      </svg>
      {dimensions && (
        <>
          <span className="dwell-length">6.40 m</span>
          <span className="dwell-width">4.40 m</span>
        </>
      )}
    </>
  );
}

export function Light() {
  const id = "dwell-" + useId();
  return (
    <svg viewBox="0 0 640 440" className="dwell-light" aria-hidden="true">
      <defs>
        <filter id={id}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".78"
            numOctaves="3"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>
      <rect width="640" height="440" filter={`url(#${id})`} opacity=".31" />
      <path
        d="M0 144l257 134v77L0 224ZM0 233l257 133v77L0 311ZM119 0l116 170h58L178 0ZM186 0l116 170h58L245 0ZM380 0l110 157h55L438 0ZM446 0l108 157h60L506 0Z"
        fill="#fff3ca"
        opacity=".44"
        style={{ filter: "blur(4px)" }}
      />
    </svg>
  );
}
