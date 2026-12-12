import React from "react";
type Point = { x: number; y: number; z?: number };
const pos = (x: number, y: number, z = 0) => [x - y, (x + y) * 0.47 - z];
const move = (x: number, y: number, z = 0) => "translate(" + pos(x, y, z) + ")";
const flat = "matrix(1 .47 -1 .47 0 0)";
const front = "matrix(1 .47 0 1 0 0)";
const side = "matrix(1 -.47 0 1 0 0)";
const silver = ["#f1f3ef", "#bac2c6", "#737f8a"],
  steel = ["#a5b0bc", "#606d79", "#36404c"],
  dark = ["#485361", "#2a333d", "#19212a"],
  black = ["#242d36", "#12181e", "#0c1015"],
  orange = ["#ffae59", "#ff7024", "#c14510"];
const repeat = (n: number, draw: (i: number) => React.ReactNode) =>
  Array.from({ length: n }, (_, i) => <g key={i}>{draw(i)}</g>);
function Box({
  x,
  y,
  z = 0,
  w,
  d,
  h,
  c = steel,
}: {
  x: number;
  y: number;
  z?: number;
  w: number;
  d: number;
  h: number;
  c?: string[];
}) {
  return (
    <g
      transform={move(x, y, z + h)}
      stroke="#111822"
      strokeOpacity=".36"
      strokeWidth=".7"
      strokeLinejoin="round"
    >
      <path
        fill={c[1]}
        d={`M0 0l${-d} ${d * 0.47}v${h}l${w} ${w * 0.47}v${-h}Z`}
      />
      <path
        fill={c[2]}
        d={`M${w - d} ${(w + d) * 0.47}l${d} ${-d * 0.47}v${h}l${-d} ${d * 0.47}Z`}
      />
      <rect transform={flat} width={w} height={d} fill={c[0]} />
      <path
        fill="none"
        stroke="#fff"
        strokeOpacity=".23"
        d={`M${-d} ${d * 0.47}l${w} ${w * 0.47}l${d} ${-d * 0.47}`}
      />
    </g>
  );
}
function Cylinder({
  x,
  y,
  z = 0,
  r,
  h,
  c = steel,
}: Point & { r: number; h: number; c?: string[] }) {
  return (
    <g transform={move(x, y, z + h)}>
      <path
        d={`M${-r} 0v${h}a${r} ${r * 0.47} 0 0 0 ${2 * r} 0V0`}
        fill={c[2]}
      />
      <path
        d={`M${-r} 0v${h}q${r * 0.4} ${r * 0.5} ${r * 1.2} ${r * 0.45}v${-h}`}
        fill={c[1]}
      />
      <ellipse
        rx={r}
        ry={r * 0.47}
        fill={c[0]}
        stroke="#1e262e"
        strokeWidth=".7"
      />
    </g>
  );
}
function Belt({ length, active }: { length: number; active: boolean }) {
  return (
    <>
      {repeat(2, (i) => (
        <>
          {repeat(2, (j) => (
            <Box
              x={6 + i * (length - 12)}
              y={-15 + j * 27}
              w={4}
              d={4}
              h={22}
              c={dark}
            />
          ))}
        </>
      ))}
      <Box x={0} y={-18} w={length} d={36} z={19} h={7} c={black} />
      {repeat(Math.floor(length / 5), (i) => (
        <Box x={5 * i} y={-16} w={3.6} d={32} z={26} h={1} />
      ))}
      <Box x={0} y={16} w={length} d={3} z={21} h={6} c={steel} />
      <path
        transform={move(0, 19, 23)}
        d={`M0 0l${length} ${length * 0.47}`}
        stroke={active ? "#ff822d" : "#93a0a8"}
        strokeWidth="2.5"
        strokeDasharray="10 9"
        className={active ? "foundry-flow" : ""}
      />
      {repeat(length > 50 ? 2 : 1, (i) => {
        const travel = length - 15;
        const offset = travel * (i ? 0.75 : 0.25);
        return (
          <g transform={move(offset, 0, 28)}>
            <g
              className={active ? "foundry-part" : ""}
              style={
                {
                  "--from-x": -offset + "px",
                  "--from-y": -offset * 0.47 + "px",
                  "--to-x": travel - offset + "px",
                  "--to-y": (travel - offset) * 0.47 + "px",
                  animationDelay: i ? "-1.5s" : "0s",
                } as React.CSSProperties
              }
            >
              <Box x={0} y={-10} w={15} d={20} h={4} c={silver} />
              <Cylinder x={7} y={0} z={4} r={6} h={3} c={dark} />
            </g>
          </g>
        );
      })}
    </>
  );
}
function Panel() {
  return (
    <>
      <Box x={0} y={0} w={21} d={15} h={43} c={silver} />
      <g transform={move(2, 15, 39)}>
        <g transform={front}>
          <rect width={17} height={15} rx={1} fill="#252e37" />
          <path stroke="#7beada" strokeWidth="2" d="M3 4h10M3 8h7" />
          <circle cx="4" cy="20" r="2" fill="#e34821" />
          {repeat(4, (i) => (
            <path d={`M3 ${29 + i * 2}h10`} stroke="#687582" />
          ))}
        </g>
      </g>
    </>
  );
}
function Beacon({ colour }: { colour: string }) {
  return (
    <>
      <Cylinder x={0} y={0} r={2} h={11} c={black} />
      <Cylinder x={0} y={0} z={11} r={3} h={9} c={[colour, colour, colour]} />
      <circle cy={-16} r={8} fill={colour} opacity=".18" />
    </>
  );
}
function Mill({ laser }: { laser: boolean }) {
  return (
    <>
      <Box x={-54} y={-37} w={108} d={74} h={12} c={dark} />
      <Box x={-53} y={-36} w={106} d={72} h={63} z={12} c={silver} />
      <Box x={-53} y={-37} w={106} d={74} h={5} z={71} c={dark} />
      <Box x={-49} y={-33} w={98} d={66} h={3} z={76} c={silver} />
      <Box x={-37} y={-22} w={67} d={48} h={3} z={79} c={steel} />
      {repeat(9, (i) => (
        <Box x={-33 + i * 7} y={-19} w={3} d={42} h={1} z={82} c={dark} />
      ))}
      <Box
        x={-36}
        y={34}
        w={64}
        d={5}
        h={60}
        z={11}
        c={laser ? orange : steel}
      />
      <g transform={move(-36, 40, 70)}>
        <g transform={front}>
          {repeat(2, (i) => (
            <g transform={`translate(${i * 32})`}>
              <rect
                x={4}
                y={8}
                width={24}
                height={32}
                rx={2}
                fill="#162331"
                stroke="#354554"
                strokeWidth="2"
              />
              <path d="M5 27L18 9h8L5 38Z" fill="#344857" />
              <path
                d="M5 36h22"
                stroke={laser ? "#ff9046" : "#6d8996"}
                strokeWidth="2"
              />
              <path d="M5 47h19" stroke="#30363e" strokeWidth="3" />
            </g>
          ))}
          <path d="M32 0v60" stroke="#292e32" />
        </g>
      </g>
      <g transform={move(54, 30, 63)}>
        <g transform={side}>
          <rect width="50" height="42" fill="#697684" stroke="#515b63" />
          {repeat(7, (i) => (
            <path d={`M8 ${7 + i * 3}h30`} stroke="#303944" strokeWidth={1.8} />
          ))}
        </g>
      </g>
      <g transform={move(31, 34)}>
        <Panel />
      </g>
    </>
  );
}
function Press({ service }: { service: boolean }) {
  return (
    <>
      <Box x={-45} y={-36} w={90} d={72} h={25} c={steel} />
      <Box x={-42} y={-33} w={84} d={66} h={6} z={25} c={silver} />
      {repeat(2, (i) => (
        <Cylinder x={-34 + i * 68} y={-25} z={31} r={7} h={54} />
      ))}
      <Cylinder x={0} y={0} r={22} z={60} h={30} c={dark} />
      <g className={service ? "" : "foundry-stamp"}>
        <Box x={-30} y={-30} w={60} d={60} h={15} z={51} c={orange} />
        <g transform={move(-29, 31, 65)}>
          <g transform={front}>
            {repeat(6, (i) => (
              <path fill="#25292c" d={`M${10 * i} 1h5l-6 11h-5Z`} />
            ))}
          </g>
        </g>
      </g>
      {repeat(2, (i) => (
        <>
          <Cylinder x={-34 + i * 68} y={25} z={31} r={6} h={54} c={silver} />
          <Cylinder x={-34 + i * 68} y={25} z={31} r={8} h={10} c={dark} />
        </>
      ))}
      <Box
        x={-45}
        y={-36}
        w={90}
        d={72}
        h={24}
        z={83}
        c={service ? steel : silver}
      />
      <Box x={-45} y={-36} w={90} d={72} h={5} z={107} c={orange} />
      <Cylinder x={0} y={0} z={112} r={24} h={10} c={dark} />
      <Cylinder x={0} y={0} z={122} r={18} h={5} />
      {repeat(5, (i) => (
        <Box x={-8 + 4 * i} y={-8} z={127} h={1} w={2} d={16} c={black} />
      ))}
      <g transform={move(31, 31)}>
        <Panel />
      </g>
    </>
  );
}
function Robot({ active }: { active: boolean }) {
  return (
    <>
      <Box x={-49} y={-36} w={98} d={73} h={19} c={dark} />
      <Box x={-48} y={-35} w={96} d={71} h={5} z={19} />
      <Cylinder x={-18} y={10} r={25} h={7} z={24} c={black} />
      <Cylinder x={-18} y={10} r={22} h={14} z={31} c={orange} />
      <Box x={11} y={-11} z={24} w={29} d={24} h={6} c={silver} />
      <g strokeLinejoin="round" strokeLinecap="round">
        <path
          d="M-37 -45Q-88 -137 -21 -140T49 -88"
          fill="none"
          stroke="#10151a"
          strokeWidth="6"
        />
        <path
          d="M-36 -47L-59 -97L-16 -130L38 -97"
          stroke="#943606"
          strokeWidth="23"
          fill="none"
        />
        <path
          d="M-29 -47L-52 -97L-10 -130L42 -99"
          stroke="#ff6b13"
          strokeWidth="21"
          fill="none"
        />
        <path
          d="M-22 -52L-44 -96L-10 -123L38 -94"
          stroke="#ff9f4e"
          strokeWidth="4"
          fill="none"
        />
        {[
          [-35, -49, 16],
          [-57, -98, 14],
          [-15, -130, 14],
        ].map(([x, y, r]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <circle r={r} fill="#fb721d" stroke="#ae400c" strokeWidth={2} />
            <circle cx={-3} r={r - 4} fill="#252c33" stroke="#ffc184" />
            <circle cx={-3} r={r - 8} fill="#646c74" />
          </g>
        ))}
        <g className={active ? "foundry-tool" : ""}>
          <path d="M42 -98L36 -72" stroke="#ff7c20" strokeWidth={17} />
          <path d="M36 -74L29 -45" stroke="#161b21" strokeWidth={9} />
          <path d="M31 -53L26 -24" stroke="#ccd8de" strokeWidth={4} />
          <circle cx={42} cy={-98} r={8} fill="#262d35" />
        </g>
        {active && (
          <g className="foundry-spark" transform="translate(26 -21)">
            <circle r="13" fill="#79dfff" opacity=".42" />
            <circle r="6" fill="white" />
            {repeat(10, (i) => (
              <path
                transform={`rotate(${i * 36})`}
                d={`M0 7v${(i % 3) * 8 + 6}`}
                stroke={i % 2 ? "white" : "#ffb66b"}
                strokeWidth="1.6"
              />
            ))}
          </g>
        )}
      </g>
      <g transform={move(27, 32)}>
        <Panel />
      </g>
    </>
  );
}
export {
  pos,
  move,
  flat,
  silver,
  steel,
  dark,
  black,
  orange,
  repeat,
  Box,
  Cylinder,
  Belt,
  Beacon,
  Mill,
  Press,
  Robot,
};
