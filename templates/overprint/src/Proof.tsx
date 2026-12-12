import React, { useId } from "react";
import { poster, type Run } from "./shop";

// Each group is a separate screen. Gaps in either stencil expose the other screen.
function WarmPlate() {
  return (
    <>
      <circle cx="195" cy="346" r="147" />
      <path d="M215 265Q309 235 416 338L329 304ZM217 265Q331 251 467 353L325 295Z" />
      <path d="M211 419Q358 319 460 446L574 600Q483 577 400 578Q234 596 211 419" />
      <path d="M281 395Q371 341 467 454L386 417Q470 462 561 566Q418 502 348 457Z" />
      <path d="M238 482Q203 545 139 566L210 520L121 546Q193 499 205 464Z" />
      <path d="M303 549L314 554L292 611L341 662H326L279 613Z" />
      <path d="M30 633L177 628L234 634L142 640ZM360 624L519 620L571 625L489 631ZM59 665L187 659L255 663L116 671ZM386 651L472 647L563 654L493 657Z" />
      <Star x={527} y={248} size={37} />
      <Star x={471} y={205} size={14} />
      <Star x={72} y={541} size={20} />
      <text
        x="27"
        y="767"
        fontSize="91"
        textLength="333"
        lengthAdjust="spacingAndGlyphs"
      >
        {poster.date.toUpperCase()}
      </text>
    </>
  );
}
function Star({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${size / 20})`}
      d="M0-22Q2-2 18 0Q2 2 0 22Q-2 2-18 0Q-2-2 0-22"
    />
  );
}

function CoolPlate() {
  return (
    <>
      <text
        x="22"
        y="157"
        fontSize="181"
        textLength="551"
        lengthAdjust="spacingAndGlyphs"
        stroke="currentColor"
        strokeWidth="4"
        letterSpacing="-2"
      >
        {poster.band.toUpperCase()}
      </text>
      {/* Crown plumes, bill and the cut around the eye */}
      <path d="M267 223Q401 172 544 342Q418 215 308 236Q463 208 564 403Q454 232 286 256Z" />
      <path
        fillRule="evenodd"
        d="M24 364L189 259Q217 191 316 218Q386 235 407 320L330 286Q391 334 393 404L216 465Q196 418 276 350L315 313Q278 299 220 294L24 364L198 284ZM197 269Q228 224 285 261Q245 290 197 269"
      />
      <circle cx="239" cy="260" r="14" />
      <path d="M288 326Q174 376 166 466Q159 544 290 581L383 577L340 555L430 561L344 519L248 413L225 434Q225 401 288 326" />
      {/* Fan of flight feathers */}
      <path d="M239 418Q311 323 409 393Q468 427 574 569L388 441L574 594Q442 561 321 465L487 581Q368 568 278 484L364 555Q271 530 239 418" />
      <path d="M278 398Q367 342 455 434L561 528Q380 417 278 398" />
      <path d="M375 553L388 553L381 663H370Z" />
      <path d="M29 608L145 601L218 607L129 613ZM117 648L345 640L451 648L225 653ZM396 605L529 601L569 607L464 610ZM287 666L433 660L569 665L399 670Z" />
      <Star x={62} y={214} size={28} />
      <Star x={104} y={184} size={11} />
      <Star x={536} y={407} size={17} />
      <g fontFamily="monospace" fontSize="22" letterSpacing="0">
        <text x="385" y="722" textLength="183" lengthAdjust="spacingAndGlyphs">
          {poster.venue.toUpperCase()}
        </text>
        <text x="385" y="761" textLength="183" lengthAdjust="spacingAndGlyphs">
          {poster.details.toUpperCase()}
        </text>
      </g>
    </>
  );
}
const screens = [WarmPlate, CoolPlate];
export function Proof({
  run,
  visible = [true, true],
}: {
  run: Run;
  visible?: boolean[];
}) {
  const grain = useId();
  const cuts = useId();
  return (
    <svg
      role="img"
      aria-label={`${poster.name}, ${poster.band}, ${poster.date} on ${run.paper.name}. Showing ${
        run.plates
          .filter((_, i) => visible[i])
          .map((ink) => ink.name)
          .join(" and ") || "paper only"
      }`}
      viewBox="0 0 600 800"
      className="block w-full isolate"
      style={{ backgroundColor: run.paper.colour }}
      fontFamily="Arial, sans-serif"
      fontWeight="1000"
      letterSpacing="-3"
    >
      <defs>
        <mask id={cuts}>
          <rect width="600" height="800" fill="white" />
          <g fill="black">
            <circle cx="239" cy="260" r="6" />
            <path d="M205 457Q221 391 295 350Q245 395 205 457M196 433Q209 389 255 367Z" />
            <path d="M251 424Q331 353 415 418Q328 380 251 424M304 412Q391 396 501 507Q387 418 304 412" />
            <path d="M321 468Q388 528 451 548Q386 538 321 468M276 474Q314 525 345 540Q306 532 276 474" />
            {[0, 1, 2].map((row) => (
              <g
                key={row}
                transform={`translate(${300 + row * 5} ${424 + row * 20}) rotate(20)`}
              >
                {[0, 1, 2, 3].map((i) => (
                  <path
                    key={i}
                    transform={`translate(${i * 31} ${i * i * 1.1}) rotate(${i * 6})`}
                    d="M0 0 Q6 16 24 7 Q9 5 0 0"
                  />
                ))}
              </g>
            ))}
          </g>
        </mask>
        <filter id={grain}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".48"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>
      {screens.map(
        (Screen, i) =>
          visible[i] && (
            <g
              key={i}
              mask={i === 1 ? `url(#${cuts})` : undefined}
              color={run.plates[i].colour}
              fill="currentColor"
              style={{ mixBlendMode: "multiply" }}
            >
              <Screen />
            </g>
          ),
      )}
      <rect
        width="600"
        height="800"
        filter={`url(#${grain})`}
        opacity=".36"
        style={{ mixBlendMode: "overlay" }}
      />
    </svg>
  );
}
