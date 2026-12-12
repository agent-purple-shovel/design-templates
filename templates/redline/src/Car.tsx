import { memo } from "react";

function Wheel({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${w / 100} ${h / 100})`}>
      <circle r="100" fill="#060608" />
      <circle r="94" stroke="#242124" strokeWidth="6" fill="none" />
      <circle
        r="89"
        stroke="#e6673f"
        strokeDasharray="80 30 3 5 3 5 3 150"
        fill="none"
        strokeWidth="2"
      />
      <circle r="75" fill="url(#redline-rim)" />
      <circle r="68" stroke="#000" strokeWidth="5" fill="#393033" />
      <circle
        r="56"
        stroke="#a39388"
        strokeDasharray="1 6"
        fill="#161618"
        strokeWidth="9"
      />
      <path d="M40 -41 Q76 -20 51 38 L32 26 30 -24Z" fill="#ff4515" />
      <g className="redline-spin">
        {Array.from({ length: 10 }, (_, i) => (
          <path
            key={i}
            transform={`rotate(${36 * i})`}
            d="M-8 0 -14 -68 -7 -69 2 -23 13 -69 18 -66 7 -6Z"
            fill="#171519"
            stroke="#685750"
            strokeWidth="1.5"
          />
        ))}
      </g>
      <circle r="20" fill="#100c0d" stroke="#897568" strokeWidth="3" />
      <path d="M-11 -6 0 -13 11 -6 11 7 0 13 -11 6Z" fill="#db3515" />
      <circle r="6" />
    </g>
  );
}

export const Car = memo(function Car() {
  return (
    <svg className="redline-car" viewBox="0 0 1000 367" aria-hidden="true">
      <defs>
        <linearGradient id="redline-paint" x2=".15" y2="1">
          <stop stopColor="#ffca83" />
          <stop offset=".12" stopColor="#ff4311" />
          <stop offset=".38" stopColor="#e21d06" />
          <stop offset=".52" stopColor="#ff5020" />
          <stop offset=".68" stopColor="#9d0906" />
          <stop offset="1" stopColor="#380408" />
        </linearGradient>
        <linearGradient id="redline-glass" x2=".22" y2=".9">
          <stop stopColor="#c46247" />
          <stop offset=".35" stopColor="#4a2524" />
          <stop offset=".6" stopColor="#211a20" />
          <stop offset="1" stopColor="#08090e" />
        </linearGradient>
        <linearGradient id="redline-rim" x2=".7" y2=".95">
          <stop stopColor="#f4bc96" />
          <stop offset=".28" stopColor="#534241" />
          <stop offset=".56" stopColor="#09080b" />
          <stop offset="1" stopColor="#a0806c" />
        </linearGradient>
        <linearGradient id="redline-side" x2="0" y2="1">
          <stop stopColor="#08080b" />
          <stop offset=".32" stopColor="#322e34" />
          <stop offset=".39" stopColor="#101014" />
          <stop offset="1" stopColor="#050507" />
        </linearGradient>
        <radialGradient id="redline-shadow">
          <stop offset=".64" />
          <stop offset="1" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse
        cx="490"
        cy="286"
        rx="518"
        ry="60"
        transform="rotate(-6 490 286)"
        fill="url(#redline-shadow)"
      />
      <path
        d="M62 236Q44 329 106 324L414 330 901 255 957 212 928 89 327 131Z"
        fill="#070609"
      />
      <path
        d="M789 116 784 53 755 48 742 27 936 6 981 10 979 68 921 72 913 46 893 49 907 100 878 96 866 50 807 55 816 97"
        fill="#0b0a0c"
      />
      <path
        d="M744 28 936 6 981 10 920 17Z M918 24 975 15 973 23 933 31Z"
        fill="#ff5924"
      />
      <path d="M927 65 930 36 976 26 974 60Z" fill="#272127" />
      <path
        d="M938 58 946 39 952 38 944 57ZM949 56 957 37 963 36 955 55Z"
        fill="ivory"
      />
      <path
        fill="url(#redline-paint)"
        d="M34 278 46 202 Q46 175 84 165 L147 132 247 112 394 39 Q423 24 506 20 L551 17 538 4 571 16 Q635 10 703 36 L818 72 916 72 Q952 76 952 110 L962 151 955 202 928 215 Q933 96 857 99 Q775 103 780 247 L498 304 Q508 146 403 142 Q307 144 298 295 L177 300Z"
      />
      <path
        d="M139 139 255 113 405 39 Q480 20 626 23 Q556 10 420 27 L389 38 243 109 152 129Z"
        fill="#ffb87b"
      />
      <path
        d="M252 111 405 40 Q469 28 579 29 L449 113 393 122Z"
        fill="url(#redline-glass)"
        stroke="#11090c"
        strokeWidth="5"
      />
      <path
        d="M286 97 405 41 483 34 359 101Z M366 106 515 33 552 32 437 104Z"
        fill="#ffc4a0"
        opacity=".12"
      />
      <path d="M365 56 404 38 583 26 553 46Z" fill="#111014" />
      <text
        x="409"
        y="52"
        transform="rotate(-4 409 52) skewX(-23)"
        fontSize="14"
        fontWeight="900"
        letterSpacing="4"
        fill="#fff2d4"
      >
        VECTOR
      </text>
      <path
        d="M246 111 256 96 221 91 Q204 70 254 79 L271 94 271 104Z"
        fill="#110c10"
      />
      <path
        d="M405 118 351 110 312 109 321 106 392 111 425 117"
        fill="#08080a"
      />
      <path d="M466 116 586 32 Q613 22 682 42 L817 87 773 92Z" fill="#0e0d11" />
      <path
        d="M499 105 597 37 Q624 32 653 42 L681 93Z"
        fill="url(#redline-glass)"
      />
      <path
        d="M674 45 775 81 700 89Z M610 39 514 104 541 102 636 39Z"
        fill="#472628"
      />
      <path
        d="M537 103 613 41 627 39 548 103 M561 101 628 40 631 40 570 101"
        fill="#ff9e65"
        opacity=".22"
      />
      <path
        d="M454 113 584 30 523 58 458 106 401 125 166 132 67 176 236 191 290 168 374 144Z"
        fill="#fd3810"
      />
      <path
        d="M60 176 158 130 238 112 271 119 193 139 103 178Z M185 184 299 129 428 120 308 153 236 190Z"
        fill="#ff8950"
      />
      <path
        d="M101 179 214 122 246 117 134 181Z M174 183 281 127 309 128 205 185Z"
        fill="#171218"
      />
      <path
        d="M121 180 236 121 253 120 136 181Z M165 182 277 126 288 127 179 183Z"
        fill="#fff1d9"
      />
      <path
        d="M176 157 206 141 244 142 216 159Z M258 148 328 133 349 133 296 148Z"
        fill="#400d09"
      />
      <path
        d="M309 161 Q396 88 455 134 L539 130 725 114 848 82 802 123 774 235 500 292 482 185 441 145 360 143Z"
        fill="#fc2c0d"
      />
      <path
        d="M469 163 763 116 833 92 Q769 123 770 246 L479 307Z"
        fill="url(#redline-side)"
      />
      <path d="M722 117 826 92 751 173 663 253 624 263Z" fill="#f42b08" />
      <path
        d="M714 118 727 117 626 265 610 269Z M741 122 769 114 659 251 640 258Z"
        fill="#ffebc8"
      />
      <path d="M727 171 783 147 760 216 686 239Z" fill="#080609" />
      <path d="M734 174 773 157 758 167 702 224Z" fill="#63332b" />
      <path
        d="M528 114 514 139 535 263 692 233 716 174 693 101Z"
        stroke="#070608"
        fill="none"
        strokeWidth="2"
      />
      <path d="M649 119 684 115 678 123 654 126Z" fill="#2f1010" />
      <g transform="matrix(1 -.15 .02 1 541 157)">
        <path d="M0 0H98V69H0Z" fill="#fff1d9" />
        <text
          x="5"
          y="60"
          fontSize="72"
          fontWeight="1000"
          fontStyle="italic"
          fill="#100e0e"
        >
          06
        </text>
        <text
          x="1"
          y="87"
          fill="#fff1d9"
          fontSize="13"
          fontWeight="900"
          letterSpacing="3"
        >
          KURO GT
        </text>
      </g>
      <path
        d="M507 137 540 114 526 92 479 97 482 116 509 119 498 133Z"
        fill="#110f12"
      />
      <path d="M477 105 Q476 85 517 89 L536 104Z" fill="#ff6936" />
      <path
        d="M301 306 Q304 149 400 141 Q499 136 490 297 M775 239 Q775 105 858 96 Q928 94 929 214"
        stroke="#230509"
        strokeWidth="15"
        fill="none"
      />
      <Wheel x={402} y={241} w={79} h={91} />
      <Wheel x={855} y={183} w={62} h={78} />
      <path
        d="M302 277 Q305 145 400 140 Q474 137 488 226 Q454 80 330 148Z M758 182 Q786 85 880 95 Q804 66 758 182Z"
        fill="#ff3610"
      />
      <path
        d="M251 191 Q363 89 440 134 Q369 109 310 184Z M447 135 747 108 814 85 738 101Z M795 107Q862 72 915 107Q876 56 795 107"
        fill="#ffa360"
      />
      <path
        d="M37 204 67 173 244 187 313 166 294 302 257 334 32 307Z"
        fill="url(#redline-paint)"
      />
      <path
        d="M46 202 84 209 216 220 245 207 307 186 289 298 244 331 40 305Z"
        fill="url(#redline-side)"
      />
      <path
        d="M70 216 211 227 187 303 87 292Z"
        stroke="#503939"
        strokeWidth="3"
      />
      {Array.from({ length: 9 }, (_, i) => (
        <path
          key={i}
          d={`M${74 + i * 1.7} ${223 + i * 8}l${132 - i * 4} 10`}
          stroke="#292329"
          strokeWidth="2"
        />
      ))}
      <path
        d="M28 213 62 222 71 290 35 282 43 241 26 236ZM230 232 298 212 282 301 207 305Z"
        fill="#08070a"
        stroke="#db240b"
        strokeWidth="6"
      />
      <path
        d="M214 266 318 235 300 258 223 278Z M208 297 311 271 286 296 218 305Z M916 228 969 177 964 222 911 243 M482 291 786 233 775 263 457 323Z"
        fill="#151419"
      />
      <path
        d="M466 309 766 249 794 221 779 250Z M907 241 969 206 967 214Z"
        fill="#ff4414"
      />
      <path d="M15 282 203 302 317 284 310 319 226 344 8 315Z" fill="#0b0b0e" />
      <path d="M16 287 220 311 299 294 249 317 31 302Z" fill="#992014" />
      <path d="M9 309 229 334 315 309 312 316 227 340 8 314Z" fill="#ff5226" />
      <path
        d="M46 198 72 170 129 179 101 209Z M179 188 242 183 326 154 290 208 213 220Z"
        fill="#120e12"
        stroke="#720e06"
        strokeWidth="3"
      />
      <g fill="#ffffed" style={{ filter: "drop-shadow(0 0 5px #fff2b0)" }}>
        <path d="M51 195 73 178 113 182 101 190 72 185 62 197Z M63 198 80 190 103 194 98 200Z M191 193 248 190 312 165 302 178 251 198 197 199Z M204 204 254 202 297 185 287 199 247 211 212 210Z" />
      </g>
      <path d="M146 200 161 201 151 211Z" fill="#fff7d4" />
      <path d="M945 106 954 107 959 128 942 131Z" fill="#ff4b14" />
      <path d="M918 134 957 130 961 147 924 157Z" fill="#120c0f" />
      <path
        d="M323 167 356 137 394 131 357 145Z M364 131 379 123 413 122 388 128Z"
        fill="#49110e"
      />
    </svg>
  );
});
