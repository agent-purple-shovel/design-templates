import React from "react";
import { projects } from "./projects";

const ink = "#14130f";
const paper = "#fff6d9";
const series = Array.from({ length: 64 }, (_, i) => i);

function Spark({ x, y, r = 1 }: { x: number; y: number; r?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${r})`}
      d="M0 -40Q3 -3 36 0Q3 3 0 40Q-3 3 -36 0Q-3 -3 0 -40"
    />
  );
}

function Rush({ id }: { id: string }) {
  return (
    <>
      <defs>
        <pattern
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
          id={id + "-dots"}
          patternTransform="rotate(28)"
        >
          <circle r="1.55" cx="2.5" cy="2.5" />
        </pattern>
      </defs>
      <g fill={paper}>
        <g
          transform="translate(43 30) skewX(-12) scale(1.01 1.66)"
          fillRule="evenodd"
        >
          <path d="M0 100V0H44Q78 0 78 26Q78 44 62 49Q75 51 75 72V100H45V70Q45 61 35 61H30V100ZM30 19V41H37Q48 41 48 30Q48 19 37 19Z" />
          <path d="M81 0H111V69Q111 79 120 79T129 69V0H159V66Q159 102 120 102T81 66Z" />
          <path d="M240 31H211Q211 18 201 18Q192 18 192 25C192 38 242 33 242 68Q242 102 201 102Q161 102 161 66H191Q191 82 202 82Q212 82 212 74C212 59 162 65 162 29Q162 -2 201 -2Q240 -2 240 31Z" />
          <path d="M244 0H274V36H292V0H322V100H292V60H274V100H244Z" />
        </g>
        <text x="372" y="44" fontSize="22" fontWeight="bold">
          ®
        </text>
        <Spark x={338} y={299} r={1.6} />
        <Spark x={372} y={255} r={0.55} />
      </g>
      <g transform="translate(-28 24) rotate(-12 200 280) scale(1.09 1)">
        {/* Mane, tail and the far pair of legs */}
        <path d="M141 237C74 184 53 250 -24 202Q18 249 77 231L7 248Q50 256 89 239Q48 266 -21 259Q32 288 83 251Q50 284 8 289C86 293 86 234 141 256ZM152 294L118 336L64 351L42 376L63 374L69 363L134 353L182 311ZM226 285L282 324L333 302L352 303L363 292L342 289L287 299L262 266" />
        <path d="M306 183Q266 144 212 175L242 172L157 196L227 189L173 208L232 204L189 222L245 223Z" />
        {/* Gallop */}
        <path d="M-12 377L3 358L17 362L57 336L77 318L101 310C94 267 97 224 144 222C172 221 187 240 211 218C241 193 254 169 295 176L318 160L314 179L331 169L325 191Q335 197 338 210L366 246L361 257L347 261L337 248L316 241Q307 248 292 223Q282 248 269 261L332 265L387 245L402 247L414 264L394 263L386 257L337 286L257 289C243 310 218 308 201 302Q175 293 148 304L126 329L87 333L62 350L32 363L14 377Z" />
        <path
          fill={projects[0].ink}
          d="M321 204L331 206L326 210L322 209ZM355 244L359 249L351 246ZM307 220Q310 238 322 237Q309 243 307 220ZM267 237Q260 255 236 272Q248 257 267 237ZM231 293L214 295L246 296L253 289ZM123 255Q129 226 162 235Q138 234 123 255ZM132 310L111 319L119 299L117 314ZM187 268L151 281L171 278L159 289Z"
        />
        <path
          fill={projects[0].ink}
          d="M302 185Q269 173 225 221L259 199L243 215ZM-20 277L177 257L22 281L148 270L-22 293ZM57 304L181 282L78 304ZM72 247L177 242L85 252ZM168 237L263 218L170 242Z"
        />
        <path
          fill={`url(#${id}-dots)`}
          d="M0 284L167 235L240 243L223 281L110 316L-10 311Z"
        />
        {series.slice(0, 28).map((i) => (
          <path
            key={i}
            d={`M-12 ${210 + i * 6}l${75 + ((i * 57) % 146)} -${7 + (i % 5)}L-12 ${211 + i * 6 + (i % 3)}Z`}
          />
        ))}
      </g>
      <g fill={paper}>
        <text
          x="14"
          y="461"
          fontWeight="900"
          fontSize="39"
          letterSpacing="-3"
          fontStyle="italic"
        >
          RUSH HOUR
        </text>
        <text x="16" y="483" fontSize="13" fontWeight="700" letterSpacing="1">
          NIGHT RUN / MELBOURNE
        </text>
        <text
          x="383"
          y="459"
          textAnchor="end"
          fontSize="29"
          fontWeight="900"
          letterSpacing="-2"
        >
          21.03.26
        </text>
        <text
          x="383"
          y="483"
          textAnchor="end"
          fontSize="13"
          letterSpacing="1.3"
        >
          SPEEDWAY
        </text>
      </g>
    </>
  );
}

