import React, {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  FileText,
  Folder,
  FolderOpen,
  History as Clock,
  Link2,
  MessageSquare,
  MessageSquarePlus,
  PanelLeft,
  Pencil,
  Search,
  Star,
  X,
} from "lucide-react";
import {
  author,
  backlinks,
  initial,
  parts,
  target,
  type Thread,
} from "./pages";
import { Avatar, Discussion, Editor, Finder, History } from "./Panels";
import Coast from "./Coast";
import "./folio.css";

type Panel = "Pages" | "Search" | "Edit page" | "Comments" | "Version history";
function Overlay({
  title,
  close,
  children,
}: {
  title: Panel;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    dialog.querySelector<HTMLElement>("input,textarea.folio-edit")?.focus();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      className="folio-dialog"
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current && title !== "Edit page") close();
      }}
    >
      <div className="folio-sheet">
        <header className="folio-row">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

export default function App() {
  const [pages, setPages] = useState(initial);
  const [index, setIndex] = useState(0);
  const [stars, setStars] = useState([0, 4, 7]);
  const [folders, setFolders] = useState(["Fieldwork", "Studio"]);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [selected, setSelected] = useState(-1);
  const [quote, setQuote] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const [notice, setNotice] = useState("");
  const title = useRef<HTMLHeadingElement>(null);
  const app = useRef<HTMLDivElement>(null);
  const reader = useRef<HTMLDivElement>(null);
  const page = pages[index];
  const version = page.history[0];
  const starred = stars.includes(index);
  const comments = page.threads.filter((t) => !t.resolved).length;
  const incoming = backlinks(pages, index);
  useEffect(() => {
    function search(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.key.toLowerCase() !== "k" ||
        !(e.metaKey || e.ctrlKey)
      )
        return;
      if (panel && panel !== "Pages") return;
      if (
        !app.current?.contains(document.activeElement) &&
        !(
          document.activeElement === document.body &&
          app.current?.parentElement?.id === "root"
        )
      )
        return;
      e.preventDefault();
      setPanel("Search");
    }
    document.addEventListener("keydown", search);
    return () => document.removeEventListener("keydown", search);
  }, [panel]);
  function go(i: number) {
    setIndex(i);
    setNotice("");
    setPanel(null);
    if (!folders.includes(pages[i].folder))
      setFolders([...folders, pages[i].folder]);
    if (reader.current) reader.current.scrollTop = 0;
    title.current?.focus({ preventScroll: true });
  }
  function discuss(i = -1, text = "") {
    setSelected(i);
    setQuote(text);
    setPanel("Comments");
  }
  function update(threads: Thread[]) {
    setPages(pages.map((p, i) => (i === index ? { ...p, threads } : p)));
  }
  function save(body: string) {
    const next = { body, by: author, when: "Just now" };
    setPages(
      pages.map((p, i) =>
        i === index ? { ...p, history: [next, ...p.history] } : p,
      ),
    );
    setPanel(null);
    setNotice(panel === "Edit page" ? "Changes saved" : "Version restored");
    if (reader.current) reader.current.scrollTop = 0;
  }
  function item(i: number, favourite = false) {
    return (
      <button
        key={i}
        className="folio-item"
        aria-current={i === index ? "page" : undefined}
        onClick={() => go(i)}
      >
        {favourite ? <Star /> : <FileText />}
        {pages[i].title}
      </button>
    );
  }
  const tree = (
    <nav aria-label="Notebook">
      <button
        className="folio-search"
        aria-label="Search"
        onClick={() => setPanel("Search")}
      >
        <Search />
        Search<kbd>⌘ K</kbd>
      </button>
      {stars.length > 0 && (
        <>
          <h3>Favourites</h3>
          {stars.map((i) => item(i, true))}
        </>
      )}
      <h3>Pages</h3>
      {Array.from(new Set(pages.map((p) => p.folder))).map((folder) => {
        const expanded = folders.includes(folder);
        return (
          <div key={folder}>
            <button
              className="folio-folder"
              aria-expanded={expanded}
              onClick={() =>
                setFolders(
                  expanded
                    ? folders.filter((f) => f !== folder)
                    : [...folders, folder],
                )
              }
            >
              {expanded ? <ChevronDown /> : <ChevronRight />}
              {expanded ? <FolderOpen /> : <Folder />}
              {folder}
            </button>
            {expanded && (
              <div className="folio-branch">
                {pages.map((p, i) => p.folder === folder && item(i))}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
  function paragraph(line: string, n: number) {
    const link = (token: string, i: number) => {
      const id = target(token);
      return id < 0 ? (
        token
      ) : (
        <button key={i} className="folio-link" onClick={() => go(id)}>
          {pages[id].title}
        </button>
      );
    };
    if (line.startsWith("## "))
      return <h2 key={n}>{parts(line.slice(3)).map(link)}</h2>;
    const fragments = parts(line);
    const thread = page.threads.findIndex(
      (t) =>
        !t.resolved &&
        t.quote &&
        fragments.some(
          (fragment, i) => i % 2 === 0 && fragment.includes(t.quote),
        ),
    );
    const note = page.threads[thread];
    const anchor =
      fragments
        .find((f, i) => i % 2 === 0 && f.trim())
        ?.trim()
        .slice(0, 55) ?? "";
    function annotate(token: string, i: number) {
      if (!note || i % 2 !== 0 || !token.includes(note.quote))
        return link(token, i);
      const start = token.indexOf(note.quote);
      return (
        <React.Fragment key={i}>
          {token.slice(0, start)}
          <button className="folio-mark" onClick={() => discuss(thread)}>
            {note.quote}
          </button>
          {token.slice(start + note.quote.length)}
        </React.Fragment>
      );
    }
    return (
      <div className="folio-passage" key={n}>
        <p>{fragments.map(annotate)}</p>
        <button
          className={"folio-pin" + (note ? " folio-active" : "")}
          aria-label={
            note
              ? "View comments on " + note.quote
              : "Comment on paragraph " + (n + 1)
          }
          onClick={() => (note ? discuss(thread) : discuss(-1, anchor))}
        >
          {note ? (
            <>
              <MessageSquare />
              {note.messages.length}
            </>
          ) : (
            <MessageSquarePlus />
          )}
        </button>
      </div>
    );
  }
  return (
    <div className={"folio-app" + (collapsed ? " folio-closed" : "")} ref={app}>
      <aside>
        <div className="folio-brand">
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <path
              d="M2 7L10 3V26L2 30ZM12 7L20 3V23L12 27ZM22 7L30 3V20L22 24Z"
              fill="currentColor"
            />
          </svg>
          Folio
          <button
            title="Hide pages"
            aria-label="Hide pages"
            onClick={() => setCollapsed(true)}
          >
            <PanelLeft />
          </button>
        </div>
        {tree}
        <div className="folio-profile">
          <Avatar name={author} />
          {author}
        </div>
      </aside>
      <div className="folio-main">
        <header className="folio-bar">
          <button
            className="folio-mobile"
            aria-label="Show pages"
            onClick={() => setPanel("Pages")}
          >
            <PanelLeft />
          </button>
          {collapsed && (
            <button
              className="folio-expand"
              aria-label="Expand pages"
              onClick={() => setCollapsed(false)}
            >
              <PanelLeft />
            </button>
          )}
          <div className="folio-crumb">
            <span>{page.folder}</span>
            <ChevronRight />
            {page.title}
          </div>
          <button
            className="folio-mobile"
            aria-label="Search"
            onClick={() => setPanel("Search")}
          >
            <Search />
          </button>
          <span className="folio-word">Folio</span>
          <div className="folio-tools">
            <button
              aria-pressed={starred}
              title="Favourite"
              aria-label="Favourite"
              onClick={() =>
                setStars(
                  starred
                    ? stars.filter((i) => i !== index)
                    : [...stars, index],
                )
              }
            >
              <Star fill={starred ? "currentColor" : "none"} />
            </button>
            <button
              title="Version history"
              aria-label="Version history"
              onClick={() => setPanel("Version history")}
            >
              <Clock />
            </button>
            <button
              title="Comments"
              aria-label="Comments"
              onClick={() => discuss()}
            >
              <MessageSquare />
              {comments || ""}
            </button>
            <button
              className="folio-btn folio-dark"
              aria-label="Edit page"
              onClick={() => setPanel("Edit page")}
            >
              <Pencil />
              Edit<span> page</span>
            </button>
          </div>
        </header>
        <div className="folio-reader" ref={reader}>
          <article className="folio-paper">
            {index === 0 && <Coast />}
            <h1 tabIndex={-1} ref={title}>
              {page.title}
            </h1>
            <div className="folio-meta">
              <Avatar name={version.by} />
              {version.by}
              <span>·</span>Edited{" "}
              {version.when
                .replace("Today, ", "today at ")
                .replace("Just now", "just now")
                .replace("Yesterday", "yesterday")}
            </div>
            {notice && (
              <div role="status" className="folio-row folio-notice">
                {notice}
                <button
                  className="folio-link"
                  onClick={() => setPanel("Version history")}
                >
                  View history
                </button>
              </div>
            )}
            {version.body.split(/\n+/).map(paragraph)}
            <footer>
              <h3>
                <Link2 />
                Backlinks · {incoming.length}
              </h3>
              {incoming.length ? (
                incoming.map((p) => (
                  <button
                    className="folio-link"
                    key={p.title}
                    onClick={() => go(pages.indexOf(p))}
                  >
                    {p.title}
                    <ArrowUpRight />
                  </button>
                ))
              ) : (
                <small>No other pages link here yet.</small>
              )}
            </footer>
          </article>
        </div>
      </div>
      {panel && (
        <Overlay key={panel} title={panel} close={() => setPanel(null)}>
          {panel === "Pages" ? (
            tree
          ) : panel === "Search" ? (
            <Finder pages={pages} go={go} />
          ) : panel === "Edit page" ? (
            <Editor page={page} save={save} close={() => setPanel(null)} />
          ) : panel === "Version history" ? (
            <History page={page} restore={save} />
          ) : (
            <Discussion
              page={page}
              selected={selected}
              quote={quote}
              update={update}
            />
          )}
        </Overlay>
      )}
    </div>
  );
}
