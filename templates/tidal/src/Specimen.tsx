import React, { useId } from "react";

function Shark({ id }: { id: string }) {
  const body =
    "M42 322 C48 277 162 220 285 193 C457 151 618 217 757 232 Q812 235 847 211 Q837 237 852 279 Q814 254 667 305 C520 365 428 456 202 412 Q34 382 42 322Z";
  // Rows curve with the back and compress towards the tail.
  let seed = 302;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const spots = Array.from({ length: 46 }, (_, col) => {
    const t = col / 46;
    const x = 56 + 810 * t;
    const radius = 5.7 - 4.5 * t;
    const top =
      184 + 148 * Math.exp(-t * 10) + 70 * t * t - 20 * Math.sin(t * 6);
    return Array.from({ length: 13 }, (_, j) => {
      const y =
        top + (j + random() * 0.75) * (13 - 10 * t) + Math.pow(j * 0.26, 2);
      const cx = x + random() * 11 + j * 2;
      return (
        <ellipse
          key={col + "-" + j}
          cx={cx}
          cy={y}
          rx={radius * (0.6 + random() * 0.6)}
          ry={radius * (0.35 + j * 0.055)}
          opacity={0.27 + random() * 0.67}
          transform={"rotate(" + (-21 + t * 31) + " " + cx + " " + y + ")"}
        />
      );
    });
  });
  return (
    <>
      <defs>
        <linearGradient id={id + "fin"} x2=".32" y2="1">
          <stop stopColor="#a5fffd" />
          <stop offset=".13" stopColor="#2086a0" />
          <stop offset=".33" stopColor="#084466" />
          <stop offset=".81" stopColor="#063951" />
          <stop offset="1" stopColor="#0d556f" />
        </linearGradient>
        <linearGradient id={id + "skin"} x2=".22" y2="1">
          <stop stopColor="#caffff" />
          <stop offset=".13" stopColor="#59cecf" />
          <stop offset=".28" stopColor="#197e98" />
          <stop offset=".54" stopColor="#064364" />
          <stop offset=".75" stopColor="#031d32" />
          <stop offset="1" stopColor="#041427" />
        </linearGradient>
        <linearGradient id={id + "belly"} x2=".4" y2="1">
          <stop stopColor="#8bc7cc" />
          <stop offset=".45" stopColor="#47859b" />
          <stop offset="1" stopColor="#0b314d" />
        </linearGradient>
        <linearGradient id={id + "fade"}>
          <stop offset=".91" stopColor="white" />
          <stop offset="1" stopColor="black" />
        </linearGradient>
        <mask id={id + "blend"}>
          <path d={body} fill={"url(#" + id + "fade)"} />
        </mask>
        <linearGradient id={id + "mist"}>
          <stop stopColor="#008ca8" stopOpacity="0" />
          <stop offset=".55" stopColor="#009bb7" stopOpacity=".05" />
          <stop offset="1" stopColor="#32bfd0" stopOpacity=".5" />
        </linearGradient>
        <clipPath id={id + "clip"}>
          <path d={body} />
        </clipPath>
      </defs>
      <g fill={"url(#" + id + "fin)"}>
        <path d="M405 200 C469 167 494 82 569 57 Q581 54 576 66 Q540 173 612 216Z" />
        <path d="M675 232 Q707 215 734 175 Q737 213 765 236 M637 295 Q690 341 738 337 Q696 316 689 283" />
        <path d="M207 370 Q225 429 148 484 Q138 498 184 492 Q289 471 322 399" />
        <path
          className="tidal-tail"
          d="M739 235 C856 243 882 96 981 43 Q992 40 983 54 Q910 162 894 230 C888 267 916 326 956 360 Q967 377 941 370 Q904 367 871 323 Q846 257 738 275Z"
        />
      </g>
      <g clipPath={"url(#" + id + "clip)"} mask={"url(#" + id + "blend)"}>
        <path d={body} fill={"url(#" + id + "skin)"} />
        <path
          d="M112 265 Q276 101 712 221 Q542 189 301 251 Q168 293 112 265"
          fill="#9dfcff"
          opacity=".13"
        />
        <g stroke="#8fe2e6" fill="none" opacity=".32">
          {[0, 1, 2].map((n) => (
            <path
              key={n}
              strokeWidth={5 - n}
              d={
                "M332 " +
                (217 + n * 36) +
                " Q435 " +
                (182 + n * 31) +
                " 802 " +
                (247 + n * 3)
              }
            />
          ))}
        </g>
        <g fill="#bbf6ed">{spots}</g>
        <g
          className="tidal-caustics"
          fill="none"
          stroke="#9ffdf7"
          opacity=".23"
        >
          {Array.from({ length: 16 }, (_, i) => (
            <path
              key={i}
              strokeWidth={2 + (i % 4)}
              transform={
                "translate(" +
                (i * 65 - 100) +
                " " +
                (160 + Math.sin(i * 76) * 28) +
                ")"
              }
              d="M0 0 Q-35 39 8 54 Q57 60 40 84 T90 107 Q96 89 130 69 T79 42 Q54 17 65 0"
            />
          ))}
        </g>
        <path
          d="M44 341 Q158 382 278 378 Q472 375 670 295 L475 460 L77 402Z"
          fill={"url(#" + id + "belly)"}
        />
        <path
          d="M41 314 Q35 367 180 361 Q103 387 37 344Z"
          fill="#001322"
          stroke="#4e9ba8"
          strokeWidth="3"
        />
        <path
          d="M44 309 Q87 240 249 199"
          stroke="#d7fbef"
          fill="none"
          strokeWidth="10"
        />
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            transform={"translate(" + i * 15 + " " + -i * 4 + ")"}
            d="M244 294 Q228 338 267 379 Q240 337 244 294"
            fill="#000e22"
            stroke="#327689"
            strokeWidth="1.2"
          />
        ))}
        <path d={body} fill={"url(#" + id + "mist)"} />
      </g>
      <path
        d="M311 351 C398 289 483 506 612 549 Q636 565 596 566 C483 569 385 491 324 433 Q297 394 311 351"
        fill={"url(#" + id + "fin)"}
      />
      <path
        d="M319 347 Q368 312 483 458 Q394 361 319 347"
        fill="#75dfdf"
        opacity=".6"
      />
      {Array.from({ length: 88 }, (_, i) => {
        const t = random(),
          u = random();
        return (
          <circle
            key={i}
            cx={331 + 211 * t + 27 * u}
            cy={351 + 182 * t + u * (98 - 74 * t)}
            r={random() * 3.3 + 1}
            fill="#98cfd7"
            opacity={0.55 - t * 0.3}
          />
        );
      })}
      <ellipse cx="150" cy="322" rx="14" ry="9" fill="#185673" />
      <circle
        cx="150"
        cy="322"
        r="8"
        fill="#020c1c"
        stroke="#65a9b8"
        strokeWidth="2"
      />
      <circle cx="148" cy="319" r="2.6" fill="white" />
    </>
  );
}

