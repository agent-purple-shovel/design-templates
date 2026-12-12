import { useId } from "react";
import { Yard } from "./Yard";
import { Garden, Tree, Stall } from "./Garden";

import { paper, blue, green, red, range } from "./ink";
function Tower({ garden, hatch }: { garden: boolean; hatch: string }) {
  const ink = garden ? green : blue;
  return (
    <g transform="translate(720 0)" stroke={ink} strokeWidth="2" fill={paper}>
      <path d="M0 0V64 M-45 106L0 28L45 106Z" fill={garden ? red : hatch} />
      <path
        d="M-19 105L0 28L19 105 M-34 89H34 M-25 73H25 M-15 56H15"
        fill="none"
      />
      <circle cy="24" r="4" fill={ink} />
      <path d="M-40 110H40V336H-40Z" />
      <path d="M-38 175H38V330H-38Z" fill={garden ? "#ed9460" : hatch} />
      {[-31, 31].map((x) => (
        <path key={x} d={"M" + x + " 113v218"} strokeWidth="6" />
      ))}
      {[105, 112, 176, 183, 244].map((y) => (
        <rect key={y} x="-46" y={y} width="92" height="5" />
      ))}
      {[-16, 0, 16].map((x) => (
        <path
          key={x}
          transform={"translate(" + x + " 0)"}
          d="M-4 229V202Q0 191 4 202V229Z"
          fill={ink}
        />
      ))}
      <circle cy="145" r="28" />
      <circle cy="145" r="24" />
      {range(12).map((i) => (
        <path key={i} transform={"rotate(" + i * 30 + " 0 145)"} d="M0 122v4" />
      ))}
      <path d="M-12 136L0 145L15 131" fill="none" strokeWidth="3" />
      <circle cy="145" r="2" />
    </g>
  );
}
function Viaduct({ garden, hatch }: { garden: boolean; hatch: string }) {
  const ink = garden ? green : blue;
  return (
    <g stroke={ink} strokeWidth="2">
      {range(10).map((i) => (
        <g key={i} transform={"translate(" + (i * 160 - 80) + " 0)"}>
          <path d="M0 207h160v158H0Z" fill={garden ? "#e68049" : paper} />
          <path d="M0 212h160v146H0Z" fill={hatch} />
          <path
            d="M7 360V303a73 73 0 0 1 146 0v57"
            fill={garden ? "#ffbd72" : paper}
          />
          <path
            d="M17 360V304a63 63 0 0 1 126 0v56"
            fill={garden ? green : hatch}
          />
          {range(17).map((j) => (
            <path
              key={j}
              d="M80 230v10"
              transform={"rotate(" + (j - 8) * 10 + " 80 303)"}
            />
          ))}
          <path d="M0 225h160M0 303h20m120 0h20M0 309h20m120 0h20M0 215h160M0 206h160M0 201h160M0 185h160M0 192h160" />
          {range(10).map((j) => (
            <path key={j} d={"M" + j * 16 + " 183v20"} />
          ))}
        </g>
      ))}
    </g>
  );
}
export function Print({ garden = false }: { garden?: boolean }) {
  const id = useId(),
    ink = garden ? green : blue,
    hatch = "url(#" + id + ")";
  return (
    <svg
      className="absolute inset-0 size-full"
      viewBox="0 0 1440 480"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse">
          <path
            d="M0 6L6 0"
            stroke={ink}
            opacity=".63"
            strokeWidth={garden ? 2 : 1}
          />
        </pattern>
      </defs>
      {garden && <circle cx="1055" cy="108" r="69" fill={red} />}
      {!garden && (
        <g stroke={blue} opacity=".23" strokeWidth=".8">
          {range(45).map((i) => (
            <path key={i} d={"M" + i * 32 + " " + (i % 4 ? 68 : 12) + "V480"} />
          ))}
          {range(13).map((i) => (
            <path key={i} d={"M0 " + (i * 32 + 72) + "h1440"} />
          ))}
        </g>
      )}
      <g stroke={ink} strokeWidth="2" fill="none">
        {[
          [558, 84],
          [581, 62],
          [520, 72],
          [948, 105],
          [981, 74],
          [909, 91],
        ].map(([x, y]) => (
          <path key={x} d={"M" + x + " " + y + "q10 0 15 7q4-8 13-10"} />
        ))}
      </g>
      <g
        fill={garden ? "#a9b685" : paper}
        stroke={ink}
        opacity={garden ? 1 : 0.65}
      >
        {range(24).map((i) => (
          <g
            key={i}
            transform={
              "translate(" + 60 * i + " " + (140 + Math.sin(i * 15) * 27) + ")"
            }
          >
            <path d="M0 80V0h8v-5h6v5h35v-20h6v20h5v80" />
            {range(4).map((j) => (
              <path
                key={j}
                d={"M" + (7 + 13 * j) + " 9v8m0 7v8m0 7v8"}
                strokeWidth="5"
              />
            ))}
          </g>
        ))}
      </g>
      {garden && (
        <>
          <Tree x={515} y={236} scale={0.72} />
          <Tree x={1180} y={228} scale={0.62} />
        </>
      )}
      <Tower garden={garden} hatch={hatch} />
      <Viaduct garden={garden} hatch={hatch} />
      <path d="M0 355H1440V480H0Z" fill={garden ? "#fac579" : paper} />
      {garden ? (
        <>
          {range(9).map((i) => (
            <Stall key={i} x={160 * i} />
          ))}
          <Garden />
        </>
      ) : (
        <Yard hatch={hatch} />
      )}
    </svg>
  );
}
