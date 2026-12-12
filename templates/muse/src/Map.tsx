import React, { useLayoutEffect, useRef, useState } from "react";
import {
  BookOpen,
  FileText,
  Check,
  Bookmark,
  Minus,
  Plus,
  Scan,
  GitFork,
  X,
} from "lucide-react";
import { Coast } from "./Art";
import { letter, nameOf, type Turn } from "./story";
export function ConversationMap({
  turns,
  current,
  pick,
  adopted,
  open,
  close,
}: {
  turns: Turn[];
  current: number;
  pick: (i: number) => void;
  adopted: number | null;
  open: boolean;
  close: () => void;
}) {
  const [zoom, setZoom] = useState(100);
  const active = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  function centre() {
    const node = active.current,
      area = panel.current;
    if (!node || !area) return;
    const box = node.getBoundingClientRect(),
      frame = area.getBoundingClientRect();
    if (box.left < frame.left + 8 || box.right > frame.right - 8)
      area.scrollLeft += (box.left + box.right - frame.left - frame.right) / 2;
    if (box.top < frame.top + 8 || box.bottom > frame.bottom - 8)
      area.scrollTop += (box.top + box.bottom - frame.top - frame.bottom) / 2;
  }
  useLayoutEffect(() => {
    centre();
  }, [current, zoom, open]);
  useLayoutEffect(() => {
    if (open) active.current?.focus();
  }, [open]);
  const branches: number[][] = Array.from(
    { length: turns.length + 1 },
    () => [],
  );
  turns.forEach((turn, i) => branches[turn.parent + 1].push(i));
  function childrenOf(parent: number): React.ReactNode {
    const children = branches[parent + 1];
    return (
      children.length > 0 && (
        <ul>
          {children.map((i) => {
            const selected = i === current;
            return (
              <li key={i}>
                <button
                  aria-label={nameOf(i)}
                  aria-pressed={selected}
                  ref={selected ? active : null}
                  className={i < 2 ? "muse-step" : "muse-card"}
                  onClick={() => pick(i)}
                >
                  {i < 2 ? (
                    <>
                      <span className="muse-symbol">
                        {i === 0 ? <BookOpen /> : <FileText />}
                      </span>
                      <span>
                        <b>{turns[i].title}</b>
                        <small>
                          {i === 0 ? "Character & setting" : "Opening scene"}
                        </small>
                      </span>
                    </>
                  ) : (
                    <>
                      <Coast light={i % 2 !== 0} />
                      <span className="muse-line">
                        <strong>{letter(i)}</strong>
                        <b>{turns[i].title}</b>
                      </span>
                    </>
                  )}
                  {adopted === i ? (
                    <span className="muse-tick" aria-label="Adopted">
                      <Bookmark fill="currentColor" size={13} />
                    </span>
                  ) : selected ? (
                    <span className="muse-tick">
                      <Check size={14} />
                    </span>
                  ) : null}
                </button>
                {childrenOf(i)}
              </li>
            );
          })}
        </ul>
      )
    );
  }
  return (
    <aside
      className={"muse-map" + (open ? " muse-open" : "")}
      aria-label="Conversation map"
    >
      <div className="muse-maphead muse-line">
        <GitFork size={18} /> Conversation map{" "}
        <small>{turns.length} replies</small>
        <button aria-label="Close map" className="muse-mobile" onClick={close}>
          <X size={19} />
        </button>
      </div>
      <div
        className="muse-pan"
        ref={panel}
        tabIndex={0}
        aria-label="Scrollable branches"
      >
        <div className="muse-tree" style={{ zoom: zoom / 100 }}>
          {childrenOf(-1)}
        </div>
      </div>
      <div className="muse-zoom muse-line">
        <button
          aria-label="Zoom out"
          disabled={zoom <= 50}
          onClick={() => setZoom(zoom - 10)}
        >
          <Minus size={16} />
        </button>
        <span>{zoom}%</span>
        <button
          aria-label="Zoom in"
          disabled={zoom >= 150}
          onClick={() => setZoom(zoom + 10)}
        >
          <Plus size={16} />
        </button>
        <button
          aria-label="Reset zoom and show selected reply"
          onClick={() => {
            setZoom(100);
            centre();
          }}
        >
          <Scan size={17} />
        </button>
      </div>
    </aside>
  );
}
