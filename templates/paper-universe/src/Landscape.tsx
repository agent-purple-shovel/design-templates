import type { CSSProperties } from "react";

function Peak({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path
        d="M-300 300L-115 92L-90 85L0 0L57 43L78 84L105 93L295 300Z"
        fill="var(--paper-universe-peak)"
      />
      <path
        d="M0 0L57 43L78 84L105 93L295 300H-48Z"
        fill="var(--paper-universe-peakShade)"
      />
      <path
        d="M0 0L-115 180L-91 135L-247 262L-115 92L-90 85Z"
        fill="#ffe8aa"
        opacity=".32"
      />
      <path d="M0 0L-16 168L24 98L188 251Z" fill="#332331" opacity=".15" />
      <path
        d="M-132 111L-115 92L-90 85L0 0L57 43L78 84L105 93L134 125L69 97L78 121L27 84L13 123L-12 78L-57 117L-51 90L-108 143L-88 103Z"
        fill="var(--paper-universe-snow)"
      />
      <path
        d="M0 0L57 43L78 84L105 93L134 125L69 97L78 121L27 84L13 123L-12 78Z"
        opacity=".25"
        fill="#343451"
      />
    </g>
  );
}

function Pine({
  x,
  y,
  h,
  color,
}: {
  x: number;
  y: number;
  h: number;
  color: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${h / 100})`}>
      <path fill="#472f2c" d="M-2 0L-1 -60H1L2 0Z" />
      <path
        fill={color}
        d="M0 -100L18 -61L11 -63L25 -36L16 -38L32 -10L0 -15L-32 -10L-16 -38L-25 -36L-11 -63L-18 -61Z"
      />
      <path
        fill="#142238"
        opacity=".31"
        d="M0 -100L18 -61L11 -63L25 -36L16 -38L32 -10L0 -15Z"
      />
    </g>
  );
}

function Ridge({ near }: { near?: boolean }) {
  const color = near
    ? "var(--paper-universe-hill)"
    : "var(--paper-universe-ridge)";
  const line = (i: number) =>
    (near ? 485 : 440) + Math.sin(i * 0.12) * 37 + Math.cos(i * 0.2) * 21;
  return (
    <g fill={color}>
      <polygon
        points={`-20,700 ${Array.from({ length: 101 }, (_, i) => `${i * 15 - 20},${line(i)}`).join(" ")} 1480,700`}
      />
      {Array.from({ length: 100 }, (_, i) => (
        <path
          key={i}
          d={`M${i * 15 - 20} ${line(i) + 12}l12 -${20 + ((i * i) % 23)} 12 ${20 + ((i * i) % 23)}Z`}
        />
      ))}
    </g>
  );
}

function Landmark({ scene }: { scene: number }) {
  return (
    <g
      transform="translate(844 477) scale(1 .84)"
      className="paper-universe-shadow"
    >
      {scene === 0 ? (
        <>
          <g className="paper-universe-smoke" fill="#fff6d8">
            <path d="M17 -70Q6 -82 15 -95Q26 -109 17 -122Q39 -113 23 -95Q13 -84 17 -70" />
            <circle cx="9" cy="-130" r="5" />
          </g>
          <path d="M11 -48V-81H23V-48" fill="#74362a" />
          <path fill="#ffda8a" d="M-51 0V-44L-24 -77L39 -34V0" />
          <path fill="#b16235" d="M-24 -75L37 -37V0H-1V-35Z" />
          <path
            fill="#e14721"
            d="M-65 -34L-27 -81H23L56 -34H-1L-27 -70L-54 -34Z"
          />
          <path
            stroke="#922f25"
            strokeWidth="5"
            d="M-65 -32L-27 -77L-1 -32H56"
            fill="none"
          />
          <path fill="#572c28" d="M-36 0V-26H-18V0M9 -24H26V-9H9Z" />
          <circle cx="-27" cy="-44" r="7" fill="#643e30" />
          <path d="M17 -24V-9M9 -17H26" stroke="#f8af47" strokeWidth="3" />
        </>
      ) : scene === 1 ? (
        <>
          <path fill="#fff2cf" d="M-29 0L-16 -130H16L29 0" />
          <path
            d="M-23 -56L20 -88L24 -55L-26 -20M-14 -122H14V-153H-14Z"
            fill="#e64e2a"
          />
          <path
            d="M-23 -151L0 -174L23 -151M-26 -131H26V-123H-26M-7 0V-27H7V0"
            fill="#392947"
          />
          <path d="M0 0V-123H16L29 0" fill="#392947" opacity=".24" />
          <path d="M-10 -132V-148H10V-132" fill="#ffdc77" />
        </>
      ) : (
        <>
          <path d="M-61 0V-56H61V0" fill="#bd675f" />
          <path d="M0 0V-56H61V0" fill="#7f4059" />
          <path d="M-60 -57A60 60 0 0 1 60 -57" fill="#f0b24e" />
          <path d="M0 -117A60 60 0 0 1 60 -57H0" fill="#d1743a" />
          <path
            d="M-68 -55H68M-15 -83L-77 -131"
            stroke="#41264a"
            strokeWidth="16"
          />
          <path d="M-65 -141L-87 -115" stroke="#e69450" strokeWidth="9" />
          {[-40, -13, 14, 41].map((x) => (
            <rect
              key={x}
              x={x - 6}
              y="-36"
              width="12"
              height="21"
              fill="#ffda74"
            />
          ))}
        </>
      )}
    </g>
  );
}

function Boat({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <ellipse cy="4" rx="52" ry="3" fill="#25334e" opacity=".28" />
      <path d="M-53 -26L-16 -19L0 -46L16 -19L53 -26L29 0H-29Z" fill="#fff8da" />
      <path d="M-53 -26L29 0H-29Z" fill="#df9959" />
      <path d="M0 -46L18 -17L0 -10Z" fill="#cbb794" />
    </g>
  );
}

function Water({ sea, banks }: { sea: boolean; banks: string }) {
  return (
    <>
      <defs>
        <clipPath id={banks}>
          <path
            d={
              sea
                ? "M-50 497H1500V940H-50Z"
                : "M703 497Q523 517 706 546T645 608Q280 667 620 740L1041 938H1450Q1180 772 798 712T842 609Q982 567 748 539T735 497Z"
            }
          />
        </clipPath>
      </defs>
      <g clipPath={`url(#${banks})`}>
        <rect width="1460" height="920" fill="var(--paper-universe-water)" />
        {!sea && (
          <path
            fill="#2c858b"
            opacity=".6"
            d="M645 608Q280 667 620 740Q316 667 645 608"
          />
        )}
        <g fill="#fffddd" opacity=".66">
          {Array.from({ length: sea ? 86 : 26 }, (_, i) => {
            const x = sea
              ? (i * 239) % 1430
              : [
                  651, 649, 765, 803, 764, 655, 550, 505, 524, 609, 707, 809,
                  896,
                ][i % 13];
            return (
              <path
                key={i}
                d={`M${x - 30 + ((i * 19) % 48)} ${510 + (i % 13) * 21 + ((i * 7) % 18)}l${14 + ((i * 17) % 56)} -2 9 3Z`}
              />
            );
          })}
        </g>
      </g>
      {sea && (
        <>
          <path
            d="M520 554L578 532L637 507L681 470L743 467L799 451L971 450L1069 537L1198 555Z"
            fill="var(--paper-universe-soil)"
          />
          <path
            d="M681 470L809 480L761 551L582 552ZM971 450L932 493L1040 555H1198L1069 537Z"
            fill="#381e41"
            opacity=".4"
          />
          <path
            fill="var(--paper-universe-field)"
            d="M633 511L689 466Q812 430 971 450L1017 494L959 473L827 491L721 482Z"
          />
          <Boat x={492} y={575} size={1.3} />
          <Boat x={880} y={660} size={1.15} />
        </>
      )}
      <g className={sea ? undefined : "paper-universe-riverboat"}>
        <Boat x={sea ? 706 : 534} y={669} size={0.88} />
      </g>
    </>
  );
}

