import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Trash2,
  Clock3,
  Quote,
} from "lucide-react";
import { speakers, type Clip, type Source } from "./archive";
import { clock, keyFor, passage } from "./ranges";

export function Paper({
  clips,
  sources,
  jump,
  update,
}: {
  clips: Clip[];
  sources: Source[];
  jump: (clip: Clip) => void;
  update: (next: Clip[], message: string, focus: number) => void;
}) {
  const extracts = clips.map((clip) => {
    const source = sources.find((s) => s.id === clip.source)!;
    const data = passage(source, clip);
    const names = [...new Set(data.lines.map((line) => speakers[line[1]]))];
    return { ...data, clip, names };
  });
  function move(index: number, offset: number) {
    const next = clips.slice();
    next.splice(index + offset, 0, ...next.splice(index, 1));
    update(
      next,
      `Moved extract to position ${index + offset + 1}.`,
      index + offset,
    );
  }
  return (
    <aside className="paper flex flex-col" aria-label="Paper edit">
      <div className="heading flex items-center justify-between">
        <h2 tabIndex={-1}>
          Paper edit <span className="count">{clips.length}</span>
        </h2>
        <span className="flex items-center gap-2 font-mono text-sm">
          <Clock3 size={16} />
          {clock(extracts.reduce((total, item) => total + item.duration, 0))}
        </span>
      </div>
      <ol className="overflow-y-auto min-h-0">
        {extracts.map(({ clip, range, lines, names }, i) => (
          <li key={keyFor(clip)}>
            <div className="flex gap-3 items-baseline">
              <span className="number font-mono">
                {String(i + 1).padStart(2, "0")}
              </span>
              <strong>{names.join(" / ")}</strong>
            </div>
            <blockquote>
              “
              {lines.map((line, j) => (
                <span key={line[0]}>
                  {j > 0 ? " " : ""}
                  {names.length > 1 ? <b>{line[1].toUpperCase()}: </b> : null}
                  {line[2]}
                </span>
              ))}
              ”
            </blockquote>
            <div className="actions flex flex-wrap items-center">
              <button
                className="jump flex items-center gap-1 mr-auto"
                aria-label={`Go to source of extract ${i + 1} at ${range}`}
                title="Go to source"
                onClick={() => jump(clip)}
              >
                <ArrowUpRight size={16} />
                {range}
              </button>
              <button
                aria-label={`Move extract ${i + 1} up`}
                title="Move up"
                disabled={!i}
                onClick={() => move(i, -1)}
              >
                <ArrowUp size={17} />
              </button>
              <button
                aria-label={`Move extract ${i + 1} down`}
                title="Move down"
                disabled={i === clips.length - 1}
                onClick={() => move(i, 1)}
              >
                <ArrowDown size={17} />
              </button>
              <button
                aria-label={`Remove extract ${i + 1}`}
                title="Remove"
                onClick={() =>
                  update(
                    clips.filter((c) => c !== clip),
                    "Extract removed.",
                    Math.min(i, clips.length - 2),
                  )
                }
              >
                <Trash2 size={16} />
              </button>
            </div>
          </li>
        ))}
      </ol>
      {!clips.length && (
        <div className="empty text-center overflow-auto">
          <Quote className="mx-auto mb-3" />
          <h2>Your edit is empty</h2>
          <p>Select lines in the transcript and choose Clip selection.</p>
        </div>
      )}
    </aside>
  );
}