function Echo() {
  return (
    <g fill={paper}>
      <text x="15" y="35" fontSize="16">
        FIELDWORK AUDIO
      </text>
      <text x="381" y="35" textAnchor="end" fontSize="16">
        STEREO (06)
      </text>
      <g fill="none" stroke={paper} strokeWidth="3">
        {series.map((i) => {
          const t = i / 63;
          return (
            <path
              key={i}
              d={`M-25 ${108 + t * 190}C120 ${350 - t * 490} 157 ${-135 + t * 575} 241 ${172 + t * 150}S353 ${380 - t * 520} 430 ${230 - t * 140}`}
            />
          );
        })}
      </g>
      <text x="8" y="474" fontSize="154" letterSpacing="-13" fontWeight="700">
        Echo
      </text>
      <Spark x={363} y={377} r={0.78} />
    </g>
  );
}
function Luck() {
  return (
    <>
      <text
        fontSize="87"
        x="12"
        y="95"
        fontWeight="1000"
        letterSpacing="-7"
        textLength="368"
        lengthAdjust="spacingAndGlyphs"
      >
        Bad Luck
      </text>
      <g transform="rotate(10 190 270)">
        <path d="M40 300L58 113L165 180Q205 171 237 183L355 110L350 304C341 471 58 466 40 300" />
        {[133, 255].map((x) => (
          <g key={x} transform={`translate(${x} 259) rotate(16)`}>
            <ellipse rx="46" ry="62" fill={paper} />
            <ellipse rx="22" ry="48" />
            <Spark x={7} y={-20} r={0.32} />
          </g>
        ))}
        <path
          fill={paper}
          d="M77 310Q207 390 314 310C269 435 127 420 77 310Z"
        />
        <path
          stroke={ink}
          strokeWidth="5"
          d="M127 335L149 380M172 341L181 394M220 341L215 394M268 332L249 387"
        />
        <path d="M180 318L212 318L195 334Z" fill={projects[2].ink} />
        <path
          stroke={ink}
          strokeWidth="7"
          d="M85 323L-30 283M99 331L-15 343M311 321L421 270M303 335L419 329"
        />
      </g>
      <text
        x="200"
        y="478"
        textAnchor="middle"
        fontSize="22"
        fontWeight="700"
        letterSpacing="4"
      >
        SOCIAL CLUB ★ 09
      </text>
    </>
  );
}
function Bloom() {
  return (
    <>
      <g transform="translate(198 299) rotate(-18)">
        {series.slice(0, 11).map((i) => (
          <path
            key={i}
            transform={`rotate(${(360 * i) / 11})`}
            d="M-9 5C-89 -102 -83 -249 -20 -223Q0 -273 28 -223C94 -232 69 -105 9 5"
            fill={i % 2 ? paper : ink}
          />
        ))}
        <circle r="87" fill="#d9ff28" />
        {series.map((i) => (
          <circle
            key={i}
            cx={Math.sqrt(i) * 10 * Math.cos(i * 2.4)}
            cy={Math.sqrt(i) * 10 * Math.sin(i * 2.4)}
            r={3 + i / 30}
          />
        ))}
      </g>
      <text
        x="12"
        y="86"
        fontSize="99"
        fontFamily="Georgia,serif"
        fontStyle="italic"
        letterSpacing="-7"
        textLength="370"
        lengthAdjust="spacingAndGlyphs"
      >
        In Bloom
      </text>
      <Spark x={51} y={135} r={0.75} />
      <Spark x={346} y={445} r={0.7} />
    </>
  );
}
function Orbit() {
  return (
    <>
      <text x="5" y="121" fontWeight="700" letterSpacing="-11" fontSize="145">
        Orbit
      </text>
      <text x="345" y="62" fontSize="46">
        ®
      </text>
      <g transform="translate(198 288)">
        {series.slice(0, 24).map((i) => (
          <ellipse
            key={i}
            rx="192"
            ry="55"
            fill="none"
            stroke={ink}
            strokeWidth="9"
            transform={`rotate(${i * 6 - 74})`}
          />
        ))}
      </g>
      <text x="16" y="481" fontSize="16" fontWeight="700">
        EDITIONS
      </text>
      <text x="386" y="481" textAnchor="end" fontSize="16">
        VOL. 04
      </text>
    </>
  );
}

export function Plates({ id }: { id: string }) {
  return (
    <svg width="0" height="0" aria-hidden="true" className="afterimage-plates">
      <defs>
        <filter id={id + "-noise"} x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".78"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="linear" slope="4" intercept="-1.5" />
            <feFuncG type="linear" slope="4" intercept="-1.5" />
            <feFuncB type="linear" slope="4" intercept="-1.5" />
          </feComponentTransfer>
        </filter>
        {[<Rush id={id} />, <Echo />, <Luck />, <Bloom />, <Orbit />].map(
          (art, i) => (
            <symbol key={i} id={id + "-" + i} viewBox="0 0 400 500">
              <rect width="400" height="500" fill={projects[i].ink} />
              <g fontFamily="Arial, sans-serif" fill={ink}>
                {art}
              </g>
              <rect
                width="400"
                height="500"
                filter={`url(#${id}-noise)`}
                opacity=".27"
                fill="none"
              />
            </symbol>
          ),
        )}
      </defs>
    </svg>
  );
}
export function Print({
  id,
  index,
  detail = false,
}: {
  id: string;
  index: number;
  detail?: boolean;
}) {
  return (
    <svg
      viewBox={detail ? "90 150 220 220" : "0 0 400 500"}
      aria-hidden="true"
      className="afterimage-print"
    >
      <use width="400" height="500" href={`#${id}-${index}`} />
    </svg>
  );
}
