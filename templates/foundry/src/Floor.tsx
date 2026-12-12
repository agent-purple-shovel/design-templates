import React from "react";
import { code, machines } from "./plan";
import {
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
} from "./Machinery";
function Pallet() {
  return (
    <>
      <Box x={0} y={0} w={42} d={35} h={5} c={dark} />
      {repeat(3, (i) => (
        <Box x={i * 14} y={0} w={12} d={35} h={3} z={5} c={steel} />
      ))}
      {repeat(2, (i) => (
        <>
          {repeat(2, (j) => (
            <>
              <Box
                x={2 + i * 19}
                y={1 + j * 17}
                w={18}
                d={16}
                h={17}
                z={8}
                c={["#e9c296", "#b08459", "#876544"]}
              />
              <Box
                x={9 + i * 19}
                y={1 + j * 17}
                w={3}
                d={16}
                h={0.6}
                z={25}
                c={silver}
              />
            </>
          ))}
        </>
      ))}
    </>
  );
}
function Rail({ length }: { length: number }) {
  return (
    <>
      {repeat(4, (i) => (
        <Box x={(length * i) / 3} y={0} w={2} d={2} h={29} c={orange} />
      ))}
      {repeat(2, (i) => (
        <Box
          x={0}
          y={0}
          w={length + 2}
          d={2}
          h={2}
          z={13 + i * 15}
          c={orange}
        />
      ))}
    </>
  );
}
function Deck() {
  return (
    <>
      <Box x={0} y={0} w={600} d={340} h={20} z={-22} c={black} />
      <Box x={0} y={0} w={600} d={340} h={7} z={-7} c={dark} />
      <g transform={flat}>
        {repeat(12, (i) => (
          <>
            {repeat(7, (j) => (
              <rect
                x={50 * i}
                y={(j * 340) / 7}
                width="49"
                height="47.6"
                fill={["#424b54", "#454d57", "#404954"][(i + j * 2) % 3]}
              />
            ))}
          </>
        ))}
        <rect
          x="8"
          y="8"
          width="584"
          height="324"
          fill="none"
          stroke="#929ba1"
          strokeWidth="1.5"
        />
        {repeat(2, (i) => (
          <path
            d={`M10 ${144 + i * 52}h580`}
            stroke="#eba352"
            strokeWidth="2"
          />
        ))}
        <path
          stroke="#acb1b4"
          strokeDasharray="17 14"
          strokeWidth="2"
          d="M10 170h580"
        />
        {repeat(2, (i) => (
          <g transform={`translate(${55 + i * 420} 170)`}>
            {repeat(3, (j) => (
              <path
                transform={`translate(${j * 16})`}
                d="M0 -12l9 12l-9 12h6l10 -12l-10 -12Z"
                fill="#c9cfd3"
              />
            ))}
          </g>
        ))}
        {repeat(2, (i) => (
          <g transform={`translate(${i * 566 + 12} 0)`}>
            {repeat(2, (j) => (
              <g transform={`translate(0 ${j * 178 + 26})`}>
                {repeat(9, (k) => (
                  <path d={`M0 ${k * 12}l20 -9v6l-20 9Z`} fill="#ffb452" />
                ))}
              </g>
            ))}
          </g>
        ))}
      </g>
      {repeat(11, (i) => (
        <Box
          x={17 + 52 * i}
          y={340}
          z={-15}
          w={14}
          d={1}
          h={4}
          c={i % 3 ? steel : orange}
        />
      ))}
      {repeat(3, (i) => (
        <g transform={move(40 + 205 * i, 9)}>
          <Rail length={100} />
        </g>
      ))}
      <g transform={move(160, 12)}>
        <Pallet />
      </g>
      <g transform={move(208, 12)}>
        <Pallet />
      </g>
      <g transform={move(363, 12)}>
        <Pallet />
      </g>
    </>
  );
}
const centres = [96, 300, 504];
function Line({ a, selected }: { a: boolean; selected: number }) {
  const y = a ? 255 : 85;
  return (
    <g transform={move(0, y)}>
      {centres.map((x, i) => {
        const id = i + (a ? 0 : 3);
        return (
          <g key={x} transform={move(x, 0)}>
            <g transform={flat}>
              <rect
                x={-68}
                y={-52}
                width="136"
                height="104"
                rx="3"
                fill={selected === id ? "#ff712736" : "#242931"}
                stroke={selected === id ? "#ff731c" : "#858e96"}
                strokeWidth={selected === id ? 3 : 1}
                strokeDasharray={selected === id ? "" : "8 4"}
              />
              <ellipse
                cx={6}
                cy={7}
                rx={74}
                ry={50}
                fill="#0f141a"
                opacity=".55"
              />
            </g>
            <g transform={move(i ? -155 : -90, 0)}>
              <Belt length={i ? 107 : 46} active={a} />
            </g>
            {i === 0 ? (
              <Mill laser={a} />
            ) : i === 1 ? (
              <Robot active={a} />
            ) : (
              <Press service={!a} />
            )}
            <g transform={move(-41, -24, [79, 24, 112][i])}>
              <Beacon
                colour={a ? "#45f9af" : i === 2 ? "#ffb143" : "#a7b2be"}
              />
            </g>
            {i === 2 && (
              <g transform={move(43, 0)}>
                <Belt length={45} active={a} />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}
export default function Floor({
  selected,
  choose,
  zoom,
}: {
  selected: number;
  choose: (i: number) => void;
  zoom: number;
}) {
  return (
    <div className="foundry-stage" style={{ width: zoom + "%" }}>
      <svg aria-hidden="true" viewBox="0 0 1040 600">
        <g transform="translate(390 96)">
          <g className="foundry-deck">
            <Deck />
          </g>
          <Line a={false} selected={selected} />
          <g transform={move(310, 154)}>
            <Pallet />
          </g>
          <Line a selected={selected} />
          <g transform={move(39, 331)}>
            <Rail length={102} />
          </g>
          <g transform={move(161, 295)}>
            <Pallet />
          </g>
          <g transform={move(210, 295)}>
            <Pallet />
          </g>
          <g transform={move(265, 331)}>
            <Rail length={80} />
          </g>
          {repeat(3, (i) => (
            <g transform={move(374 + i * 26, 313)}>
              <Cylinder x={0} y={0} h={30} r={12} c={orange} />
              {repeat(2, (j) => (
                <Cylinder x={0} y={0} z={6 + j * 15} h={3} r={12.6} c={dark} />
              ))}
            </g>
          ))}
          <g transform={move(466, 331)}>
            <Rail length={100} />
          </g>
        </g>
      </svg>
      {machines.map((m, i) => {
        const [x, y] = pos(
          centres[i % 3],
          i < 3 ? 255 : 85,
          [127, 173, 161][i % 3],
        );
        return (
          <button
            key={i}
            className="foundry-pin"
            style={
              {
                left: (x + 390) / 10.4 + "%",
                top: (y + 96) / 6 + "%",
                "--reach": [11, 16, 15][i % 3] + "cqw",
              } as React.CSSProperties
            }
            onClick={() => choose(i)}
            aria-label={code(i) + " " + m.name + ", " + m.status}
            aria-pressed={selected === i}
          >
            <span>
              <i className={"foundry-dot foundry-" + m.status} />
              {code(i)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
