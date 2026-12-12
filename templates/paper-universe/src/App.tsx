import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Creature } from "./Creatures";
import { Landscape } from "./Landscape";
import { Frame, Grain, Understory } from "./Frame";
import "./paper-universe.css";

const scenes = [
  { name: "Foldwood", animals: ["Fox", "Owl", "Hare"] },
  { name: "Coral Cove", animals: ["Seal", "Puffin", "Crab"] },
  { name: "Moon Valley", animals: ["Bear", "Bat", "Raccoon"] },
];
const projects = [
  [
    "The Pocket Post",
    "Picture book",
    "A fox delivers letters to houses without numbers. We cut each street from a single sheet, folding out the doors for little readers to open.",
  ],
  [
    "After Hours",
    "Festival identity",
    "An owl kept watch over a night of woodland concerts. We turned its two round eyes into die-cut windows on the printed programme.",
  ],
  [
    "Spring Forward",
    "Stop motion",
    "A hare races the first thaw in six short cinema idents. Each leap took twelve replacement poses and a very patient pair of scissors.",
  ],
  [
    "Low Tide",
    "Editorial",
    "For a coastal field journal, we built rock pools in layers of tracing paper. The seal breaks the surface on the fold of the centre spread.",
  ],
  [
    "Postcards from North",
    "Print series",
    "A puffin guides travellers between tiny island ports. Three inks and the bare paper make up the entire set of folding postcards.",
  ],
  [
    "Sideways",
    "Packaging",
    "A curious crab scuttles around four sides of a sea salt carton. Line up the packs and its footprints join across the shelf.",
  ],
  [
    "The Great Sleep",
    "Window display",
    "We built a sleeping bear large enough to fill a bookshop window. Its folded winter coat opens into a forest of miniature stories.",
  ],
  [
    "Echo Echo",
    "Record sleeve",
    "Two wings unfold to reveal the lyrics of a twilight folk record. Silver foil traces the path of the bat’s call across the inner sleeve.",
  ],
  [
    "Lost & Found",
    "Short film",
    "A raccoon collects the things we lose at night. We lit the miniature set through pinholes to make a sky full of missing buttons.",
  ],
];
type Panel = "studio" | "projects" | number | null;

function Mark({ icon }: { icon: string }) {
  const paths: Record<string, string> = {
    previous: "M21 12H3M11 4L3 12L11 20",
    next: "M3 12H21M13 4L21 12L13 20",
    pause: "M8 5V19M16 5V19",
    play: "M6 4L19 12L6 20Z",
    close: "M5 5L19 19M19 5L5 19",
    hint: "M9 17C9 13 5 14 5 9A7 7 0 1 1 19 9C19 14 15 13 15 17ZM10 21H14",
    grid: "M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z",
    check: "M4 12L10 18L20 6",
    plus: "M5 12H19M12 5V19",
  };
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth={icon === "pause" ? 3 : 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[icon]} />
    </svg>
  );
}

function Book({
  panel,
  show,
  discovered,
}: {
  panel: Exclude<Panel, null>;
  show: (panel: Panel) => void;
  discovered: number[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const node = dialog.current!;
    const trigger = document.activeElement;
    if (node.showModal) node.showModal();
    else node.setAttribute("open", "");
    return () => {
      node.close?.();
      if (trigger instanceof window.HTMLElement) trigger.focus();
    };
  }, []);
  useEffect(() => {
    dialog.current?.scrollTo?.(0, 0);
    close.current?.focus();
  }, [panel]);
  const project = typeof panel === "number" ? projects[panel] : null;
  return (
    <dialog
      ref={dialog}
      aria-labelledby="paper-universe-title"
      className="paper-universe-book"
      onCancel={(e) => {
        e.preventDefault();
        show(null);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          show(null);
        }
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) show(null);
      }}
    >
      <article>
        <button
          className="paper-universe-circle paper-universe-close"
          onClick={() => show(null)}
          ref={close}
          aria-label="Close"
        >
          <Mark icon="close" />
        </button>
        {typeof panel === "number" && project ? (
          <>
            <div
              className="paper-universe-print"
              data-scene={Math.floor(panel / 3)}
            >
              <Landscape scene={Math.floor(panel / 3)} print />
              <Creature
                kind={scenes[Math.floor(panel / 3)].animals[panel % 3]}
              />
            </div>
            <div className="paper-universe-copy">
              <small>{project[1]}</small>
              <h2 id="paper-universe-title">{project[0]}</h2>
              <p>{project[2]}</p>
              <button onClick={() => show("projects")}>
                <Mark icon="grid" /> All projects
              </button>
            </div>
          </>
        ) : panel === "studio" ? (
          <div className="paper-universe-copy">
            <Creature kind="Fox" />
            <small>Illustration studio</small>
            <h2 id="paper-universe-title">Paper Universe</h2>
            <p>
              We’re a tiny studio working with paper, scissors and light. We
              build worlds for books, screens and shop windows, one fold at a
              time.
            </p>
            <p>
              Explore three scenes with the arrows below the landscape. Choose a
              creature to open its project, or use Hint to spot one you’ve
              missed. Your finds last until you reload.
            </p>
            <button onClick={() => show("projects")}>
              <Mark icon="grid" /> View projects
            </button>
          </div>
        ) : (
          <div className="paper-universe-copy">
            <small>Selected work</small>
            <h2 id="paper-universe-title">Projects</h2>
            {scenes.map((s, i) => (
              <section key={s.name}>
                <h3>{s.name}</h3>
                {s.animals.map((a, j) => {
                  const id = i * 3 + j;
                  return (
                    <button key={a} onClick={() => show(id)}>
                      <Creature kind={a} />
                      {projects[id][0]}
                      {discovered.includes(id) && (
                        <span aria-label="Found">✓</span>
                      )}
                      <Mark icon="next" />
                    </button>
                  );
                })}
              </section>
            ))}
          </div>
        )}
      </article>
    </dialog>
  );
}

