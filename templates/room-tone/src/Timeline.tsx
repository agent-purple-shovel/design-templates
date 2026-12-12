import { archive, type Clip, type Source } from "./archive";
import { clock, passage } from "./ranges";

// A linocut skyline, drawn independently of the sentence ruler.
function NightTrain() {
  return (
    <svg
      className="night"
      aria-hidden="true"
      viewBox="0 0 720 110"
      fill="currentColor"
    >
      <circle cx="483" cy="52" r="38" fill="#f59059" />
      {Array.from({ length: 36 }, (_, i) => (
        <circle
          key={i}
          cx={80 + ((i * 173) % 638)}
          cy={6 + ((i * 37) % 61)}
          r={i % 5 === 0 ? 1.25 : 0.65}
        />
      ))}
      <path
        fill="#50524d"
        d="M0 105Q120 85 160 72T245 68Q300 35 344 60T440 80L580 49 610 55 678 31 720 40V108Z"
      />
      <path
        fill="#363a37"
        d="M0 105L135 85 250 98 420 78 506 90 623 53 720 74V110H0Z"
      />
      <g fill="#1e211f">
        {[
          90, 110, 128, 154, 170, 194, 545, 559, 574, 585, 608, 622, 638, 653,
          695, 709,
        ].map((x, i) => (
          <path
            key={x}
            transform={`translate(${x} 106) scale(1 ${0.48 + ((i * 7) % 11) / 15})`}
            d="M0-65l-8 23 4-2-9 20 6-3-12 27h38L7-27l6 3-9-20 4 2Z"
          />
        ))}
      </g>
      <path d="M463 96L652 83 650 105H463Z" fill="#ffe3a0" opacity=".24" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${209 + i * 90} 76)`}>
          <path
            fill="#222523"
            stroke="#ccbfa7"
            d="M0 23V4Q0 0 5 0H80L86 6V23Z"
          />
          <path stroke="#fb8655" strokeWidth="3" d="M0 18H86" />
          <path
            stroke="#ffda91"
            strokeWidth="6"
            strokeDasharray="6 3"
            d="M6 9H79"
          />
          <path stroke="#222523" strokeWidth="6" d="M10 26h12m42 0h12" />
        </g>
      ))}
      <path
        fill="#202320"
        stroke="#ebcf9a"
        d="M475 99V72H497L510 85 530 90 534 99Z"
      />
      <path fill="#ffda91" d="M481 76h7v9h-7zm11 0h4l8 9h-12zm35 16h5v4h-5z" />
      <path stroke="#fc8754" strokeWidth="3" d="M475 94H524" />
      <path
        fill="none"
        stroke="#acaa97"
        d="M0 106H720M123 44Q180 78 305 47Q471 87 670 24L720 36M123 49Q180 84 305 52Q471 95 670 29L720 41"
      />
      <path
        stroke="#acaa97"
        strokeWidth="3"
        d="M123 106V40M113 45h20M305 105V41M293 47h24M670 106V17M654 24h32M654 30h32"
      />
    </svg>
  );
}

export function Timeline({
  source,
  selection,
  onSeek,
}: {
  source: Source;
  selection: Clip;
  onSeek: (index: number) => void;
}) {
  const { start, end } = passage(source, selection);
  const percent = (time: number) => (time / source.end) * 100 + "%";
  const step =
    [5, 10, 15, 30, 60, 120].find((n) => source.end / n <= 10) ??
    Math.ceil(source.end / 10);
  return (
    <section className="sky">
      <div className="relative overflow-hidden mast">
        <NightTrain />
        <div className="relative">
          <p className="caps">{archive.station}</p>
          <h1>{archive.title}</h1>
        </div>
      </div>
      <div className="relative flex marks" aria-label="Sentence timings">
        <div
          className="interval"
          style={{ left: percent(start), width: percent(end - start) }}
        />
        {source.lines.map(([time, , sentence], i) => {
          const length = (source.lines[i + 1]?.[0] ?? source.end) - time;
          const count = Math.min(64, length * 4);
          return (
            <button
              key={time}
              tabIndex={i === selection.first ? 0 : -1}
              onKeyDown={(event) => {
                const button = event.currentTarget;
                const next =
                  event.key === "ArrowLeft"
                    ? button.previousElementSibling
                    : event.key === "ArrowRight"
                      ? button.nextElementSibling
                      : null;
                if (next instanceof HTMLButtonElement) {
                  event.preventDefault();
                  next.focus();
                }
              }}
              aria-label={`Find sentence at ${clock(time)}`}
              title={sentence}
              onClick={() => onSeek(i)}
              style={{ width: percent(length) }}
              aria-pressed={i >= selection.first && i <= selection.last}
            >
              <svg
                viewBox={`0 0 ${count * 4} 50`}
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {Array.from({ length: count }, (_, j) => {
                  const amplitude =
                    2 +
                    Math.abs(
                      Math.sin((i + 3) * 35 + j * 17) * Math.cos(j * 0.21 + i),
                    ) *
                      20;
                  return (
                    <path
                      key={j}
                      stroke="currentColor"
                      strokeWidth="2"
                      d={`M${j * 4 + 2} ${25 - amplitude}v${amplitude * 2}`}
                    />
                  );
                })}
              </svg>
            </button>
          );
        })}
      </div>
      <div
        className="ruler relative flex justify-between font-mono"
        aria-hidden="true"
      >
        <span>00:00</span>
        {Array.from(
          { length: Math.max(0, Math.floor((source.end * 0.89) / step)) },
          (_, i) => (
            <span key={i} style={{ left: percent(step * (i + 1)) }}>
              {clock(step * (i + 1))}
            </span>
          ),
        )}
        <span>{clock(source.end)}</span>
      </div>
    </section>
  );
}
