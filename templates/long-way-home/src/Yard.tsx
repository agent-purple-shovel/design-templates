import { paper, blue, range } from "./ink";

function Wagon({ x, hatch }: { x: number; hatch: string }) {
  return (
    <g transform={`translate(${x} 0)`}>
      {[-48, 48].map((n) => (
        <g key={n}>
          <circle cx={n} cy="352" r="14" fill={blue} />
          <circle cx={n} cy="352" r="9" stroke={paper} fill="none" />
          <circle cx={n} cy="352" r="3" />
        </g>
      ))}
      <path d="M-83 342H84M-84 348H85" strokeWidth="4" />
      <path d="M-77 340V282H76V340Z" />
      {range(7).map((i) => (
        <path key={i} d={"M-77 " + (287 + i * 8) + "h153"} strokeWidth="1" />
      ))}
      <path d="M-77 340L-20 282H21L76 340V284H-77Z" fill={hatch} />
      {[-73, -21, 21, 73].map((n) => (
        <path key={n} d={`M${n} 282v58`} strokeWidth="4" />
      ))}
      <rect x="-17" y="297" width="34" height="21" />
      <path d="M-12 303H12M-10 307H9M-6 312H6" strokeWidth="1.3" />
    </g>
  );
}
export function Yard({ hatch }: { hatch: string }) {
  return (
    <g stroke={blue} strokeWidth="2" fill={paper}>
      <g fill="none" strokeWidth="1.4">
        {range(10).map((i) => (
          <path key={i} d={`M0 ${358 + i * i * 1.45}h1440`} />
        ))}
        {range(21).map((i) => (
          <path key={i} d={`M${i * 72} 355l${(i - 10) * 53} 125`} />
        ))}
        {range(7).map((i) => (
          <path
            key={i}
            d={`M${i * 225} 358l-407 122h31l379-122`}
            fill={hatch}
            strokeWidth="2"
          />
        ))}
      </g>
      <g fill="none">
        <path
          d="M-20 19Q182 174 395 130T853 99M-20 26Q182 194 395 137T853 104M-20 37Q182 199 395 144T853 109"
          strokeWidth="1.4"
        />
        <path d="M391 107V355M61 46V342" strokeWidth="6" />
        {[62, 78, 94].map((y) => (
          <path
            key={y}
            d={`M22 ${y}h78m-70 0v-7m60 7v-7M366 ${y + 61}h50m-44 0v-6m38 6v-6`}
            strokeWidth="3"
          />
        ))}
        <path d="M31 98L61 121L90 98M370 156L391 175L412 156" />
      </g>
      <path d="M104 238L175 65L231 238H211L175 110L127 238Z" fill={hatch} />
      <path d="M55 184L312 39L319 53L66 207Z" strokeWidth="3" />
      <path
        d="M65 181l22 11 1-24 23 10 1-24 23 10 1-24 23 10 1-24 23 10 1-24 23 10 1-24 23 10 1-24 23 10 1-24 23 10 1-24 23 9 1-22"
        fill="none"
      />
      <path
        d="M59 181L172 23L316 44M175 132L172 23L93 164M180 131L172 23L250 74M306 61V157H316V51M311 159v8q0 10 7 2"
        fill="none"
      />
      <circle cx="312" cy="48" r="6" />
      <circle cx="174" cy="28" r="6" />
      <path d="M114 139H204V195H114Z" />
      <path d="M111 134H209V140H111Z" fill={blue} />
      <path d="M118 165H199V190H118Z" fill={hatch} />
      {range(5).map((i) => (
        <rect key={i} x={120 + i * 16} y="143" width="12" height="17" />
      ))}
      <path d="M809 184L830 154H920L941 184H928V218H823V184Z" />
      <path d="M809 184L830 154H920L941 184Z" fill={hatch} />
      {range(6).map((i) => (
        <rect key={i} x={830 + i * 16} y="187" width="12" height="15" />
      ))}
      {range(10).map((i) => (
        <Wagon key={i} x={i * 166 - 51} hatch={hatch} />
      ))}
      <g transform="translate(542 0)">
        <path d="M-46 342V240H45V342Z" />
        <path d="M-52 241V233Q0 219 53 233V241Z" fill={hatch} />
        <path d="M-36 249H-9V280H-36ZM4 249H34V280H4Z" fill={hatch} />
        <path d="M-43 289H44V334H-43Z" fill={hatch} />
        <path d="M71 294V250H98V294M119 290L113 235H144L138 290" />
        <path d="M110 236v-8h37v8ZM66 254q18-26 37 0Z" fill={blue} />
        <rect x="44" y="275" width="116" height="63" rx="9" />
        <path d="M44 312H160V338H44Z" fill={hatch} />
        <path
          d="M45 290H159M55 276V338M106 276V338M144 276V338M-51 340H179"
          strokeWidth="4"
        />
        {[-20, 36, 92, 141].map((x, i) => (
          <g
            key={x}
            transform={`translate(${x} 344) scale(${i === 3 ? 0.78 : 1})`}
          >
            <circle r="24" strokeWidth="4" />
            {range(8).map((j) => (
              <path key={j} d="M-21 0H21" transform={`rotate(${j * 22.5})`} />
            ))}
            <circle r="7" fill={blue} />
          </g>
        ))}
        <path d="M-21 344L92 348" strokeWidth="6" />
      </g>
      <path d="M123 389H369L275 434H0Z" strokeWidth="3" />
      <path d="M126 395H343L269 426H45Z" fill={hatch} />
      <path d="M214 381V302H276V381H214Z" />
      <path d="M210 302L247 275L282 302Z" fill={hatch} />
      <rect x="225" y="314" width="40" height="29" fill={hatch} />
      <path d="M232 344V315M248 344V315M225 329H265M215 353H275M215 365H275" />
    </g>
  );
}
