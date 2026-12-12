import React, { type ReactNode } from "react";

type Point = [number, number, number];
type Block = [number, number, number, number, number, number];
const wood = "#b87650",
  oak = "#e2aa72",
  dark = "#47354a",
  white = "#fff0d5",
  green = "#439479",
  brass = "#f2bd70";

function Plane({
  at: [x, y, z],
  wall = false,
  flip = false,
  children,
}: {
  at: Point;
  wall?: boolean;
  flip?: boolean;
  children: ReactNode;
}) {
  return (
    <g
      transform={`matrix(${flip ? -1 : 1} .5 ${wall ? 0 : -1} ${wall ? 1 : 0.5} ${x - y} ${(x + y) / 2 - z})`}
    >
      {children}
    </g>
  );
}

export function Box({
  b: [x, y, z, w, d, h],
  c = wood,
}: {
  b: Block;
  c?: string;
}) {
  return (
    <g
      transform={`translate(${x - y} ${(x + y) / 2 - z - h})`}
      fill={c}
      strokeLinejoin="round"
      stroke={c}
      strokeWidth=".55"
    >
      {z >= 0 && z < 4 && w < 170 && (
        <rect
          transform={`translate(0 ${h}) matrix(1 .5 -1 .5 0 0)`}
          x="-3"
          y="-2"
          width={w + 9}
          height={d + 7}
          rx="5"
          fill="#1f0c2a"
          opacity=".27"
          stroke="none"
        />
      )}
      <path d={`M0 0l${w} ${w / 2}l-${d} ${d / 2}l-${w} -${w / 2}Z`} />
      {[false, true].map((left) => {
        const side = left ? -w : d;
        const face = `M0 0l${side} -${Math.abs(side) / 2}v${h}l${-side} ${Math.abs(side) / 2}Z`;
        return (
          <g
            key={String(left)}
            transform={`translate(${w - d} ${(w + d) / 2})`}
          >
            <path d={face} />
            <path
              stroke="none"
              fill="#251638"
              opacity={left ? 0.4 : 0.18}
              d={face}
            />
          </g>
        );
      })}
    </g>
  );
}

function Blocks({ list }: { list: [Block, string][] }) {
  return list.map(([b, c], i) => <Box key={i} b={b} c={c} />);
}

function Plant({ at: [x, y, z], size = 1 }: { at: Point; size?: number }) {
  return (
    <g transform={`translate(${x - y} ${(x + y) / 2 - z}) scale(${size})`}>
      <ellipse rx="14" ry="6" fill="#291635" opacity=".3" />
      <path fill="#ffd4ac" d="M-11 -19L-8 -1Q0 5 8 -1L11 -19Z" />
      <ellipse cy="-19" rx="11" ry="4" fill={dark} />
      {[-66, -36, -9, 25, 61].map((r, i) => (
        <g
          key={r}
          transform={`translate(0 -18) rotate(${r}) scale(1 ${1 - Math.abs(r) / 200})`}
        >
          <path
            d="M0 0Q-16 -25 0 -41Q14 -22 0 0"
            fill={i % 2 ? green : "#245960"}
          />
          <path d="M0 0L0 -41Q14 -22 0 0" fill="#8bc078" opacity=".54" />
        </g>
      ))}
    </g>
  );
}

function Rug({ at, w, h, c }: { at: Point; w: number; h: number; c: string }) {
  return (
    <Plane at={at}>
      <rect width={w} height={h} rx="5" fill={c} />
      {[4, 9].map((v) => (
        <rect
          key={v}
          x={v}
          y={v}
          width={w - 2 * v}
          height={h - 2 * v}
          fill="none"
          stroke={white}
          opacity=".45"
        />
      ))}
    </Plane>
  );
}

function Lamp({ at: [x, y, z], light }: { at: Point; light: string }) {
  return (
    <g transform={`translate(${x - y} ${(x + y) / 2 - z})`}>
      <ellipse rx="7" ry="3" fill={dark} />
      <path d="M0 0v-19" stroke={brass} strokeWidth="3" />
      <circle cy="-21" r="40" fill={light} />
      <path d="M-11 -14L-7 -28H7L11 -14Q0 -10 -11 -14" fill="#fff3bd" />
    </g>
  );
}

function Art({ at }: { at: Point }) {
  return (
    <Plane at={at} wall flip>
      <rect width="43" height="47" fill={white} stroke={dark} strokeWidth="3" />
      <circle cx="17" cy="17" r="10" fill="#fc9460" />
      <path d="M4 34Q17 15 39 23V43H4" fill="#ae5863" />
      <path d="M4 27Q30 28 39 43H4" fill="#393053" />
    </Plane>
  );
}

