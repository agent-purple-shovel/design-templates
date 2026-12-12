import React, { memo } from "react";
import {
  TrainFront,
  Landmark,
  Trees,
  ShoppingBag,
  Flag,
  GraduationCap,
  Stethoscope,
  Ship,
  Trophy,
} from "lucide-react";

// Blocks include rear lanes, small lots and larger commercial footprints.
function Blocks({
  id,
  angle,
  unit,
}: {
  id: string;
  angle: number;
  unit: number;
}) {
  return (
    <pattern
      id={id}
      patternTransform={`rotate(${angle}) scale(${unit})`}
      width="162"
      height="108"
      patternUnits="userSpaceOnUse"
    >
      <rect width="162" height="108" fill="white" />
      {[0, 1, 2, 3].map((n) => (
        <g
          key={n}
          transform={`translate(${81 * (n % 2) + 2.2} ${n > 1 ? 56 : 2})`}
        >
          <rect
            width="77"
            height="50"
            rx="3"
            fill={n === 2 ? "#e5e8e9" : "#eaecee"}
          />
          <path
            fill={n === 1 ? "#dbe0e4" : "#dfe3e6"}
            d={
              [
                "M4 4h30v9h-8v8H4ZM40 4h32v16H40ZM5 29h16v16H5ZM26 28h22v18H26ZM54 28h18v17H54Z",
                "M4 4h12v40H4ZM21 5h12v16H21ZM22 26h11v18H22ZM42 4h29v9H54v19H42ZM42 36h29v9H42Z",
                "M4 3h20v15H4ZM4 24h20v21H4ZM30 4h42v17H30ZM31 27h28v18H31ZM63 27h9v18H63Z",
                "M4 4h15v17H4ZM23 5h12v16H23ZM39 5h32v16H39ZM5 28h14v17H5ZM24 28h13v17H24ZM44 29h27v16H44Z",
              ][n]
            }
          />
          <path
            d={n === 1 ? "M37 0v50" : "M0 24h77"}
            stroke="#fafbfc"
            strokeWidth="1.6"
          />
        </g>
      ))}
    </pattern>
  );
}
const districts = [
  "M-900 -600H-300L-191 -90L-259 11L-900 222Z",
  "M-380 22L-246 -62L-200 -120L146 -246L212 -44L-291 143Z",
  "M-400 155L32 71L90 770H-970Z",
  "M-6 122L322 60L680 700H38Z",
  "M318 245L980 36V770H610Z",
  "M140 -590H800V-238L170 -194Z",
];
const mainRoads = [
  "M-560 -495L-350 -122H-279L-246 -62L-131 254M-464 -460L-294 -159H-207L-142 20M-596 -122H-350L-297 -23L-278 54",
  "M-399 86L-300 50M-660 181L-300 50H-244L-232 45L-40 -25L0 -25M-558 212L-258 103L179 -56H700M-505 269L-125 132L120 43L386 43",
  "M-246 -62L176 -215H660M-224 -4L122 -130H650M-214 24L162 -113M-181 -86L-119 85L-101 134M-112 -112L-52 54L-11 164M-52 -134L7 32M4 -155L65 12M43 -168L107 16L161 37M105 -189L175 3",
  "M-125 100L107 16L68 -91L176 -130H649M-155 17L-125 100M-183 -150L-183 -620M-76 -124L-76 -610M19 -720V-198L-7 -149L-47 -135M104 -650V-189",
  "M-240 -198H319M-270 -257H620M-270 -311H620M-394 -382H690M-200 -458H670M189 -590V-130M237 -530V-74M294 -640V90M335 -710V206L538 563M399 -566V-130M463 -614V76M512 -331V219",
  "M294 -62H740M163 6H780M305 109H770M285 167H792M245 206H650M376 254H640M-70 112L-198 158L-358 -133M-445 263L-346 207L-272 166L-238 154M-554 373L-160 228L-55 190M-475 435L-126 291L45 229M-290 456L-88 362L-40 345M-198 158L28 580M-268 174L-22 626M-368 228L-127 670M-80 121L-44 190L35 389L96 582",
  "M-6 72L15 166L136 494L295 769M7 68L63 88L152 205L290 529M-130 -365H-357L-456 -544",
];
const freeway =
  "M-600 389Q-512 347 -440 311C-357 267 -359 161 -300 141S-121 95 -64 110S36 162 103 160S217 146 271 206S382 342 546 342L784 342";
const railway =
  "M-330 -460Q-182 -276 -243 -161T-238 44Q-211 117 -144 98L-2 46C105 7 123 42 209 42H237Q287 42 287 92V128Q287 151 318 151H730";
const yarra =
  "M-910 99C-750 90 -659 125 -573 155S-431 177 -368 144S-302 99 -249 105S-193 141 -111 108L-1 68Q45 54 88 87L171 155C229 207 230 240 304 267S467 334 514 253C556 175 458 154 506 90S582 62 570 -28S489 -137 548 -188S603 -256 522 -301S513 -391 594 -474L757 -702";
