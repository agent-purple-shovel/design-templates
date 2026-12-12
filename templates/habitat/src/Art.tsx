import { useId } from "react";

function repeat(n: number, draw: (i: number) => React.ReactNode) {
  return Array.from({ length: n }, (_, i) => <g key={i}>{draw(i)}</g>);
}

function glass(
  x: number,
  y: number,
  w: number,
  h: number,
  panes = 2,
  frame = "#faf1d8",
) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        width={w}
        height={h}
        fill="#29454a"
        stroke={frame}
        strokeWidth="5"
      />
      <path
        fill="#729295"
        d={`M2 3H${w - 2}V${h * 0.5}Q${w * 0.4} ${h * 0.4} 2 ${h * 0.75}Z`}
      />
      <path
        fill="#c1d4cc"
        opacity=".48"
        d={`M3 2h${w * 0.55}L3 ${h * 0.54}Z`}
      />
      <path
        fill="#e6c4a0"
        opacity=".68"
        d={`M${w * 0.78} 2h${w * 0.19}v${h - 4}h-${w * 0.25}Z`}
      />
      <path stroke={frame} strokeWidth="2" d={`M0 ${h * 0.32}h${w}`} />
      {repeat(panes - 1, (i) => (
        <path
          d={`M${(w * (i + 1)) / panes} 0v${h}`}
          stroke={frame}
          strokeWidth="3"
        />
      ))}
    </g>
  );
}

