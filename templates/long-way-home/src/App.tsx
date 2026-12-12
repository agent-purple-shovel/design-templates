import { memo, useState, useRef, useEffect } from "react";
import {
  ArrowRight,
  ArrowLeft,
  List,
  X,
  MoveHorizontal,
  Columns2,
} from "lucide-react";
import { chapters, type Chapter } from "./story";
import { frame, locations } from "./map";
import { Print } from "./Print";
import { styles } from "./styles";

const Plate = memo(Print);
const number = (n: number) => String(n + 1).padStart(2, "0");
export default function App({ story = chapters }: { story?: Chapter[] }) {
  if (!story.length)
    return (
      <article className="p-8">
        <h1>The Long Way Home</h1>
        <p>There are no accounts in this edition.</p>
      </article>
    );
  return <Street story={story} />;
}
function Street({ story }: { story: Chapter[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const [split, setSplit] = useState(50);
  const [fixed, setFixed] = useState(false);
  function compare(percent: number, lock = false) {
    setSplit(percent);
    setFixed(lock);
  }
  const [phone, setPhone] = useState(false);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const query = window.matchMedia?.("(max-width: 740px)");
    if (!query) return;
    const change = () => setPhone(query.matches);
    change();
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  const current = index ?? 0;
  const chapter = story[current];
  const { width, left } = frame(index === null ? null : chapter.place, phone);
  const plateStyle = {
    width: 144000 / width + "%",
    left: (-100 * left) / width + "%",
  };
  useEffect(() => {
    if (index !== null) {
      heading.current?.focus({ preventScroll: true });
      surface.current?.scrollIntoView?.({ block: "nearest" });
    }
  }, [index]);
  function visit(i: number) {
    setOpen(false);
    setIndex(i);
    const pin = locations[story[i].place];
    // An era button is an intentional era choice. In comparison, expose the reported side.
    if (!fixed) {
      const crop = frame(story[i].place, phone);
      const at = (100 * (pin.x - crop.left)) / crop.width;
      setSplit(
        pin.era === "yard"
          ? Math.max(split, Math.ceil(at + 16))
          : Math.min(split, Math.floor(at - 16)),
      );
    }
    if (i === index) heading.current?.focus();
  }
  function reset() {
    setOpen(false);
    setIndex(null);
    compare(50);
    trigger.current?.focus();
  }
  return (
    <article className="lwh">
      <style>{styles}</style>
      <header className="flex items-center justify-between relative">
        <div className="mast flex items-center gap-2">
          <svg
            width="34"
            height="29"
            viewBox="0 0 36 30"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M1 28V13H35V28H31V22a4 4 0 0 0-8 0v6H13V22a4 4 0 0 0-8 0v6ZM0 10H36V12H0ZM10 9A8 8 0 0 1 26 9Z" />
          </svg>
          Borough Journal
        </div>
        <span className="edition small hidden sm:block">
          Field notes &nbsp; / &nbsp; No. 07
        </span>
        <div
          ref={menu}
          className="relative"
          onBlur={(e) => {
            if (!menu.current?.contains(e.relatedTarget)) setOpen(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setOpen(false);
              trigger.current?.focus();
            }
          }}
        >
          <button
            ref={trigger}
            className="flex items-center gap-2 font-semibold"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={19} /> : <List size={20} />} Chapters
          </button>
          {open && (
            <nav aria-label="Chapters">
              <button onClick={reset}>Street overview</button>
              {story.map((c, i) => (
                <button
                  key={c.place}
                  onClick={() => visit(i)}
                  aria-current={index === i ? "location" : undefined}
                >
                  {number(i)} &nbsp; {c.title}
                </button>
              ))}
            </nav>
          )}
        </div>
      </header>
      <div className="intro text-center">
        <h1>
          The Long <em>Way</em> Home
        </h1>
        <p>How a freight yard became a public garden on Bell Street.</p>
      </div>
      <figure aria-label="Compare Bell Street in 1968 and 2024">
        <div
          className="scene relative overflow-hidden"
          ref={surface}
          style={{ aspectRatio: width / 480 }}
        >
          <div className="plate" style={plateStyle}>
            <Plate garden />
          </div>
          <div
            className="absolute inset-0"
            style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
          >
            <div className="plate" style={plateStyle}>
              <Plate />
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={split}
            aria-label="Freight yard share"
            aria-valuetext={`${split}% freight yard, ${100 - split}% public garden`}
            onInput={(e) => compare(e.currentTarget.valueAsNumber)}
          />
          <div className="seam" style={{ left: split + "%" }}></div>
          <div
            className="grip"
            style={{ left: `clamp(25px,${split}%,calc(100% - 25px))` }}
          >
            <span>
              <MoveHorizontal size={26} />
            </span>
          </div>
          {story.map((c, i) => {
            const pin = locations[c.place],
              at = (100 * (pin.x - left)) / width;
            if (
              at < 6 ||
              at > 94 ||
              (index !== null && i !== index) ||
              (!fixed && (pin.era === "yard" ? at >= split : at <= split))
            )
              return null;
            return (
              <button
                className="pin"
                style={{ left: at + "%", top: pin.y / 4.8 + "%" }}
                key={c.place}
                aria-label={"Read " + c.title}
                onClick={() => visit(i)}
              >
                {number(i)}
              </button>
            );
          })}
        </div>
        <figcaption className="flex justify-between items-center">
          <button
            className="era yard"
            aria-pressed={split === 100}
            onClick={() => compare(100, true)}
          >
            <b>1968</b> Freight yard
          </button>
          <button
            className="compare"
            onClick={() => compare(50)}
            aria-label="Compare eras equally"
          >
            <Columns2 size={17} />{" "}
            <span>{split === 50 ? "Drag to compare" : "Reset split"}</span>
          </button>
          <button
            className="era garden"
            aria-pressed={split === 0}
            onClick={() => compare(0, true)}
          >
            <b>2024</b> Public garden
          </button>
        </figcaption>
      </figure>
      <div className="reading">
        {story.map((c, i) => (
          <section key={c.place} hidden={i !== current}>
            <div className="chapter">
              <div>
                <div className="small folio">
                  Chapter {number(i)} &nbsp; / &nbsp; {number(story.length - 1)}
                </div>
                <h2 ref={i === current ? heading : null} tabIndex={-1}>
                  {c.title}
                </h2>
              </div>
              <div>
                <blockquote>“{c.quote}”</blockquote>
                <p className="source">{c.voice}</p>
                <p className="report">{c.report}</p>
              </div>
              <div className="turn flex gap-3 items-center">
                {i > 0 && (
                  <button
                    aria-label="Previous chapter"
                    onClick={() => visit(i - 1)}
                  >
                    <ArrowLeft size={20} />
                  </button>
                )}
                {i === story.length - 1 ? (
                  <button onClick={reset}>
                    Back to start <ArrowRight size={19} />
                  </button>
                ) : (
                  <button
                    aria-label={"Next chapter: " + story[i + 1].title}
                    onClick={() => visit(i + 1)}
                  >
                    Next chapter <ArrowRight size={19} />
                  </button>
                )}
              </div>
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}