function Jelly({ id }: { id: string }) {
  return (
    <>
      <defs>
        <radialGradient id={id + "gel"}>
          <stop stopColor="#154977" stopOpacity=".25" />
          <stop offset=".7" stopColor="#fb8eae" stopOpacity=".35" />
          <stop offset="1" stopColor="#ffb999" stopOpacity=".85" />
        </radialGradient>
      </defs>
      <g transform="rotate(26 500 310)" stroke="#ffbbbf" fill="none">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path
            key={i}
            d={"M" + (465 + i * 14) + " 365 q -85 110 18 174 t-20 140"}
            opacity=".55"
          />
        ))}
        <ellipse
          cx="500"
          cy="277"
          rx="182"
          ry="226"
          fill={"url(#" + id + "gel)"}
        />
        {[-1, -0.72, -0.27, 0.27, 0.72, 1].map((n) => (
          <g key={n}>
            <ellipse
              cx="500"
              cy="277"
              rx={Math.abs(n) * 178}
              ry="223"
              stroke="#ffccbd"
              strokeWidth="4"
              opacity=".52"
            />
            {Array.from({ length: 66 }, (_, i) => (
              <path
                key={i}
                d={
                  "M" +
                  (496 + n * 178 * Math.sin(i * 0.047)) +
                  " " +
                  (277 - 223 * Math.cos(i * 0.047)) +
                  " l 9 3"
                }
                strokeWidth="3"
                stroke={"hsl(" + (i * 12 + 200) + " 96% 80%)"}
              />
            ))}
          </g>
        ))}
      </g>
    </>
  );
}
function Angler({ id }: { id: string }) {
  return (
    <>
      <defs>
        <radialGradient id={id + "lamp"}>
          <stop stopColor="#deffff" />
          <stop offset=".14" stopColor="#44ffe7" stopOpacity=".6" />
          <stop offset="1" stopColor="#50ffd6" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "scale"} x2=".55" y2=".8">
          <stop stopColor="#5ac4bd" />
          <stop offset=".5" stopColor="#273448" />
          <stop offset="1" stopColor="#090f1f" />
        </linearGradient>
      </defs>
      <circle cx="219" cy="201" r="133" fill={"url(#" + id + "lamp)"} />
      <path
        d="M444 192 Q255 -60 219 201"
        stroke="#9bddca"
        strokeWidth="5"
        fill="none"
      />
      <circle cx="219" cy="201" r="13" fill="#f2fffc" />
      <path
        d="M610 324 Q750 369 826 250 Q899 345 824 439 Q741 359 612 389"
        fill="#20364b"
      />
      <path
        d="M294 234 Q414 76 591 220 Q632 204 679 235 L644 257 Q724 350 625 450 Q434 599 256 422 L419 379Z"
        fill={"url(#" + id + "scale)"}
      />
      {Array.from({ length: 14 }, (_, i) => (
        <path
          key={i}
          d={
            "M" +
            (273 + i * 10) +
            " " +
            (420 - 2.6 * i) +
            " l 2 -" +
            (33 + 22 * Math.sin(i)) +
            " l 6 30 M" +
            (298 + i * 8) +
            " " +
            (240 + 9 * i) +
            " l 4 36 l 3 -32"
          }
          fill="#b5d7d9"
        />
      ))}
      <circle
        cx="399"
        cy="232"
        r="28"
        fill="#051225"
        stroke="#87a8b3"
        strokeWidth="5"
      />
      <circle cx="389" cy="221" r="6" fill="white" />
      <path d="M537 321 Q587 346 615 417 Q533 411 506 342" fill="#30435b" />
    </>
  );
}
function Octopus({ id }: { id: string }) {
  return (
    <>
      <defs>
        <radialGradient id={id + "peach"} cx=".36" cy=".2" r=".8">
          <stop stopColor="#ffcca8" />
          <stop offset=".6" stopColor="#e38881" />
          <stop offset="1" stopColor="#7c3958" />
        </radialGradient>
      </defs>
      <g fill={"url(#" + id + "peach)"} transform="rotate(-14 500 300)">
        <path d="M414 264 Q222 239 264 116 Q289 61 414 264 M604 267 Q870 63 720 295 Q678 333 604 267" />
        <path d="M357 291 C322 2 685 13 653 299 Q644 469 814 476 Q719 541 635 475 Q601 584 510 508 Q421 578 381 493 Q278 530 204 447 Q352 439 357 291" />
        {[391, 567].map((x) => (
          <g key={x}>
            <circle cx={x} cy="310" r="34" />
            <ellipse cx={x - 4} cy="310" rx="17" ry="24" fill="#1b1635" />
            <circle cx={x - 9} cy="299" r="5" fill="#fff" />
          </g>
        ))}
      </g>
    </>
  );
}
const art = [Shark, Jelly, Angler, Octopus];
function Illustration({ index, paused }: { index: number; paused: boolean }) {
  const id = "tidal" + useId().replace(/[^a-z0-9]/gi, "");
  const Animal = art[index];
  return (
    <svg
      viewBox="0 0 1000 620"
      aria-hidden="true"
      className="tidal-specimen"
      data-still={paused}
    >
      <Animal id={id} />
    </svg>
  );
}
export const Specimen = React.memo(Illustration);