const gardens = [
  "M-160 -350H-90V-268H-160Z",
  "M40 -299H93V-209H40Z",
  "M201 -247H227V-205H201Z",
  "M115 -200H173V-142H123Z",
  "M179 -117H264V-69H179Z",
  "M175 -48H282V-1H175Z",
  "M32 89Q66 83 143 169L196 309L93 339L44 211Z",
  "M74 347L206 317L260 453L117 486Z",
  "M112 50H264Q278 93 260 140L174 143Z",
  "M-170 350L-84 511L-180 560L-260 382Z",
  "M-510 -363L-427 -211L-529 -166L-570 -280Z",
  "M-288 -411H-206V-301H-247Z",
  "M-255 263L-226 247L-198 300L-234 313Z",
  "M355 -398H451V-324H355Z",
  "M364 55H421V99H364Z",
  "M-434 249L-378 215L-357 255L-397 289Z",
  "M260 -441H318V-394H260Z",
  "M-58 -249H-14V-207H-58Z",
  "M-8 -190L65 -216L75 -193L5 -168Z",
];
const streets: [number, number, number, string][] = [
  [-50, -79, -20, "LONSDALE ST"],
  [-48, -29, -20, "BOURKE ST"],
  [-74, 76, -20, "FLINDERS ST"],
  [-26, -70, 70, "SWANSTON ST"],
  [-153, -39, 70, "KING ST"],
  [225, -135, 0, "VICTORIA PARADE"],
  [370, 1, 0, "BRIDGE RD"],
  [70, -262, 0, "QUEENSBERRY ST"],
  [-79, -252, -90, "ELIZABETH ST"],
  [290, -278, -90, "HODDLE ST"],
  [-253, 281, -22, "CITY RD"],
  [-150, 261, 62, "KINGS WAY"],
  [33, 230, 70, "ST KILDA RD"],
  [422, 202, 0, "SWAN ST"],
  [-364, -70, 61, "SPENCER ST"],
  [-265, 60, -20, "LA TROBE ST"],
  [93, -316, 0, "GRATTAN ST"],
  [389, -210, 0, "JOHNSTON ST"],
  [240, 10, 0, "WELLINGTON PDE"],
  [-185, -202, 0, "VICTORIA ST"],
  [105, 132, 39, "Yarra River"],
  [-410, 136, -18, "Yarra River"],
  [426, 315, 0, "Yarra River"],
  [-462, 13, -18, "Victoria Harbour"],
  [250, 380, 66, "PUNT RD"],
];
const areas: [number, number, string][] = [
  [-355, -163, "West Melbourne"],
  [-375, -20, "Docklands"],
  [-24, 8, "Melbourne"],
  [78, -341, "Carlton"],
  [201, -280, "Fitzroy"],
  [353, -179, "Collingwood"],
  [228, -26, "East Melbourne"],
  [405, 85, "Richmond"],
  [-125, 183, "Southbank"],
  [-239, 334, "South Melbourne"],
  [-394, 317, "Port Melbourne"],
  [243, 289, "Cremorne"],
  [-195, -296, "North Melbourne"],
  [513, -359, "Abbotsford"],
  [28, 415, "South Yarra"],
  [401, -425, "Clifton Hill"],
  [-352, -411, "Kensington"],
  [-693, 61, "West Melbourne"],
  [629, 169, "Hawthorn"],
  [-272, 518, "Albert Park"],
  [95, -484, "Parkville"],
];
const sights: [number, number, string, typeof TrainFront, string?][] = [
  [-77, 38, "Flinders Street", TrainFront],
  [-125, -171, "Queen Vic Market", ShoppingBag, "#a790c7"],
  [-301, -15, "Marvel Stadium", Trophy, "#8193b0"],
  [197, 93, "MCG", Trophy],
  [91, -236, "Carlton Gardens", Trees, "#5aa989"],
  [121, 250, "Royal Botanic Gardens", Trees, "#57a987"],
  [134, -85, "Parliament", Landmark],
  [-44, -340, "University of Melbourne", GraduationCap],
  [-282, 205, "Docks", Ship],
  [410, 135, "Richmond", TrainFront],
  [359, -89, "Epworth", Stethoscope, "#df8b85"],
  [-320, -272, "Flagstaff", Flag],
  [-411, 388, "Port Terminal", Ship],
];
export const City = memo(function City({
  simple,
  id,
}: {
  simple: boolean;
  id: string;
}) {
  const fill = (n: number) => `url(#${id}-${n})`;
  return (
    <g>
      <defs>
        {[0, -29, -20, -28, -20, -12, 7].map((angle, i) => (
          <Blocks
            key={i}
            id={id + "-" + i}
            angle={angle}
            unit={[0.84, 0.91, 0.64, 0.8, 0.85, 1, 0.8][i]}
          />
        ))}
      </defs>
      <rect x="-2000" y="-1600" width="4000" height="3200" fill={fill(0)} />
      {districts.map((d, i) => (
        <path key={d} d={d} fill={fill(i + 1)} />
      ))}
      <g fill="#b9e3cf" stroke="#f3faf6" strokeWidth="3">
        {gardens.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <path
        d="M40 -298L93 -209M40 -209L93 -298M179 -117L264 -69M179 -69L264 -117M54 149Q123 182 127 226T180 310M45 167Q95 220 93 339M51 209L152 179M74 273L161 218M87 317L168 245M115 50L258 140M174 143L260 55M-262 382L-85 511M-152 -272L-90 -350"
        fill="none"
        stroke="#eff6e9"
        strokeWidth="2"
      />
      <path
        d="M86 173Q145 177 129 209T86 173M102 262Q126 259 112 279T102 262M-237 393Q-205 360 -130 510T-237 393"
        fill="#92cee8"
      />
      <path d={yarra} fill="none" stroke="#b6e0ce" strokeWidth="34" />
      <path d={yarra} fill="none" stroke="#95d2f2" strokeWidth="22" />
      <path
        d="M-1700 -160L-608 -123L-570 -41L-474 -76L-461 -44L-551 -12L-542 10L-473 -15L-465 1L-535 29L-526 52L-333 -18L-327 2L-424 38L-418 52L-320 16L-316 34L-509 105L-485 159L-536 168L-578 57L-657 86L-622 180L-978 312L-1700 360ZM-701 417L-495 486L-30 900V1600H-1500Z"
        fill="#95d2f2"
      />
      <g fill="none" strokeLinejoin="round">
        {[12, 9].map((w) => (
          <path
            key={w}
            d={mainRoads.join(" ")}
            stroke={w === 12 ? "#d6dadc" : "white"}
            strokeWidth={w}
          />
        ))}
        <path d={railway} stroke="#c6cbd1" strokeWidth="6" />
        <path
          d={railway}
          stroke="#f3f4f6"
          strokeWidth="3"
          strokeDasharray="4 2"
        />
        {[14, 11, 1.4].map((w) => (
          <path
            key={w}
            d={
              freeway +
              " M-378 244C-331 182 -263 194 -309 151C-330 131 -298 113 -270 135Q-238 154 -196 150M260 196C288 222 344 196 354 239C360 283 286 251 298 214Q310 184 370 225"
            }
            stroke={w === 14 ? "#ccced1" : w === 11 ? "#fffefa" : "#f4dca8"}
            strokeWidth={w}
          />
        ))}
      </g>
      {[
        [-301, -15, 25],
        [197, 93, 32],
        [67, -261, 13],
        [34, 128, 12],
        [136, 78, 11],
        [148, 103, 10],
        [-365, -344, 18],
      ].map(([x, y, r]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(-20)`}>
          <ellipse
            rx={r}
            ry={r * 0.81}
            stroke="white"
            strokeWidth="3"
            fill="#c7d0d8"
          />
          <ellipse rx={r * 0.7} ry={r * 0.55} fill="#b2dbbe" />
        </g>
      ))}
      {!simple && (
        <g textAnchor="middle">
          {streets.map(([x, y, a, name]) => (
            <text
              key={x + name}
              transform={`translate(${x} ${y}) rotate(${a})`}
              fontSize={
                name.includes(" ") && name === name.toUpperCase() ? 8 : 11
              }
              fontStyle={name.startsWith("Yarra") ? "italic" : "normal"}
              fill={name === name.toUpperCase() ? "#889099" : "#3488b2"}
              letterSpacing=".5"
              stroke={name === name.toUpperCase() ? "#fffe" : "none"}
              strokeWidth="3"
              paintOrder="stroke"
            >
              {name}
            </text>
          ))}
          {sights.map(([x, y, name, Icon, colour]) => (
            <g transform={`translate(${x} ${y})`} key={name + x}>
              <circle
                r="10"
                fill={colour ?? "#8d9db3"}
                stroke="#fff"
                strokeWidth="1.5"
              />
              <Icon color="white" size={12} x="-6" y="-6" />
              <text
                y="22"
                fill={
                  colour === "#5aa989" || colour === "#57a987"
                    ? "#418768"
                    : "#6a7789"
                }
                fontSize="11"
                fontWeight="500"
                paintOrder="stroke"
                stroke="#ffffffdc"
                strokeWidth="3"
              >
                {name}
              </text>
            </g>
          ))}
        </g>
      )}
      {areas.map(([x, y, name]) => (
        <text
          x={x}
          y={y}
          textAnchor="middle"
          key={name + x}
          fill={x === -24 ? "#344156" : "#68778a"}
          fontWeight={x === -24 ? 700 : 600}
          fontSize={x === -24 ? 23 : 13}
          stroke="#ffffffde"
          strokeWidth="4"
          paintOrder="stroke"
          letterSpacing={x === -24 ? "-.6" : "1.2"}
        >
          {x === -24 ? name : name.toUpperCase()}
        </text>
      ))}
    </g>
  );
});