export default function App() {
  const [scene, setScene] = useState(0);
  const [found, setFound] = useState<number[]>([]);
  const [hint, setHint] = useState<number | null>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const [paused, setPaused] = useState(false);
  const current = scenes[scene];
  const count = current.animals.filter((_, i) =>
    found.includes(scene * 3 + i),
  ).length;
  function go(index: number) {
    setScene((index + scenes.length) % scenes.length);
    setHint(null);
  }
  function move(e: PointerEvent<HTMLElement>) {
    if (paused || panel !== null || e.pointerType === "touch") return;
    const bounds = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty(
      "--paper-universe-x",
      `${(0.5 - (e.clientX - bounds.left) / bounds.width) * 22}px`,
    );
    e.currentTarget.style.setProperty(
      "--paper-universe-y",
      `${(0.5 - (e.clientY - bounds.top) / bounds.height) * 14}px`,
    );
  }
  return (
    <main
      className="paper-universe"
      data-scene={scene}
      data-paused={paused || panel !== null}
      onPointerMove={move}
      onPointerLeave={(e) => {
        if (paused || panel !== null) return;
        e.currentTarget.style.removeProperty("--paper-universe-x");
        e.currentTarget.style.removeProperty("--paper-universe-y");
      }}
      onKeyDown={(e) => {
        if (panel !== null || e.altKey || e.metaKey || e.ctrlKey) return;
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          go(scene + (e.key === "ArrowRight" ? 1 : -1));
        }
      }}
    >
      <div className="paper-universe-stage" inert={panel !== null}>
        <header>
          <div className="paper-universe-brand">
            <Creature kind="Fox" />
            <div>
              Paper Universe<small>Illustration studio</small>
            </div>
          </div>
          <nav aria-label="Studio navigation">
            <button onClick={() => setPanel("studio")}>Studio</button>
            <button onClick={() => setPanel("projects")}>
              <Mark icon="grid" />
              Projects
            </button>
            <button
              className="paper-universe-circle"
              aria-label={paused ? "Resume motion" : "Pause motion"}
              onClick={() => setPaused(!paused)}
            >
              <Mark icon={paused ? "play" : "pause"} />
            </button>
          </nav>
        </header>
        <div className="paper-universe-world">
          <div key={scene} className="paper-universe-transition">
            <Landscape scene={scene} />
            <Frame right={false} scene={scene} />
            <Frame right scene={scene} />
          </div>
          <div className="paper-universe-heading" aria-live="polite">
            <small>Scene 0{scene + 1} / 03</small>
            <h1>{current.name}</h1>
            <p>
              {count === 3
                ? found.length === 9
                  ? "You found all nine creatures!"
                  : "All three found! Explore another scene."
                : hint !== null
                  ? `Look for the ${current.animals[hint].toLowerCase()} ${["on the left", "up high", "on the right"][hint]}.`
                  : "Find three creatures to reveal our projects."}
            </p>
          </div>
          {current.animals.map((animal, i) => {
            const id = scene * 3 + i;
            const seen = found.includes(id);
            return (
              <button
                key={i}
                className={`paper-universe-animal paper-universe-spot${i}`}
                aria-label={`Open ${animal} project${seen ? ", found" : ""}`}
                data-hint={hint === i}
                data-found={seen}
                onClick={() => {
                  if (!seen) setFound([...found, id]);
                  setHint(null);
                  setPanel(id);
                }}
              >
                <Creature kind={animal} />
                <svg
                  aria-hidden="true"
                  className="paper-universe-perch"
                  viewBox="0 0 180 60"
                >
                  {i === 1 && scene === 1 ? (
                    <>
                      <path
                        fill="var(--paper-universe-soil)"
                        d="M0 54L28 16L120 11L180 34V60Z"
                      />
                      <path
                        fill="var(--paper-universe-hill)"
                        d="M28 16L120 11L180 34V60L90 57Z"
                      />
                    </>
                  ) : i === 1 ? (
                    <>
                      <path
                        fill="#652f22"
                        d="M0 17L129 10L157 0L149 12L180 12L175 32L93 31Z"
                      />
                      <path fill="#b6622e" d="M0 17L180 12L81 23Z" />
                      <path
                        fill="#f6ac3c"
                        d="M66 12l8 -1 1 9 -8 1M105 10l8 -2 1 10 -8 1"
                      />
                    </>
                  ) : (
                    <>
                      <path
                        d="M1 56Q-1 19 35 26Q46 1 78 17Q105 -11 132 18Q170 6 180 52L141 60L25 59Z"
                        fill="var(--paper-universe-pine)"
                      />
                      <path
                        d="M24 54Q52 24 70 37Q80 15 109 31Q125 12 150 36L173 56Q66 68 24 54Z"
                        fill="var(--paper-universe-bush)"
                      />
                      <path
                        d="M68 40Q46 43 43 18Q70 22 68 40M122 34Q125 12 150 16Q139 35 122 34"
                        fill="var(--paper-universe-leaf)"
                      />
                    </>
                  )}
                </svg>
                <span>
                  <Mark icon={seen ? "check" : "plus"} />
                </span>
              </button>
            );
          })}
          <Understory right={false} />
          <Understory right />
          <div className="paper-universe-floor" />
        </div>
        <Grain />
        <footer>
          <div className="paper-universe-count" role="status">
            <span>
              {current.animals.map((a, i) => (
                <span key={a} data-found={found.includes(scene * 3 + i)}>
                  <Creature kind={a} />
                </span>
              ))}
            </span>
            {count} / 3 found
          </div>
          <nav aria-label="Scenes">
            <button
              aria-label="Previous scene"
              className="paper-universe-circle"
              onClick={() => go(scene - 1)}
            >
              <Mark icon="previous" />
            </button>
            {scenes.map((s, i) => (
              <button
                className="paper-universe-thumb"
                key={s.name}
                aria-label={s.name}
                aria-current={scene === i ? "true" : undefined}
                onClick={() => go(i)}
              >
                <span data-scene={i}>
                  <svg aria-hidden="true" viewBox="0 0 80 80">
                    <circle
                      cx="47"
                      cy="26"
                      r="15"
                      fill="var(--paper-universe-sun)"
                    />
                    <path
                      d="M-4 42L25 16L48 44L72 28L85 47V85H-4Z"
                      fill="var(--paper-universe-peak)"
                    />
                    <path
                      d="M7 35L25 16L38 32L26 28L23 34L19 30Z"
                      fill="var(--paper-universe-snow)"
                    />
                    <path
                      d="M-4 42Q40 54 88 37V81H-4Z"
                      fill="var(--paper-universe-field)"
                    />
                    <path
                      d="M-4 54Q50 67 88 49V81H-4Z"
                      fill="var(--paper-universe-hill)"
                    />
                    <path
                      d={
                        i === 1
                          ? "M-3 47H85V85H-3Z"
                          : "M35 47Q67 53 41 59T74 83H35Q5 69 33 59T35 47"
                      }
                      fill="var(--paper-universe-water)"
                    />
                    {i === 1 ? (
                      <path
                        d="M-4 47L8 38H29L40 52L-4 56ZM15 40L17 16H22L25 39Z"
                        fill="var(--paper-universe-soil)"
                      />
                    ) : (
                      <path
                        d="M-3 73L12 30L26 72L0 81ZM56 76L71 42L86 73Z"
                        fill="var(--paper-universe-pine)"
                      />
                    )}
                  </svg>
                </span>
              </button>
            ))}
            <button
              aria-label="Next scene"
              className="paper-universe-circle"
              onClick={() => go(scene + 1)}
            >
              <Mark icon="next" />
            </button>
          </nav>
          <button
            className="paper-universe-hint"
            onClick={() => {
              if (count === 3) go(scene + 1);
              else
                setHint(
                  hint === null
                    ? current.animals.findIndex(
                        (_, i) => !found.includes(scene * 3 + i),
                      )
                    : null,
                );
            }}
          >
            {count === 3 ? (
              "Next scene"
            ) : (
              <>
                <Mark icon="hint" />
                {hint === null ? "Hint" : "Hide hint"}
              </>
            )}
          </button>
        </footer>
      </div>
      {panel !== null && (
        <Book panel={panel} show={setPanel} discovered={found} />
      )}
    </main>
  );
}
