import React, { useId } from "react";

// Tapered cuts follow the curvature of each surface.
function repeat(count: number, draw: (n: number) => React.ReactNode) {
  return Array.from({ length: count }, (_, i) => <g key={i}>{draw(i)}</g>);
}

function Frond({ transform }: { transform: string }) {
  return (
    <g transform={transform}>
      <path d="M0 1Q16 -48 6 -103Q20 -63 4 0Z" />
      {repeat(9, (i) => (
        <g
          transform={`translate(${i < 3 ? i * 2 : 5} ${-i * 9}) scale(${1 - i * 0.07})`}
        >
          <path d="M0 0Q-17 -12 -27 -38Q-13 -12 1 -4L-13 -33L3 -6Q-1 -23 -4 -42Q0 -15 4 -4Q27 -23 34 -35Q27 -20 5 0L20 -30Z" />
          <path d="M-17 -20L-24 -46L-14 -17L-32 -31ZM20 -16L40 -28L17 -12L26 -37Z" />
        </g>
      ))}
    </g>
  );
}
function Pear() {
  return (
    <g transform="translate(12 0) rotate(-12 126 166)">
      <path d="M113 87Q119 48 98 24L105 19Q131 50 121 89Z" />
      <path d="M115 49Q74 6 15 61C52 53 69 90 115 49Z" />
      <path
        fill="var(--paper)"
        d="M109 48Q76 32 29 57Q64 43 109 50L87 56L103 49L70 60L94 48L70 44L87 45L66 34Z"
      />
      <path d="M109 73C70 76 90 113 55 147C14 187 42 252 99 248C139 258 192 241 190 193C186 152 157 148 146 107Q138 68 109 73Z" />
      <g fill="var(--paper)">
        <path d="M98 91Q104 83 121 87Q96 99 92 122C85 142 48 158 50 197Q48 166 67 149Q90 122 90 100Z" />
        {repeat(11, (i) => (
          <path
            transform={`translate(${i * 3.65} ${i * 1.5})`}
            d="M103 104C94 142 44 155 68 204C47 164 86 143 95 124Z"
          />
        ))}
        {repeat(10, (i) => (
          <path
            transform={`translate(${i * 3.9} ${i * 0.7})`}
            d="M129 139Q94 193 130 229Q100 192 129 139Z"
          />
        ))}
        <path d="M49 210Q66 242 102 241Q64 237 49 210M140 233Q190 213 174 170Q196 214 140 233" />
        {repeat(95, (i) => (
          <ellipse
            cx={72 + ((i * 47) % 93)}
            cy={153 + ((i * 29) % 68)}
            rx={0.6 + (i % 3) * 0.35}
            ry={1.5}
          />
        ))}
      </g>
      <path d="M103 243L94 257L105 251L116 257L111 242Z" />
    </g>
  );
}

function Fennel() {
  return (
    <g transform="rotate(26 274 164)">
      <Frond transform="translate(286 96) rotate(22) scale(.89)" />
      <Frond transform="translate(320 118) rotate(48) scale(.92)" />
      <Frond transform="translate(244 86) rotate(-21) scale(.85)" />
      <Frond transform="translate(264 108) rotate(4) scale(.98)" />
      <Frond transform="translate(331 148) rotate(74) scale(.75)" />
      <path
        stroke="currentColor"
        strokeWidth="9"
        fill="var(--paper)"
        d="M228 240Q242 254 274 243C300 227 341 226 331 167L359 126L348 123L316 151L334 86L321 81L293 140L302 59L286 59L267 132L258 74L243 72L241 131L209 89L199 98L221 153Q182 193 228 240Z"
      />
      <path d="M229 242Q176 181 238 141L210 105L243 138Q199 200 240 238L233 192L247 239Q307 189 247 141L246 91L256 142Q279 158 281 177L291 91L289 145L300 152L323 101L308 151Q335 195 281 222Q348 192 324 158L345 135Q328 152 330 170Q341 210 284 231L274 247L229 249Z" />
      <path d="M250 244Q220 175 243 147Q289 179 250 244M277 218Q298 180 285 146Q323 179 277 218" />
      <g fill="var(--paper)">
        {repeat(6, (i) => (
          <path
            transform={`translate(${i * 3.3} 0)`}
            d="M242 159Q233 185 247 228Q237 184 242 159"
          />
        ))}
        {repeat(5, (i) => (
          <path
            transform={`translate(${i * 2.7} 0)`}
            d="M289 158Q295 182 277 212Q299 185 289 158"
          />
        ))}
        <path d="M234 241Q263 245 282 225L270 240Z" />
      </g>
      {repeat(5, (i) => (
        <path
          transform={`translate(${i * 3.2} 0)`}
          d="M226 153Q192 186 227 230Q197 188 226 153"
        />
      ))}
    </g>
  );
}
export default function Woodcut() {
  const id = useId();
  return (
    <svg className="woodcut" viewBox="0 -10 420 292" aria-hidden="true">
      <defs>
        <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".34"
            numOctaves="3"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="2.7"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
      <g fill="currentColor" filter={`url(#${id})`}>
        {repeat(13, (i) => (
          <path
            transform={`translate(${(i * 17) % 37} ${232 + i * 2.6}) scale(${1 - (i % 4) * 0.08} 1)`}
            d="M27 1Q166 -4 373 3L125 2Z"
          />
        ))}
        <Pear />
        <Fennel />
      </g>
    </svg>
  );
}