function Living({ light }: { light: string }) {
  return (
    <>
      <Art at={[6, 62, 76]} />
      <g transform="translate(-142 26)">
        <path d="M0 0v53" stroke={dark} strokeWidth="3" />
        <ellipse cy="53" rx="11" ry="5" fill={dark} />
        <path d="M-15 6L-10 -11H10L15 6Q0 12 -15 6" fill={white} />
      </g>
      <Rug at={[37, 30, 1]} w={111} h={126} c="#ce8d72" />
      <Plant at={[23, 22, 0]} size={1.25} />
      <Blocks
        list={[
          [[18, 44, 0, 41, 110, 10], dark],
          [[16, 44, 7, 45, 110, 13], "#da8660"],
          [[14, 44, 14, 11, 110, 27], "#ef9766"],
        ]}
      />
      {[46, 82, 118].map((y) => (
        <g key={y}>
          <Box b={[25, y, 18, 36, 34, 6]} c="#ffbc81" />
          <Box b={[22, y, 24, 10, 33, 19]} c="#ffac71" />
        </g>
      ))}
      <Blocks
        list={[
          [[17, 41, 10, 46, 9, 22], "#ffaa75"],
          [[33, 53, 24, 9, 18, 15], white],
          [[31, 119, 24, 11, 19, 18], "#486077"],
          [[17, 146, 10, 46, 9, 22], "#ffaa75"],
          [[79, 73, 1, 28, 48, 12], dark],
          [[75, 69, 13, 36, 56, 4], oak],
          [[82, 98, 17, 15, 19, 3], "#50415a"],
          [[82, 98, 20, 14, 16, 1], white],
        ]}
      />
      <Plant at={[93, 83, 17]} size={0.39} />
      <Box b={[147, 43, 0, 22, 98, 21]} c={wood} />
      <Box b={[149, 42, 21, 21, 100, 3]} c={oak} />
      <Box b={[158, 55, 24, 4, 73, 46]} c="#251e38" />
      <Plane at={[157, 58, 67]} wall flip>
        <rect width="67" height="39" fill="#3e375b" />
        <path d="M0 28L40 0H66L13 39H0" fill="#665078" opacity=".55" />
      </Plane>
      <Lamp at={[155, 132, 24]} light={light} />
    </>
  );
}

function Bedroom({ light }: { light: string }) {
  return (
    <>
      <Art at={[6, 57, 82]} />
      <Rug at={[29, 49, 1]} w={122} h={107} c="#ac6862" />
      {[20, 139].map((x) => (
        <g key={x}>
          <Box b={[x, 10, 0, 25, 24, 20]} c={wood} />
          <Lamp at={[x + 12, 22, 21]} light={light} />
        </g>
      ))}
      <Blocks
        list={[
          [[47, 9, 1, 89, 9, 41], "#955559"],
          [[48, 17, 1, 86, 108, 13], wood],
          [[49, 18, 14, 84, 107, 10], white],
          [[54, 21, 24, 35, 20, 7], "#ffe6bf"],
          [[93, 21, 24, 35, 20, 7], "#ffe6bf"],
          [[47, 50, 16, 88, 78, 13], "#efb79a"],
          [[47, 49, 28, 88, 14, 4], white],
          [[46, 96, 14, 90, 22, 17], "#bd6965"],
        ]}
      />
      <Plant at={[22, 134, 0]} />
    </>
  );
}

function Kitchen({ light }: { light: string }) {
  return (
    <>
      <Plane at={[9, 6, 54]} wall>
        <rect width="153" height="24" fill="#ffd58b" />
        <rect width="153" height="5" fill="#fffada" />
      </Plane>
      {[10, 48, 86, 124].map((x) => (
        <g key={x}>
          <Box b={[x, 6, 0, 37, 32, 31]} c="#518181" />
          <Box b={[x, 6, 55, 37, 17, 31]} c="#f2bc7b" />
          <Box b={[x + 12, 39, 26, 12, 1, 1]} c={brass} />
        </g>
      ))}
      <Blocks
        list={[
          [[9, 6, 31, 155, 34, 4], white],
          [[66, 11, 35, 37, 21, 1], dark],
          [[69, 13, 36, 31, 16, 1], "#9ca5ad"],
          [[82, 10, 35, 3, 3, 14], dark],
          [[82, 10, 48, 3, 11, 2], dark],
          [[118, 12, 35, 28, 19, 1], dark],
        ]}
      />
      <Plant at={[23, 22, 35]} size={0.47} />
      <Box b={[36, 72, 0, 104, 37, 32]} c="#44767b" />
      <Box b={[31, 67, 32, 114, 50, 4]} c="#fff1cb" />
      <Plant at={[49, 88, 36]} size={0.52} />
      {[62, 113].map((x) => (
        <g key={x}>
          <g transform={`translate(${x - 90} ${(x + 90) / 2 - 68})`}>
            <path d="M0 -34V0" stroke={dark} strokeWidth="2" />
            <circle r="31" fill={light} />
            <path d="M-13 1Q-10 -21 0 -17Q10 -21 13 1Z" fill="#805244" />
            <ellipse rx="13" ry="4" fill="#fff9ce" />
          </g>
          <Box b={[x - 3, 129, 0, 7, 7, 20]} c={dark} />
          <Box b={[x - 10, 122, 20, 20, 20, 4]} c={oak} />
        </g>
      ))}
    </>
  );
}

function Study() {
  return (
    <>
      <Rug at={[30, 38, 1]} w={114} h={103} c="#62729b" />
      <Box b={[15, 13, 0, 18, 90, 25]} c={wood} />
      {[24, 37, 50, 63].map((y, i) => (
        <Box
          key={y}
          b={[19, y, 25, 12, 9, 10 + i * 2]}
          c={i % 2 ? white : "#51818e"}
        />
      ))}
      <Plant at={[26, 93, 25]} size={0.5} />
      <Blocks
        list={[
          [[54, 24, 0, 6, 37, 28], dark],
          [[139, 24, 0, 6, 37, 28], dark],
          [[49, 21, 28, 103, 44, 4], oak],
          [[92, 34, 32, 9, 6, 11], dark],
          [[72, 32, 39, 51, 4, 31], dark],
          [[74, 36, 41, 47, 1, 26], "#76bdff"],
          [[78, 50, 32, 39, 10, 2], white],
          [[94, 87, 1, 7, 8, 17], dark],
          [[80, 77, 18, 34, 29, 6], "#526087"],
          [[80, 101, 20, 34, 7, 27], "#4b557c"],
        ]}
      />
      <Plant at={[146, 131, 0]} size={1.23} />
    </>
  );
}
export function Furniture({ index, light }: { index: number; light: string }) {
  const Contents = [Living, Bedroom, Kitchen, Study][index];
  return <Contents light={light} />;
}