// Batch the canopy and flecks of sunlight by colour to keep the SVG small.
function foliage() {
  const layers = ["", "", "", "", ""];
  for (let i = 0; i < 72; i++) {
    const leaf = i >= 20;
    const j = leaf ? i - 20 : i;
    const a = j * 2.4;
    const x =
      Math.round(Math.cos(a) * Math.sqrt(j) * (leaf ? 5 : 6)) + (leaf ? 3 : 0);
    const y =
      Math.round(Math.sin(a) * Math.sqrt(j) * (leaf ? 4 : 6)) - (leaf ? 9 : 0);
    const rx = (leaf ? 2 : 14) + (j % 6);
    const ry = leaf ? 2 + (j % 4) : rx;
    const layer = leaf ? 2 + (j % 3) : j < 8 || Math.sin(a) > 0.25 ? 0 : 1;
    layers[layer] +=
      `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 -${rx * 2} 0Z`;
  }
  return layers;
}
const canopy = foliage();
function crown(x: number, y: number, r: number, tone: number) {
  const greens = [
    ["#214c40", "#427255", "#7d9957"],
    ["#41654b", "#829451", "#bac169"],
    ["#173f3a", "#2b6150", "#588455"],
    ["#795331", "#c07936", "#eca64c"],
  ][tone];
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 40})`}>
      {canopy.map((d, i) => (
        <path
          key={i}
          d={d}
          fill={greens[i < 2 ? i : i - 2]}
          opacity={i < 2 ? 1 : 0.65}
        />
      ))}{" "}
    </g>
  );
}

function tree(x: number, y: number, s: number, tone: number) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {crown(-7, -93, 55, tone)}
      <path
        fill="#574637"
        d="M-10 0L-2 -69L-38 -118L1 -83L13 -147L8 -93L43 -124L8 -77L3 -44L8 0Z"
      />
      <path fill="#a58561" d="M1 0L2 -70L5 -77L4 -41L8 0Z" />
      {crown(-31, -129, 34, tone)}
      {crown(34, -133, 39, tone)}
      {crown(3, -161, 40, tone)}
    </g>
  );
}

function Cottage({
  wall,
  roof,
  flip,
}: {
  wall: string;
  roof: string;
  flip: boolean;
}) {
  return (
    <g transform={flip ? "translate(480) scale(-1 1)" : undefined}>
      <path fill="#9b6c53" d="M302 83V28H326V84M118 91V41H138V91" />
      <path
        fill="none"
        stroke="#784635"
        strokeWidth="7"
        d="M298 28h32M115 40h26"
      />
      <rect x="91" y="98" width="301" height="126" fill={wall} />
      {repeat(19, (i) => (
        <path stroke="#49342a" opacity=".19" d={`M91 ${105 + i * 6}h301`} />
      ))}
      <path d="M60 109L138 45H338L414 109Z" fill={roof} />
      {repeat(41, (i) => (
        <path
          stroke="#fff4da"
          opacity=".26"
          d={`M${139 + i * 5} 46l${(i - 20) * 3.6} 62`}
        />
      ))}
      <path fill="#553f31" opacity=".36" d="M90 102H393V152L210 135L90 200Z" />
      <path
        fill="#286054"
        stroke="#fff3d9"
        strokeWidth="5"
        d="M237 141h39v80h-39z"
      />
      {glass(241, 144, 31, 19, 2)}
      <path
        fill="none"
        stroke="#164339"
        strokeWidth="3"
        d="M245 172h23v39h-23z"
      />
      <circle cx="267" cy="185" r="2.6" fill="#e7bb63" />
      {glass(305, 143, 56, 63)}
      <path fill={roof} d="M178 90H390Q394 108 414 120H172Z" />
      {repeat(27, (i) => (
        <path d={`M${200 + i * 7} 91l16 28`} stroke="#fae6c8" opacity=".4" />
      ))}
      <path d="M200 122H412" stroke="#fff3d9" strokeWidth="7" />
      {repeat(19, (i) => (
        <circle
          cx={206 + i * 10}
          cy={127}
          r="5"
          fill="none"
          stroke="#fff9e5"
          strokeWidth="3"
        />
      ))}
      {repeat(3, (i) => (
        <path
          transform={`translate(${211 + i * 90} 124)`}
          fill="#fff9e5"
          d="M-6 0H22Q4 5 4 23V97H-4V23Q-4 6 -26 0Z"
        />
      ))}
      <path fill={wall} d="M79 222V96L148 36L214 96V222Z" />
      <path
        d="M62 107L148 30L230 107"
        stroke={roof}
        strokeWidth="15"
        fill="none"
      />
      <path
        d="M62 111L148 34L231 111M92 93H203M148 13V97M114 73L148 93L181 73"
        stroke="#fff9e5"
        strokeWidth="6"
        fill="none"
      />
      <path fill="#765743" d="M126 109h44v5h-44z" />
      {glass(103, 128, 85, 79, 3)}
      <path d="M92 119H196L204 136H86Z" fill={roof} />
      <path stroke="#fff9e5" strokeWidth="5" d="M86 136h118M96 209H195" />
    </g>
  );
}

function Modern({
  wood,
  frame,
  flip,
}: {
  wood: string;
  frame: string;
  flip: boolean;
}) {
  return (
    <g transform={flip ? "translate(480) scale(-1 1)" : undefined}>
      <rect x="85" y="112" width="316" height="116" fill="#bda889" />
      <rect x="92" y="144" width="156" height="80" fill={frame} />
      {repeat(11, (i) => (
        <path d={`M92 ${151 + i * 7}h156`} stroke="#eed5ac" opacity=".24" />
      ))}
      <rect x="263" y="140" width="52" height="84" fill="#533e32" />
      <path stroke="#f6db97" strokeWidth="3" d="M304 168V191" />
      {glass(327, 143, 58, 70, 2, frame)}
      <path fill="#f9edd5" d="M57 38L283 23V135H57Z" />
      <path fill={wood} d="M72 49L273 37V122H72Z" />
      {repeat(39, (i) => (
        <path
          stroke="#523927"
          strokeWidth="2"
          opacity=".45"
          d={`M${75 + i * 5} ${49 - i * 0.28}V122`}
        />
      ))}
      {glass(94, 59, 140, 62, 4, frame)}
      <path fill={frame} d="M257 55L415 65V138H257Z" />
      {glass(269, 69, 126, 57, 3, frame)}
      <path fill="#1b302d" opacity=".32" d="M57 135H415L398 160H111Z" />
      <path stroke="#fff4df" strokeWidth="10" d="M54 132H416" />
      {repeat(46, (i) => (
        <path d={`M${66 + 5 * i} 95v34`} stroke={frame} strokeWidth="2" />
      ))}
      <path stroke={frame} strokeWidth="4" d="M63 95H293" />
      {repeat(8, (i) =>
        crown(307 + i * 13, 117 - (i % 3) * 4, 10 + (i % 4), 0),
      )}
    </g>
  );
}

function Brick({ brick, flip }: { brick: string; flip: boolean }) {
  return (
    <g transform={flip ? "translate(480) scale(-1 1)" : undefined}>
      <path fill="#604339" d="M65 114L115 44H350L420 115Z" />
      <path fill={brick} d="M78 217V91H219L314 25L398 91V217Z" />
      {repeat(18, (i) => (
        <path d={`M78 ${96 + i * 7}h320`} stroke="#fdd9aa" opacity=".44" />
      ))}
      <path fill="#733c31" d="M97 221V161a48 48 0 0 1 96 0v60Z" />
      <path
        stroke="#f4d6ab"
        strokeWidth="9"
        fill="none"
        d="M97 221V161a48 48 0 0 1 96 0v60M66 94H218L314 24L413 100"
      />
      <path fill="#263e39" d="M122 221V164a24 24 0 0 1 48 0v57Z" />
      <circle
        cx="312"
        cy="76"
        r="17"
        fill="#37494a"
        stroke="#f3d4ac"
        strokeWidth="6"
      />
      {repeat(3, (i) => glass(237 + i * 53, 119, 41, 76, 2))}
      <path stroke="#ffdfb2" strokeWidth="6" d="M227 110H391M229 201H390" />
    </g>
  );
}

function Flats({ wall }: { wall: string }) {
  return (
    <g>
      <rect x="68" y="21" width="336" height="203" fill={wall} />
      {repeat(3, (i) => (
        <g transform={`translate(0 ${24 + i * 68})`}>
          {glass(87, 3, 118, 58, 3, "#56483b")}
          {glass(262, 3, 124, 58, 4, "#56483b")}
          <path fill="#683d25" opacity=".28" d="M68 0h336L380 19H68Z" />
          <path
            fill="#fff1d9"
            d="M62 -6H407Q434 -6 431 8H48Q46 -6 62 -6M49 43H221V65H49ZM251 43H430V65H251Z"
          />
          {repeat(13, (j) =>
            crown(68 + j * 11, 44 - (j % 4) * 3, 8 + (j % 5), i % 3),
          )}
          <path stroke="#b99271" strokeWidth="3" d="M248 39H431" />
          {repeat(24, (j) => (
            <path
              d={`M${253 + j * 7} 40v21`}
              stroke="#af896c"
              strokeWidth="2"
            />
          ))}
        </g>
      ))}
    </g>
  );
}

export default function Art({ id }: { id: number }) {
  const uid = "habitat-" + useId();
  const sky = ["#90bfd3", "#a4c5c5", "#edbc91", "#8db6cc", "#f6c79c"][id % 5];
  const entrance = [257, 285, 146, 240, 195, 223, 240, 334, 223, 285][id];
  const autumn = id === 2 || id === 6;
  return (
    <svg className="habitat-art" viewBox="0 0 480 260" aria-hidden="true">
      <defs>
        <linearGradient id={uid + "sky"} x2="0" y2="1">
          <stop stopColor={sky} />
          <stop offset=".72" stopColor="#fff2ce" />
        </linearGradient>
        <filter id={uid + "grain"}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".52"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <rect width="480" height="260" fill={`url(#${uid}sky)`} />
      <path
        fill="#fff9e6"
        opacity=".8"
        d="M-12 64Q13 41 37 48Q59 14 101 48Q130 47 143 64ZM299 56Q316 43 335 45Q369 10 399 30Q424 21 452 56Z"
      />
      <path fill="#71876a" d="M0 104L480 86V260H0Z" />
      {tree(44, 204, 0.91, 1)}
      {tree(418, 210, 0.95, autumn ? 3 : 0)}
      {
        [
          <Cottage wall="#efd1ab" roof="#526264" flip={false} />,
          <Modern wood="#d69a62" frame="#263833" flip={false} />,
          <Brick brick="#b55e3e" flip={false} />,
          <Flats wall="#dcaa83" />,
          <Modern wood="#a16b46" frame="#394d51" flip />,
          <Cottage wall="#d3dfc9" roof="#ac5737" flip />,
          <Flats wall="#ae6747" />,
          <Brick brick="#cb9264" flip />,
          <Cottage wall="#e9b384" roof="#274e47" flip />,
          <Modern wood="#f0b98b" frame="#8a4934" flip={false} />,
        ][id]
      }
      <path fill="#e5c7a2" d="M0 221H480V260H0Z" />
      {tree(16, 237, 1.41, autumn ? 3 : 0)}
      {tree(460, 234, 1.24, id % 3)}
      <g transform={`translate(${entrance - 255})`}>
        <path
          fill="#648049"
          d="M-100 209H227L182 244H-100ZM280 210H600V243H328Z"
        />
        {repeat(34, (i) =>
          crown(
            i < 17 ? 194 - i * 18 : 320 + (i - 17) * 17,
            220 - (i % 5) * 3,
            14 + ((i * 13 + id) % 22),
            i % 3,
          ),
        )}
        {id % 2 === 0 ? (
          <g fill="#fff4dc">
            {repeat(52, (i) => (
              <path
                transform={`translate(${i * 10 - 60 + (i > 26 ? 100 : 0)} 239)`}
                d="M0 0V-34L4 -40L8 -34V0Z"
              />
            ))}
            <path d="M-60 217H207V221H-60ZM311 217H600V221H311Z" />
          </g>
        ) : (
          <path
            fill="#ceaa85"
            d="M-100 215H209V240H-100ZM305 215H600V240H305Z"
          />
        )}
      </g>
      <path
        fill="#1f443d"
        opacity=".25"
        d="M0 197L191 226L107 239L350 252H0ZM480 197L354 238H480Z"
      />
      {crown(9, 251, 48, 2)}
      {crown(475, 250, 59, 0)}
      <rect
        width="480"
        height="260"
        filter={`url(#${uid}grain)`}
        opacity=".18"
        style={{ mixBlendMode: "multiply" }}
      />
    </svg>
  );
}
