import React, { useState } from "react";
import {
  Bookmark,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search,
  SlidersHorizontal,
  Undo2,
  Users,
  X,
} from "lucide-react";
import { people, stages, type Candidate } from "./model";
import { Menu, Modal } from "./Controls";
import Feedback from "./Feedback";
import Portrait from "./Portrait";
import "./talent.css";

function Brand() {
  return (
    <div className="talent-brand">
      <svg aria-hidden="true" width="36" height="36" viewBox="-20 -20 40 40">
        {Array.from({ length: 8 }, (_, i) => (
          <ellipse
            key={i}
            cy="-10"
            rx="5.3"
            ry="10"
            transform={"rotate(" + 45 * i + ")"}
          />
        ))}
        <circle r="4.5" fill="#ffb37d" />
      </svg>
      Talent
    </div>
  );
}
function Artwork({ id }: { id: number }) {
  return (
    <div className="talent-picture" aria-hidden="true">
      <svg className="talent-stars" viewBox="0 0 300 300">
        <path
          fill="#fff4cf"
          d="M42 57Q44 91 72 92Q45 95 43 130Q40 95 13 94Q39 91 42 57M261 130Q262 153 281 156Q263 157 261 181Q258 158 242 156Q259 154 261 130"
        />
        <path
          d="M235 54l10-22M248 64l21-12M253 77l15 2"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="4"
        />
        <path
          className="talent-rays"
          d="M32 169l-12-9M28 184l-17 2"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="4"
        />
      </svg>

      <Portrait id={id} large />
    </div>
  );
}

export default function App() {
  const [list, setList] = useState(people);
  const [selected, select] = useState(0);
  const [query, search] = useState("");
  const [filter, setFilter] = useState(0);
  const [mobile, setMobile] = useState(false);
  const [last, setLast] = useState<{ id: number; stage: number } | null>(null);
  const person = list[selected];
  const visible = list
    .map((p, i) => i)
    .filter((i) => {
      const c = list[i];
      return (
        (!filter || (filter === 1 ? c.saved : c.stage === filter - 2)) &&
        (c.name + " " + c.role)
          .toLowerCase()
          .includes(query.toLowerCase().trim())
      );
    });
  const position = visible.indexOf(selected);
  function change(id: number, patch: Partial<Candidate>) {
    setList((old) => old.map((c, i) => (id === i ? { ...c, ...patch } : c)));
  }
  function reset() {
    setFilter(0);
    search("");
  }
  function pick(id: number) {
    select(id);
    setMobile(false);
  }
  function cycle(dir: number) {
    pick(
      visible[
        position < 0
          ? dir === 1
            ? 0
            : visible.length - 1
          : (position + dir + visible.length) % visible.length
      ],
    );
  }
  const filters = ["All candidates", "Shortlisted", ...stages];
  const candidates = (
    <>
      <div className="talent-between talent-roster-title">
        <h2>
          Candidates <small>{visible.length}</small>
        </h2>
        <Menu
          label="Filter candidates"
          value={filter}
          options={filters}
          choose={setFilter}
        >
          <SlidersHorizontal size={19} />
        </Menu>
      </div>
      <div className="talent-search">
        <Search size={19} />
        <input
          aria-label="Search candidates"
          placeholder="Search candidates"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        {query && (
          <button aria-label="Clear search" onClick={() => search("")}>
            <X size={16} />
          </button>
        )}
      </div>
      {filter !== 0 && (
        <button className="talent-clear" onClick={() => setFilter(0)}>
          {filters[filter]} <X size={14} />
        </button>
      )}
      {visible.map((id) => {
        const c = list[id];
        return (
          <button
            className="talent-entry"
            key={id}
            aria-current={id === selected ? "true" : undefined}
            onClick={() => pick(id)}
          >
            <Portrait id={id} />
            <span className="talent-who">
              <strong>{c.name}</strong>
              <small>{c.role}</small>
            </span>
            <span className={"talent-badge talent-stage" + c.stage}>
              {stages[c.stage]}
            </span>
          </button>
        );
      })}
      {!visible.length && (
        <div className="talent-empty">
          <strong>No matching candidates</strong>
          <button onClick={reset}>Clear search and filters</button>
        </div>
      )}
    </>
  );
  return (
    <div className="talent-app">
      <header>
        <div className="talent-between talent-wrap">
          <Brand />
          <div className="talent-line talent-account">
            <span>Hiring desk</span>
            <span className="talent-initials">AM</span>
          </div>
        </div>
      </header>
      <div className="talent-wrap talent-layout">
        <aside>{candidates}</aside>
        {mobile && (
          <Modal title="Hiring desk" close={() => setMobile(false)}>
            <div className="talent-roster">{candidates}</div>
          </Modal>
        )}
        <main>
          <div className="talent-between talent-mobile">
            <button onClick={() => setMobile(true)}>
              <Users size={18} />
              Candidates <ChevronDown size={16} />
            </button>
            <div className="talent-line">
              {[-1, 1].map((dir) => (
                <button
                  key={dir}
                  aria-label={
                    dir === 1 ? "Next candidate" : "Previous candidate"
                  }
                  disabled={
                    !visible.length || (visible.length === 1 && position === 0)
                  }
                  onClick={() => cycle(dir)}
                >
                  {dir === 1 ? <ChevronRight /> : <ChevronLeft />}
                </button>
              ))}
            </div>
          </div>
          <section className="talent-profile">
            <div className="talent-hero">
              <Artwork id={selected} />
              <div className="talent-copy">
                <h1>{person.name}</h1>
                <div className="talent-role">{person.role}</div>
                <div className="talent-facts">
                  <span>
                    <MapPin />
                    {person.city}
                  </span>
                  <span>
                    <BriefcaseBusiness />
                    {person.years} years’ experience
                  </span>
                </div>
                <div className="talent-actions">
                  <Menu
                    label="Move stage"
                    value={person.stage}
                    options={stages}
                    choose={(stage) => {
                      if (stage === person.stage) return;
                      setLast({ id: selected, stage: person.stage });
                      change(selected, { stage });
                    }}
                  >
                    Move stage <ChevronDown size={17} />
                  </Menu>
                  <button
                    aria-label="Shortlist"
                    title={
                      person.saved
                        ? "Remove from shortlist"
                        : "Add to shortlist"
                    }
                    aria-pressed={person.saved}
                    onClick={() => change(selected, { saved: !person.saved })}
                  >
                    <Bookmark
                      size={19}
                      fill={person.saved ? "currentColor" : "none"}
                    />
                  </button>
                </div>
              </div>
            </div>
            <ol aria-label="Hiring progress">
              {stages.map((stage, i) => (
                <li
                  key={stage}
                  aria-current={i === person.stage ? "step" : undefined}
                  className={i <= person.stage ? "talent-past" : ""}
                >
                  <span>
                    {i < person.stage && <Check size={13} strokeWidth={3} />}
                  </span>
                  {stage}
                </li>
              ))}
            </ol>
          </section>
          <div role="status">
            {last && (
              <div className="talent-undo">
                <span>
                  {list[last.id].name} moved to {stages[list[last.id].stage]}
                </span>
                <button
                  onClick={() => {
                    change(last.id, { stage: last.stage });
                    setLast(null);
                  }}
                >
                  <Undo2 size={17} />
                  Undo
                </button>
              </div>
            )}
          </div>
          <Feedback
            key={selected}
            person={person}
            update={(cards) => change(selected, { cards })}
          />
        </main>
      </div>
    </div>
  );
}
