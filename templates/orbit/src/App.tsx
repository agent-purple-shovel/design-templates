import React, { useState } from "react";
import {
  Orbit,
  Search,
  ChevronRight,
  Plus,
  Columns3,
  ChartGantt,
  TriangleAlert,
  Undo2,
  CalendarDays,
  SlidersHorizontal,
} from "lucide-react";
import { initial, people, dependency, type Task } from "./model";
import { Sky, Portrait } from "./Art";
import Editor, { Choice } from "./Editor";
import { Board, Timeline } from "./Views";
import "./orbit.css";

export default function App() {
  const [tasks, set] = useState(initial);
  const [previous, remember] = useState<Task[]>();
  const [task, edit] = useState<Task>();
  const [lane, select] = useState(0);
  const [timeline, view] = useState(false);
  const [query, search] = useState("");
  const [filter, choose] = useState(0);
  const conflicts = tasks.filter((t) => dependency(t, tasks).conflict);
  const done = tasks.filter((t) => t.lane === 3).length;
  const shown = tasks.filter(
    (t) =>
      (!filter ||
        (filter === 1
          ? dependency(t, tasks).blocked
          : t.owner === filter - 2)) &&
      ("NVA-" + t.id + " " + t.title)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  function clear() {
    choose(0);
    search("");
  }
  function add(lane: number) {
    edit({
      id: Math.max(...tasks.map((t) => t.id)) + 1,
      title: "",
      lane,
      owner: Math.max(0, filter - 2),
      tag: 0,
      priority: 1,
      start: 14,
      end: 15,
    });
  }
  function save(t: Task) {
    remember(tasks);
    set(
      tasks.some((r) => r.id === t.id)
        ? tasks.map((r) => (r.id === t.id ? t : r))
        : [t, ...tasks],
    );
    select(t.lane);
    if (!task?.title) clear();
    edit(undefined);
  }
  return (
    <main className="orbit-app">
      <header className="orbit-nav">
        <strong>
          <Orbit size={29} />
          Orbit
        </strong>
        <span>
          Lumen Studio <ChevronRight size={14} /> Projects
        </span>
        <label>
          <Search size={17} />
          <input
            type="search"
            aria-label="Search tasks"
            placeholder="Search tasks"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <Portrait id={0} />
      </header>
      <section className="orbit-hero">
        <Sky />
        <div className="orbit-copy">
          <div>
            <CalendarDays size={15} />
            Sprint 04 <i /> 7–20 Sep 2026
          </div>
          <h1>Nova mobile launch</h1>
          <div>
            <div className="orbit-team">
              {people.map((p, i) => (
                <Portrait key={p} id={i} />
              ))}
            </div>
            <meter
              value={done}
              max={tasks.length}
              aria-label="Tasks completed"
            />
            {done} of {tasks.length} complete
          </div>
        </div>
      </section>
      <div className="orbit-content">
        <div className="orbit-tools">
          <div className="orbit-toggle">
            <button aria-pressed={!timeline} onClick={() => view(false)}>
              <Columns3 size={16} />
              Board
            </button>
            <button aria-pressed={timeline} onClick={() => view(true)}>
              <ChartGantt size={17} />
              Timeline
            </button>
          </div>
          {previous && (
            <button
              className="orbit-undo"
              aria-label="Undo last change"
              onClick={() => {
                set(previous);
                remember(undefined);
              }}
            >
              <Undo2 size={16} />
              Undo
            </button>
          )}
          {conflicts.length > 0 && (
            <button className="orbit-warn" onClick={() => edit(conflicts[0])}>
              <TriangleAlert size={16} />
              {conflicts.length}{" "}
              {conflicts.length === 1 ? "conflict" : "conflicts"}
            </button>
          )}
          <div className="orbit-filter">
            <SlidersHorizontal size={15} />
            <Choice
              label="Filter tasks"
              value={filter}
              options={["All tasks", "Blocked", ...people]}
              change={choose}
            />
          </div>
          <button className="orbit-primary" onClick={() => add(0)}>
            <Plus size={17} />
            Add task
          </button>
        </div>
        {!shown.length ? (
          <div className="orbit-empty">
            <Search />
            <h2>No matching tasks</h2>
            <button className="orbit-secondary" onClick={clear}>
              Clear filters
            </button>
          </div>
        ) : timeline ? (
          <Timeline tasks={tasks} shown={shown} edit={edit} />
        ) : (
          <Board
            lane={lane}
            select={select}
            tasks={tasks}
            shown={shown}
            edit={edit}
            add={add}
          />
        )}
      </div>
      {task && (
        <Editor
          task={task}
          tasks={tasks}
          close={() => edit(undefined)}
          save={save}
        />
      )}
    </main>
  );
}
