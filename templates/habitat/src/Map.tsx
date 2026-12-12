import { useId, useRef, useState, memo } from "react";
import {
  Heart,
  Minus,
  Plus,
  LocateFixed,
  Trees,
  TrainFront,
  ShoppingBasket,
  Landmark,
} from "lucide-react";
import { short, suburbs, type Home } from "./homes";

const creek =
  "M651 -20 C685 62 824 18 721 100 S805 143 739 209 S828 279 760 364 S689 429 780 508 S688 663 763 704 S719 765 729 826";
const rail =
  "M498 839L512 586Q516 552 549 543L648 523Q672 517 668 472L645 335Q640 290 601 260L547 220Q500 187 534 108L620 -30";
const roads =
  "M-10 505H830M-10 226H845M-10 684H840M132 -80V890M287 -91V934M489 -113V690L459 926M-10 334H770M615 334V845";
const cross = "M90 846L121 685L161 521L262 345L388 218L510 135L550 -30";
const bridge = "M615 334Q686 330 718 297L829 192M489 505H621Q686 505 816 555";
const park = "#b2d19f";
const ink = "#6d9669";
const districts = [
  [33, 10],
  [66, 20],
  [17, 28],
  [36, 60],
  [60, 76],
  [79, 90],
];
const streets: [string, number, number, number][] = [
  ["Nicholson St", 22, 47, 78],
  ["Brunswick St", 38, 85, 78],
  ["Smith St", 59, 53, 78],
  ["Alexandra Parade", 39, 48, -12],
  ["Queens Parade", 49, 15, -34],
  ["Johnston St", 73, 59, -12],
  ["Rathdowne St", 9, 66, 78],
  ["Wellington St", 77, 44, 78],
  ["Merri Creek", 92, 38, 69],
  ["Gertrude St", 43, 94, -12],
  ["Park Street", 17, 7, -12],
  ["Heidelberg Rd", 82, 13, -47],
];
function blocks() {
  let paths = ["", "", ""];
  for (let x = 0; x < 80; x++) {
    for (let y = 0; y < 40; y++) {
      const n = x * 31 + y * 13;
      const w = 5 + (n % 5),
        h = 7 + (n % 9);
      paths[n % 3] += `M${x * 10 + 3} ${y * 18 + 3}h${w}v${h}h-${w}Z`;
    }
  }
  return paths;
}
const lots = blocks();

const Streets = memo(function Streets() {
  const id = "habitat-" + useId();
  return (
    <>
      <svg
        aria-hidden="true"
        className="habitat-roads"
        viewBox="0 0 800 800"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern
            id={id}
            width="800"
            height="720"
            patternUnits="userSpaceOnUse"
          >
            <rect width="800" height="720" fill="#edeadf" />
            {lots.map((d, i) => (
              <path key={i} d={d} fill={["#e7e2d6", "#e1ddcf", "#e5e1d6"][i]} />
            ))}
            {Array.from({ length: 20 }, (_, i) => (
              <path
                key={i}
                stroke="#fffdf5"
                strokeWidth={i % 4 ? 5 : 8}
                d={`M0 ${36 * i + 3}h800 M${80 * i + 3} 0v720`}
              />
            ))}
          </pattern>
          <pattern
            id={id + "tree"}
            width="41"
            height="37"
            patternUnits="userSpaceOnUse"
          >
            <path
              fill={ink}
              opacity=".4"
              d="M8 4a4 4 0 1 1 -1 0M26 20a3 3 0 1 1 -1 0M10 26a2 2 0 1 1 -1 0"
            />
          </pattern>
        </defs>
        <g transform="rotate(-12 400 400)">
          <rect
            x="-140"
            y="-140"
            width="1100"
            height="1100"
            fill={`url(#${id})`}
          />
          <path
            fill={park}
            d="M-71 58H628V84H-71ZM18 349H119V450H18ZM498 727H601V795H498ZM325 220L427 152V319H325ZM534 306H605V385H534ZM-56 602H114V671H-56ZM341 518H408V571H341Z"
          />
          <path
            fill={`url(#${id}tree)`}
            d="M325 220L427 152V319H325ZM18 349H119V450H18ZM-56 602H114V671H-56ZM498 727H601V795H498Z"
          />
          <g fill="none" stroke="#f7f5d7" strokeWidth="2">
            <path d="M325 220L424 308M418 170L342 318M328 262H427M18 349L119 450M18 450L119 349M498 727L601 795" />
            <ellipse
              cx="387"
              cy="278"
              rx="33"
              ry="36"
              fill="#9fc48c"
              strokeWidth="4"
            />
            <circle cx="66" cy="397" r="32" fill="#a2c58e" />
            <path
              fill="#87b097"
              d="M535 736h23v43h-23ZM558 736h23v43h-23ZM536 757H581"
            />
          </g>
          <g fill="none" strokeLinejoin="round">
            {[roads, cross].map((d, i) => (
              <g key={i}>
                <path d={d} stroke="#d7d1bf" strokeWidth="15" />
                <path
                  d={d}
                  stroke={i ? "#fae0ac" : "#fffdf5"}
                  strokeWidth="12"
                />
              </g>
            ))}
          </g>
        </g>
        <g fill="none">
          <path d={creek} stroke={park} strokeWidth="112" />
          <path d={creek} stroke={`url(#${id}tree)`} strokeWidth="103" />
          <path
            d={creek}
            transform="translate(-31 1)"
            stroke="#f7f4d5"
            strokeWidth="3"
          />
          <path d={creek} stroke="#90bfbb" strokeWidth="23" />
          <path d={creek} stroke="#a8d3d5" strokeWidth="19" />
          <path d={rail} stroke="#bbb7aa" strokeWidth="7" />
          <path d={rail} stroke="#fff" strokeWidth="3" strokeDasharray="8 4" />
          <g transform="rotate(-12 400 400)">
            <path d={bridge} stroke="#d7d1bf" strokeWidth="17" />
            <path d={bridge} stroke="#fae0ac" strokeWidth="13" />
          </g>
        </g>
      </svg>
      <div aria-hidden="true">
        {districts.map(([x, y], i) => (
          <span
            className="habitat-place"
            key={i}
            style={{ left: x + "%", top: y + "%" }}
          >
            {suburbs[i]}
          </span>
        ))}
        {streets.map(([name, x, y, r]) => (
          <span
            className="habitat-road"
            key={name}
            style={{ left: x + "%", top: y + "%", rotate: r + "deg" }}
          >
            {name}
          </span>
        ))}
        {(
          [
            ["Edinburgh Gardens", Trees, 42, 32],
            ["Darling Gardens", Trees, 71, 40],
            ["Carlton Gardens", Trees, 11, 91],
            ["Clifton Hill", TrainFront, 82, 23],
            ["Victoria Park", TrainFront, 69, 68],
            ["Rose St Market", ShoppingBasket, 27, 52],
            ["Town Hall", Landmark, 44, 77],
          ] as const
        ).map(([name, Icon, x, y]) => (
          <span
            key={name}
            className={"habitat-poi " + (Icon === Trees ? "habitat-park" : "")}
            style={{ left: x + "%", top: y + "%" }}
          >
            <Icon size={18} />
            {name}
          </span>
        ))}
      </div>
    </>
  );
});