function Meadow() {
  return (
    <>
      <path
        d="M-20 401Q279 420 553 508T1073 553L1520 480V952H-20Z"
        fill="var(--paper-universe-field)"
      />
      <path
        d="M643 512Q802 432 1016 452T1480 320V941H852L714 609L998 524Z"
        fill="var(--paper-universe-field)"
      />
      <path
        d="M-30 420Q240 448 534 544L640 586Q265 540 -30 699ZM743 522Q1146 455 1481 474V694Q1101 510 743 522Z"
        fill="var(--paper-universe-soil)"
        opacity=".5"
      />
      <path
        d="M-20 640Q285 496 705 697L1176 928H-20ZM721 717Q1147 514 1499 544V920H1000Z"
        fill="var(--paper-universe-grass)"
      />
      <path
        d="M-10 681Q228 569 519 662L740 932H-10ZM838 754Q1073 543 1480 634V908Z"
        fill="var(--paper-universe-hill)"
      />
      {Array.from({ length: 88 }, (_, i) => {
        const x = ((i * 311) % 1340) + 50;
        return (
          <path
            key={i}
            transform={`translate(${x} ${510 + ((i * i) % 133)})`}
            fill={i % 3 ? "#fff2ab" : "#243735"}
            opacity=".58"
            d="M0 0l-4 -11 6 8 5-13 -2 15Z"
          />
        );
      })}
    </>
  );
}

