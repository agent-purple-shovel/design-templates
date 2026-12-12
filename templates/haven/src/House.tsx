import React, { useId } from "react";
import { Box, Furniture } from "./Furniture";
import { rooms, type Room } from "./model";

function WindowPane({ sky }: { sky: string }) {
  return (
    <g transform="matrix(1 .5 0 1 40 -64)">
      <rect
        width="102"
        height="56"
        fill={sky}
        stroke="#644353"
        strokeWidth="4"
      />
      {[0, 14, 27, 44, 57, 72, 87].map((x, i) => (
        <g key={x} transform={`translate(${x} ${25 + ((i * 9) % 17)})`}>
          <rect width="15" height={31 - ((i * 9) % 17)} fill="#30305c" />
          <path stroke="#ffc08d" strokeWidth="2" d="M4 4h2m3 4h2m-7 5h2" />
        </g>
      ))}
      <path d="M32 0v56M69 0v56M0 20h102" stroke="#523950" strokeWidth="3" />
      <rect y="55" x="-4" width="110" height="4" fill="#ffdbad" />
    </g>
  );
}

const origins = [
  [220, 222],
  [400, 132],
  [580, 222],
  [400, 312],
];
const colours = ["#ff9c43", "#ffe3a9", "#87caff"];
// Local lamp centres in projected room coordinates.
const lights = [
  [
    [23, 99],
    [-142, 26],
  ],
  [
    [10, -14],
    [129, 45],
  ],
  [
    [-28, 8],
    [23, 34],
  ],
  [[63, 23]],
];
function Interior({
  index,
  room,
  prefix,
}: {
  index: number;
  room: Room;
  prefix: string;
}) {
  const id = prefix + index;
  const { level, tone, temperature, climate } = room;
  const [x, y] = origins[index];
  const colour = colours[tone];
  const height = index === 3 ? 46 : 96;
  const shell = `M0 -${height}l180 90v${height}l-180 90l-180 -90v-${height}Z`;
  return (
    <g
      transform={`translate(${x} ${y})`}
      className="haven-interior"
      data-level={level}
    >
      <defs>
        <radialGradient id={id + "wash"}>
          <stop stopColor={colour} stopOpacity=".12" />
          <stop offset="1" stopColor={colour} stopOpacity=".34" />
        </radialGradient>
        <radialGradient id={id + "lamp"}>
          <stop stopColor="#fffeeb" />
          <stop offset=".3" stopColor={colour} stopOpacity=".8" />
          <stop offset="1" stopColor={colour} stopOpacity="0" />
        </radialGradient>
      </defs>
      <Box b={[0, 0, -17, 180, 180, 17]} c="#4b496e" />
      <Box b={[0, 0, -6, 180, 180, 6]} c="#d59568" />
      <g
        transform="matrix(1 .5 -1 .5 0 0)"
        stroke="#723853"
        strokeWidth=".8"
        opacity=".4"
      >
        {Array.from({ length: 18 }, (_, i) => (
          <path
            key={i}
            d={`M0 ${10 * i}h180M${12 + ((i * 34) % 135)} ${10 * i}v10`}
          />
        ))}
      </g>
      <Box b={[0, 0, 0, 180, 7, height]} c="#ffc082" />
      <Box b={[0, 0, 0, 7, 180, height]} c="#eca079" />
      <Box b={[0, 0, height, 180, 8, 3]} c="#ffe2bf" />
      <Box b={[0, 0, height, 8, 180, 3]} c="#ffe2bf" />
      {index < 2 && <WindowPane sky={`url(#${prefix}sky)`} />}
      {index === 2 && (
        <g transform="scale(-1 1)">
          <WindowPane sky={`url(#${prefix}sky)`} />
        </g>
      )}
      <path d="M0 7L170 92L0 177L-170 92Z" fill={`url(#${prefix}shadow)`} />
      <Furniture index={index} light={`url(#${id}lamp)`} />
      <path d={shell} fill={`url(#${id}wash)`} opacity={level / 100} />
      <path
        d={shell}
        fill="#111843"
        className="haven-shade"
        opacity={0.82 - level * 0.0082}
      />
      <g
        opacity={Math.sqrt(level / 100)}
        style={{ mixBlendMode: "screen" }}
        pointerEvents="none"
      >
        {lights[index].map(([cx, cy]) => (
          <g key={cx}>
            <circle cx={cx} cy={cy} r="59" fill={`url(#${id}lamp)`} />
            <ellipse
              cx={cx}
              cy={cy + 54}
              rx="55"
              ry="25"
              opacity=".45"
              fill={`url(#${id}lamp)`}
            />
          </g>
        ))}
      </g>
      <path
        d="M-180 90L0 180L180 90"
        fill="none"
        stroke="#f4ded7"
        strokeOpacity=".5"
        strokeWidth="2"
      />
      {climate && (
        <path
          d="M-177 98L0 187L177 98"
          fill="none"
          stroke={temperature >= 22 ? "#ffad80" : "#83cbff"}
          strokeWidth="2"
          opacity={0.4 + Math.abs(temperature - 21) * 0.08}
        />
      )}
    </g>
  );
}

export default function House({
  settings,
  selected,
  select,
}: {
  settings: Room[];
  selected: number;
  select: (index: number) => void;
}) {
  const id = "haven-" + useId();
  return (
    <div className="haven-house">
      <svg viewBox="0 0 800 550" aria-hidden="true">
        <defs>
          <linearGradient id={id + "sky"} x2="0" y2="1">
            <stop stopColor="#39398a" />
            <stop offset=".55" stopColor="#ce79a3" />
            <stop offset="1" stopColor="#ffc384" />
          </linearGradient>
          <radialGradient id={id + "shadow"}>
            <stop stopColor="#47203b" stopOpacity="0" />
            <stop offset="1" stopColor="#311632" stopOpacity=".37" />
          </radialGradient>
        </defs>
        {[1, 0, 2, 3].map((i) => (
          <g key={i} onClick={() => select(i)} className="haven-hit">
            <Interior room={settings[i]} index={i} prefix={id} />
          </g>
        ))}
      </svg>
      {rooms.map(({ name, x, y }, i) => (
        <button
          key={name}
          className="haven-pin"
          style={{ left: x + "%", top: y + "%" }}
          aria-pressed={i === selected}
          onClick={() => select(i)}
        >
          <span
            style={{
              background: settings[i].level
                ? colours[settings[i].tone]
                : undefined,
            }}
          />
          {name}
        </button>
      ))}
    </div>
  );
}