type Props = {
  results: Home[];
  saved: number[];
  active?: number;
  highlight: (id: number | undefined) => void;
  open: (home: Home) => void;
};
export default function MapView({
  results,
  saved,
  active,
  highlight,
  open,
}: Props) {
  const viewport = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const drag = useRef<{ x: number; y: number } | null>(null);
  function scale(next: number) {
    const node = viewport.current!;
    const x = (node.scrollLeft + node.clientWidth / 2) / zoom;
    const y = (node.scrollTop + node.clientHeight / 2) / zoom;
    setZoom(next);
    requestAnimationFrame(() =>
      node.scrollTo(
        x * next - node.clientWidth / 2,
        y * next - node.clientHeight / 2,
      ),
    );
  }
  return (
    <section className="habitat-map" aria-label="Property map">
      <div
        className="habitat-viewport"
        ref={viewport}
        tabIndex={0}
        aria-label="Street map, zoom in then scroll or use arrow keys to pan"
        onPointerDown={(e) => {
          if (
            e.pointerType !== "mouse" ||
            zoom === 1 ||
            (e.target as Element).closest("button")
          )
            return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = {
            x: e.clientX + e.currentTarget.scrollLeft,
            y: e.clientY + e.currentTarget.scrollTop,
          };
        }}
        onPointerMove={(e) => {
          if (drag.current)
            e.currentTarget.scrollTo(
              drag.current.x - e.clientX,
              drag.current.y - e.clientY,
            );
        }}
        onLostPointerCapture={() => (drag.current = null)}
      >
        <div
          className="habitat-atlas"
          style={{
            width: zoom * 100 + "%",
            height: zoom * 100 + "%",
            cursor: zoom > 1 ? "grab" : "default",
          }}
        >
          <Streets />
          {results.map((home) => (
            <button
              key={home.id}
              className="habitat-pin"
              aria-label={"View " + home.street}
              data-active={active === home.id}
              style={{ left: home.x + "%", top: home.y + "%" }}
              onMouseEnter={() => highlight(home.id)}
              onMouseLeave={() => highlight(undefined)}
              onClick={() => open(home)}
            >
              {saved.includes(home.id) && (
                <Heart size={13} fill="currentColor" />
              )}
              {short(home.price)}
            </button>
          ))}
        </div>
      </div>
      <div className="habitat-zoom">
        <button
          aria-label="Zoom in"
          disabled={zoom >= 2.5}
          onClick={() => scale(zoom + 0.5)}
        >
          <Plus />
        </button>
        <button
          aria-label="Zoom out"
          disabled={zoom <= 1}
          onClick={() => scale(zoom - 0.5)}
        >
          <Minus />
        </button>
        <button
          aria-label="Reset map"
          onClick={() => scale(1)}
          disabled={zoom === 1}
        >
          <LocateFixed />
        </button>
      </div>
    </section>
  );
}