export function Landscape({
  scene,
  print = false,
}: {
  scene: number;
  print?: boolean;
}) {
  const sea = scene === 1;
  return (
    <>
      <div className="paper-universe-sun" />
      <svg
        className="paper-universe-distance paper-universe-layer"
        style={{ "--paper-universe-depth": 0.24 } as CSSProperties}
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {scene === 2 &&
          Array.from({ length: 100 }, (_, i) => (
            <circle
              key={i}
              cx={(i * i * 137) % 1440}
              cy={(i * i * 53) % 370}
              r={(i % 3) + 0.65}
              opacity={0.7}
              fill="#fff1c4"
            />
          ))}
        <g fill="var(--paper-universe-cloud)" className="paper-universe-cloud">
          {[
            [115, 207, 1.2],
            [409, 318, 0.58],
            [1027, 298, 0.87],
            [1331, 157, 0.65],
            [727, 350, 0.38],
          ].map(([x, y, s]) => (
            <path
              key={x}
              transform={`translate(${x} ${y}) scale(${s})`}
              d="M-124 0Q-116 -28 -76 -25Q-53 -72 -13 -49C12 -113 88 -81 84 -38Q124 -44 126 -17Q164 -18 165 0Z"
            />
          ))}
        </g>
        <g fill="var(--paper-universe-ink)">
          {[
            [913, 344, 1],
            [959, 323, 0.68],
            [980, 344, 0.56],
            [388, 208, 0.72],
            [359, 184, 1],
          ].map(([x, y, s]) => (
            <path
              key={x}
              transform={`translate(${x} ${y}) scale(${s}) rotate(-12)`}
              d="M-18 -6Q-8 -8 0 -1Q5 -10 18 -11Q8 -7 0 5Z"
            />
          ))}
        </g>
        {sea ? (
          <path
            d="M-40 315L213 408L307 401L473 495H1041L1120 413L1256 387L1500 199V612H-40Z"
            fill="var(--paper-universe-peak)"
          />
        ) : (
          <g className="paper-universe-shadow">
            <Peak x={656} y={361} size={0.72} />
            <Peak x={975} y={316} size={0.96} />
            <Peak x={300} y={251} size={1.39} />
            <Peak x={515} y={299} size={1.05} />
            <Peak x={1244} y={227} size={1.32} />
          </g>
        )}
        <g className="paper-universe-shadow">
          <Ridge />
          <Ridge near />
        </g>
      </svg>
      <svg
        className="paper-universe-distance paper-universe-layer"
        style={{ "--paper-universe-depth": 0.49 } as CSSProperties}
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {!sea && <Meadow />}
        <Water
          sea={sea}
          banks={print ? "paper-universe-print-banks" : "paper-universe-banks"}
        />
        <g className="paper-universe-shadow">
          {(sea
            ? [
                [956, 486, 89],
                [995, 505, 70],
              ]
            : [
                [446, 525, 166],
                [381, 532, 224],
                [506, 531, 107],
                [587, 518, 66],
                [757, 481, 79],
                [939, 476, 136],
                [981, 487, 108],
                [910, 479, 67],
                [1114, 563, 193],
                [1039, 582, 116],
                [477, 615, 124],
                [391, 633, 176],
                [354, 654, 212],
                [946, 641, 86],
              ]
          ).map(([x, y, h], i) => (
            <Pine
              key={x}
              x={x}
              y={y}
              h={h}
              color={
                i % 3
                  ? "var(--paper-universe-fir)"
                  : "var(--paper-universe-hill)"
              }
            />
          ))}
        </g>
        <Landmark scene={scene} />
      </svg>
    </>
  );
}
