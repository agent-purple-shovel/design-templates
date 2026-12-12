import React, { useState } from "react";
import { Bookmark, ChevronDown, Highlighter } from "lucide-react";
import { nameOf, type Turn } from "./story";

// Align repeated words in order, including punctuation. Only sample prose enters this table.
function align(a: string[], b: string[]) {
  const lengths = Array.from(
    { length: a.length + 1 },
    () => new Uint16Array(b.length + 1),
  );
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--) {
      lengths[i][j] =
        a[i] === b[j]
          ? 1 + lengths[i + 1][j + 1]
          : Math.max(lengths[i + 1][j], lengths[i][j + 1]);
    }
  const common = [new Set<number>(), new Set<number>()];
  let i = 0,
    j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      common[0].add(i++);
      common[1].add(j++);
    } else if (lengths[i + 1][j] > lengths[i][j + 1]) i++;
    else j++;
  }
  return common;
}
export function Compare({
  turns,
  current,
  adopted,
  adopt,
}: {
  turns: Turn[];
  current: number;
  adopted: number | null;
  adopt: (i: number) => void;
}) {
  const sibling =
    turns[current].forkOf ??
    turns.findIndex(
      (t, i) => i !== current && t.parent === turns[current].parent,
    );
  const [pair, setPair] = useState([
    current,
    sibling < 0 ? (current + 1) % turns.length : sibling,
  ]);
  const [highlight, setHighlight] = useState(false);
  const words = pair.map((id) => turns[id].reply.split(/\s+/));
  const common = align(words[0], words[1]);
  const same = turns[pair[0]].reply === turns[pair[1]].reply;
  return (
    <main className="muse-compare">
      <div className="muse-comparehead muse-line">
        <div>
          <h1>Compare replies</h1>
          <span className="muse-sample">Deterministic offline samples</span>
        </div>
        {same ? (
          <span role="status">These replies are identical.</span>
        ) : (
          <button
            aria-pressed={highlight}
            aria-label="Highlight differences"
            onClick={() => setHighlight(!highlight)}
          >
            <Highlighter size={16} />
            Highlight differences
          </button>
        )}
      </div>
      <div className="muse-pair">
        {pair.map((id, side) => {
          const label = side ? "right" : "left";
          let index = 0;
          return (
            <section key={side}>
              <label className="muse-line">
                <select
                  aria-label={side ? "Right reply" : "Left reply"}
                  value={id}
                  onChange={(e) =>
                    setPair(
                      pair.map((old, i) =>
                        i === side ? Number(e.target.value) : old,
                      ),
                    )
                  }
                >
                  {turns.map((turn, i) => (
                    <option key={i} value={i} disabled={i === pair[1 - side]}>
                      {i < 2 ? turn.title : nameOf(i) + " · " + turn.title}
                    </option>
                  ))}
                </select>
                <ChevronDown size={17} />
              </label>
              <p className="muse-context">{turns[id].prompt}</p>
              <article>
                {turns[id].reply.split("\n\n").map((p) => (
                  <p key={p}>
                    {p.split(/\s+/).map((word, i) => {
                      const changed = !common[side].has(index++);
                      return (
                        <React.Fragment key={i}>
                          {i > 0 ? " " : ""}
                          {highlight && changed ? <mark>{word}</mark> : word}
                        </React.Fragment>
                      );
                    })}
                  </p>
                ))}
              </article>
              <button
                aria-label={"Adopt " + label + " reply"}
                disabled={adopted === id}
                onClick={() => adopt(id)}
              >
                <Bookmark size={16} />
                {adopted === id ? "Adopted" : "Adopt reply"}
              </button>
            </section>
          );
        })}
      </div>
      <small>Changes reset on reload</small>
    </main>
  );
}
