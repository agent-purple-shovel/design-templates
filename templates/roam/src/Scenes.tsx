import { useId } from "react";
import type { Stop } from "./trip";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export function Scene({ kind }: { kind: number }) {
  return (
    <svg
      className="roam-scene"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 100 76"
      aria-hidden="true"
    >
      <path fill="#9cdbee" d="M0 0h100v76H0z" />
      <circle cx="72" cy="17" r="10" fill="#ffcc50" />
      <path fill="#fffbe8" d="M6 16q16 -13 24 -4l14 3ZM52 24q23 -9 27 -1Z" />
      <path fill="#4c94ad" d="M0 18l21 4 15 12 18 -1 28 11H0Z" />
      <path fill="#165a7d" d="M0 26l34 10 17 8H0" />
      <path fill="#008bcc" d="M0 43h100v33H0Z" />
      <path fill="#55d4d7" d="M0 55l100 -8v29H0" />
      <path
        stroke="#fff9dc"
        d="M54 51h22m-68 -4h26m8 12h32m12 -4h13M11 53h11"
      />
      {(kind === 0 || kind === 3) && (
        <>
          <path fill="#f7cd89" d="M0 38Q51 45 100 32V76H0" />
          <path fill="#f89b51" d="M0 44l100 14v18H0" />
          <path fill="#fffbdd" d="M0 38l100 16v22H0Z" />
          {range(7).map((i) => (
            <path
              key={i}
              d={`M${i * 20} 37l-44 44`}
              stroke="#f9997f"
              strokeWidth="4"
            />
          ))}
          <ellipse cx="48" cy="56" rx="34" ry="12" fill="#b5683f" />
          <ellipse cx="45" cy="53" rx="33" ry="12" fill="#196389" />
          <ellipse cx="45" cy="52" rx="30" ry="10" fill="#fffbde" />
          {kind === 0 ? (
            <>
              <path
                d="M63 36q23 -6 8 9l-11 1"
                stroke="white"
                strokeWidth="5"
                fill="none"
              />
              <path fill="#ebb585" d="M21 31Q20 59 44 57Q65 57 66 31" />
              <path fill="#fff9e8" d="M22 31Q26 52 42 53Q60 53 64 31" />
              <ellipse cx="44" cy="31" rx="23" ry="10" fill="white" />
              <ellipse cx="44" cy="31" rx="20" ry="8" fill="#823f20" />
              <ellipse cx="44" cy="31" rx="18" ry="6" fill="#ce7735" />
              <path fill="#fff9dc" d="M46 36Q24 28 43 30Q59 24 46 36" />
              <path fill="#ffbb23" d="M64 69Q85 39 104 58L95 76H64" />
              <path
                stroke="#b36422"
                strokeWidth="3"
                d="M73 61l5 11m4 -17 4 11m5 -13 5 9"
              />
            </>
          ) : (
            range(10).map((i) => (
              <ellipse
                key={i}
                cx={25 + ((i * 14) % 44)}
                cy={47 + ((i * 13) % 11)}
                rx="8"
                ry="5"
                fill={["#ee5631", "#397444", "#f7d078"][i % 3]}
              />
            ))
          )}
          <path
            d="M-4 0q27 7 22 36L4 17l-2 24M100 0q-19 -4 -24 10l15 -4 -7 13Z"
            fill="#236849"
          />
        </>
      )}
      {(kind === 1 || kind === 5) && (
        <>
          <path
            fill="#1d6549"
            d="M0 66L12 18 18 63 30 29 33 76H0M80 76L92 18 98 67 100 39V76"
          />
          <path fill="#f8bb62" d="M22 76V39H69V76" />
          <path fill="#fff8ce" d="M22 76V39H57V76" />
          <path fill="#ef9b35" d="M20 39Q22 -1 43 10Q59 9 60 39" />
          {range(4).map((i) => (
            <path
              key={i}
              d={`M40 10Q${i * 11 + 20} 15 ${i * 10 + 25} 39`}
              stroke={i % 2 ? "#2c8676" : "#fff0a1"}
              fill="none"
              strokeWidth="4"
            />
          ))}
          <path d="M37 12v-7h6v7M64 76V23H81V76M18 40h43v5H18" fill="#fff2bb" />
          <path d="M62 23l11 -15 10 15zm-46 42 22 -13 24 13" fill="#e47b44" />
          <path
            d="M33 76V66a5 5 0 0 1 10 0v10M69 38v-7a4 4 0 0 1 8 0v7M69 55v-7a4 4 0 0 1 8 0v7"
            fill="#314050"
          />
          <path d="M60 41h25M60 59h25" stroke="#ec9e56" strokeWidth="3" />
          <path d="M0 53q23 -9 24 23H0M71 76q3 -18 29 -22v22" fill="#326337" />
        </>
      )}
      {kind === 2 && (
        <>
          <path d="M0 76V53Q49 69 100 55V76" fill="#ffe3a6" />
          {[83, 17, 52].map((x, i) => (
            <g
              key={x}
              transform={`translate(${x} ${i === 2 ? 30 : 42}) scale(${i === 2 ? 1 : 0.58})`}
            >
              <path stroke="#9e6b33" strokeWidth="3" d="M0 0v42" />
              <path fill="#f65a29" d="M-31 12Q-3 -15 31 12Z" />
              <path fill="#fff7d3" d="M-19 12Q0 -15 19 12H8L0 -1 -8 12" />
              <path d="M-28 30h23l7 8h-25Z" fill="#f9642e" />
            </g>
          ))}
        </>
      )}
      {kind === 4 && (
        <>
          <path fill="#fff8d0" d="M26 54L58 6V54M61 16L82 54H61" />
          <path fill="#183e65" d="M19 57H86L76 64H29" />
        </>
      )}
    </svg>
  );
}
export function RouteMap({ list }: { list: Stop[] }) {
  const id = useId();
  const coast =
    "M0 0H440V96Q398 102 386 143T331 162Q286 144 277 175T208 188L189 184Q161 192 159 203L143 202Q122 182 91 194L62 211 40 214 0 242Z";
  return (
    <svg className="roam-map" viewBox="0 0 440 260" aria-hidden="true">
      <defs>
        <clipPath id={id}>
          <path d={coast} />
        </clipPath>
      </defs>
      <path fill="#9cdef1" d="M0 0h440v260H0Z" />
      <path d={coast} fill="#f6ebce" stroke="#ccf3ee" strokeWidth="14" />
      <g clipPath={`url(#${id})`}>
        <path
          fill="#c3dca6"
          d="M0 0h172l-20 37 -59 20 -27 71 -66 39ZM234 0h210v175l-43 -12 -19 -69 -36 -75 -78 10ZM150 139l66 9 -48 54 -58 -21Z"
        />
        {range(185).map((i) => (
          <rect
            key={i}
            x={(i * 79) % 430}
            y={(i * 31) % 191}
            width={5 + (i % 11)}
            height={4 + (i % 8)}
            rx="2"
            fill={i % 3 ? "#edd6ab" : "#e6c498"}
            transform={`rotate(${(i % 3) * 30 - 25} ${(i * 79) % 430} ${(i * 31) % 191})`}
          />
        ))}
        {range(9).map((i) => (
          <path
            key={i}
            transform={`translate(${i * 55 - 52} 0)`}
            d={
              i % 2
                ? "M10 0q70 44 9 91t23 117"
                : "M65 0L22 28Q-12 45 44 89T15 199"
            }
            strokeWidth="3"
            stroke="#fffdf5"
            fill="none"
          />
        ))}
        <path
          d="M-6 89Q60 12 111 43T253 49T365 39L442 20M-5 153L85 94Q125 79 145 102T276 102L455 51M-2 210L70 164 145 174Q173 136 224 148T346 135L454 79"
          fill="none"
          stroke="#fffdf4"
          strokeWidth="6"
        />
        <path
          d="M-9 130Q92 118 123 75C160 24 111 22 96 58S168 107 194 71 255 9 277 50 241 123 295 132 327 29 452 67"
          fill="none"
          stroke="#ffbf64"
          strokeWidth="5"
        />
      </g>
      <text
        x="314"
        y="228"
        fontFamily="Georgia,serif"
        fontSize="15"
        fontStyle="italic"
        fill="#357791"
        letterSpacing="1"
      >
        Tyrrhenian Sea
      </text>
      <path d="M62 233l9 -16v16zm12 -12 7 12h-7" fill="white" />
      <path d="M59 235h25l-6 4H63" fill="#5589a0" />
      {list.map((a, i) => {
        const b = list[i + 1];
        if (!b) return null;
        const d = `M${a.x} ${a.y} Q${(a.x + b.x) / 2 - 18} ${(a.y + b.y) / 2 - 20} ${b.x} ${b.y}`;
        return (
          <g key={a.id}>
            <path d={d} stroke="white" strokeWidth="6" fill="none" />
            <path
              d={d}
              fill="none"
              stroke="#105ad2"
              strokeWidth="3.5"
              strokeDasharray="5 5"
              strokeLinecap="round"
            />
          </g>
        );
      })}
      {list.map(({ id, x, y }, i) => (
        <g key={id} transform={`translate(${x} ${y})`}>
          <circle r="15" fill="#4b443b" opacity=".2" cy="3" />
          <circle r="14" fill="#105ad2" stroke="white" strokeWidth="3" />
          <text
            y="5"
            textAnchor="middle"
            fill="white"
            fontSize="14"
            fontWeight="700"
          >
            {i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}
export function Travellers() {
  return (
    <div className="roam-people" aria-label="Mia and Luca">
      {["Mia", "Luca"].map((name, i) => (
        <svg key={name} viewBox="0 0 36 36" aria-hidden="true">
          <circle cx="18" cy="18" r="18" fill={i ? "#a7d8ea" : "#ffca67"} />
          <path
            d={i ? "M8 20Q3 2 17 5Q31 1 27 21" : "M4 32Q3 3 17 4Q32 2 32 33"}
            fill={i ? "#382827" : "#7b3e2a"}
          />
          <path d="M14 20h8v9h-8z" fill="#cf7652" />
          <ellipse
            cx="18"
            cy="16"
            rx="8"
            ry="10"
            fill={i ? "#de8e5f" : "#ffbc86"}
          />
          <path
            d="M9 15Q8 3 20 5Q30 5 27 14L20 9 18 12 16 10Z"
            fill={i ? "#382827" : "#7b3e2a"}
          />
          <path
            d="M4 36Q6 27 14 26Q18 30 22 26Q31 27 33 36"
            fill={i ? "#105fa9" : "#f45130"}
          />
          <path d="M15 16v2m6 -2v2m-5 3q2 2 4 0" fill="none" stroke="#562e29" />
        </svg>
      ))}
    </div>
  );
}
