import React, { useState, useRef, useEffect } from "react";
import {
  CalendarDays,
  Users,
  Clock4,
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  Columns3,
  List,
  X,
  SlidersHorizontal,
  ArrowLeft,
  MoveRight,
  Undo2,
  CalendarPlus,
  UserRound,
} from "lucide-react";
import {
  type Visit,
  today,
  time,
  dateLabel,
  shift,
  initial,
  patients,
  clinicians,
  services,
  waiting,
  conflict,
  opening,
} from "./diary";
import { Filters, Schedule } from "./Schedule";
import { Booking } from "./Booking";
import "./pulse.css";

type Panel =
  | "Patients"
  | "Waitlist"
  | "Patient record"
  | "Appointment"
  | "New appointment"
  | "Diary filters";
function Modal({
  title,
  back,
  close,
  children,
}: {
  title: string;
  back?: () => void;
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      className="pulse-dialog"
      aria-label={title}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div>
        <div className="pulse-row pulse-title">
          {back && (
            <button aria-label="Back" onClick={back}>
              <ArrowLeft />
            </button>
          )}
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export default function App() {
  const app = useRef<HTMLElement>(null);
  const reveal = useRef<number | null>(null);
  const [visits, setVisits] = useState(initial);
  const [day, setDay] = useState(today);
  const [visible, setVisible] = useState([0, 1, 2, 3]);
  const [agenda, setAgenda] = useState(false);
  const [panel, show] = useState<Panel>();
  const [query, search] = useState("");
  const [patient, view] = useState(0);
  const [draft, setDraft] = useState(initial[0]);
  const [previous, setPrevious] = useState<Panel>();
  const [undo, remember] = useState<{
    visits: Visit[];
    day: string;
    visible: number[];
    message: string;
  }>();
  const [notice, tell] = useState("");
  useEffect(() => {
    if (reveal.current === null) return;
    const booking = app.current?.querySelector<HTMLElement>(
      '[data-visit="' + reveal.current + '"]',
    );
    booking?.focus({ preventScroll: true });
    booking?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    reveal.current = null;
  }, [visits]);
  const queue = waiting.filter((p) => !visits.some((v) => v.patient === p));
  function choose(d: string) {
    setDay(d);
    show(undefined);
    tell("");
  }
  function toggle(id: number) {
    tell("");
    if (id === -1) setVisible([0, 1, 2, 3]);
    else if (!visible.includes(id)) setVisible([...visible, id].sort());
    else if (visible.length > 1) setVisible(visible.filter((s) => s !== id));
    else tell("Keep at least one practitioner visible.");
  }
  function directory(wait = false) {
    search("");
    show(wait ? "Waitlist" : "Patients");
  }
  function record(id: number) {
    view(id);
    setPrevious(panel);
    show("Patient record");
  }
  function add(staff = visible[0], start?: number, p = 0) {
    const v = {
      id: -1,
      day,
      staff,
      start: start ?? (day === today ? 615 : 480),
      length: 30,
      patient: p,
      service: 0,
      arrived: false,
    };
    setDraft({
      ...v,
      start:
        start ??
        opening(v, visits) ??
        opening({ ...v, start: 480 }, visits) ??
        v.start,
    });
    show("New appointment");
  }
  function edit(v: Visit) {
    setDraft(v);
    show("Appointment");
  }
  function change(changes: Partial<Visit>) {
    setDraft({ ...draft, ...changes });
  }
  function save(v: Visit, remove = false) {
    if (!remove && conflict(v, visits)) {
      edit(v);
      return;
    }
    const isNew = v.id === -1;
    const rest = visits.filter((a) => a.id !== v.id);
    const original = visits.find((a) => a.id === v.id);
    if (
      !remove &&
      original &&
      (Object.keys(v) as (keyof Visit)[]).every(
        (key) => v[key] === original[key],
      )
    ) {
      show(undefined);
      return;
    }
    remember({
      visits,
      day,
      visible,
      message:
        patients[v.patient] +
        (remove
          ? " cancelled"
          : (isNew ? " booked" : " updated") + " · " + time(v.start)),
    });
    const savedId = isNew ? Math.max(0, ...rest.map((a) => a.id)) + 1 : v.id;
    reveal.current = remove ? null : savedId;
    setVisits(
      remove
        ? rest
        : [
            ...rest,
            {
              ...v,
              id: savedId,
            },
          ],
    );
    choose(remove && original ? original.day : v.day);
    if (!remove && !visible.includes(v.staff)) toggle(v.staff);
  }
  const filters = (
    <Filters
      key={day}
      day={day}
      choose={choose}
      visible={visible}
      toggle={toggle}
    />
  );
  const addButton = (
    <button
      className="pulse-primary"
      aria-label="New appointment"
      onClick={() => add()}
    >
      <Plus />
      New<span> appointment</span>
    </button>
  );
  const ids = (panel === "Waitlist" ? queue : patients.map((_, i) => i)).filter(
    (i) => patients[i].toLowerCase().includes(query.trim().toLowerCase()),
  );
  const history = visits
    .filter((v) => v.patient === patient)
    .sort((a, b) => a.day.localeCompare(b.day) || a.start - b.start);
  return (
    <main ref={app} className="pulse-app">
      <header className="pulse-row pulse-nav">
        <div className="pulse-row pulse-brand">
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path
              d="M3 22H9L15 7L20 33L26 10L30 22H37"
              fill="none"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Pulse
        </div>
        <button
          className="pulse-current"
          onClick={() => {
            choose(today);
            setAgenda(false);
            toggle(-1);
          }}
        >
          <CalendarDays />
          Diary
        </button>
        <button onClick={() => directory()}>
          <Users />
          Patients
        </button>
        <button onClick={() => directory(true)}>
          <Clock4 />
          Waitlist <span>{queue.length}</span>
        </button>
        <button
          className="pulse-search"
          aria-label="Search patients"
          onClick={() => directory()}
        >
          <Search />
          <span>Search patients</span>
        </button>
        <div className="pulse-profile" title="Annie Miller · Reception">
          AM
        </div>
      </header>
      <div className="pulse-body">
        <aside>
          {filters}
          {notice && <p role="status">{notice}</p>}
        </aside>
        <section className="pulse-work">
          <div className="pulse-row pulse-bar">
            <h1>
              <span>{dateLabel(day)}</span>
              <span>{dateLabel(day, true)}</span>
            </h1>
            <div className="pulse-row pulse-dates">
              <button
                aria-label="Previous day"
                disabled={day === "1900-01-01"}
                onClick={() => choose(shift(day, -1))}
              >
                <ChevronLeft />
              </button>
              <button onClick={() => choose(today)}>Today</button>
              <button
                aria-label="Next day"
                disabled={day === "2100-12-31"}
                onClick={() => choose(shift(day, 1))}
              >
                <ChevronRight />
              </button>
            </div>
            <button
              className="pulse-filter"
              aria-label="Diary filters"
              onClick={() => show("Diary filters")}
            >
              <SlidersHorizontal />
            </button>
            <div className="pulse-row pulse-switch">
              <button
                aria-pressed={!agenda}
                aria-label="Practitioner lanes"
                onClick={() => setAgenda(false)}
              >
                <Columns3 />
              </button>
              <button
                aria-pressed={agenda}
                aria-label="Agenda"
                onClick={() => setAgenda(true)}
              >
                <List />
              </button>
            </div>
            {addButton}
          </div>
          <Schedule
            key={day + visible.join("")}
            {...{ agenda, visits, visible, day, add, edit, move: save }}
          />
        </section>
      </div>
      {undo && (
        <div className="pulse-row pulse-toast" role="status">
          {undo.message}
          <button
            onClick={() => {
              reveal.current =
                undo.visits.find((v) => !visits.includes(v))?.id ?? null;
              setVisits(undo.visits);
              choose(undo.day);
              setVisible(undo.visible);
              remember(undefined);
            }}
          >
            <Undo2 />
            Undo
          </button>
          <button aria-label="Dismiss" onClick={() => remember(undefined)}>
            <X />
          </button>
        </div>
      )}
      {panel && (
        <Modal
          key={panel}
          title={panel}
          close={() => show(undefined)}
          back={
            panel === "Patient record" && previous
              ? () => show(previous)
              : undefined
          }
        >
          {panel === "Diary filters" ? (
            <>
              {filters}
              <p role="status">{notice}</p>
              <button className="pulse-primary" onClick={() => show(undefined)}>
                View diary
              </button>
            </>
          ) : panel === "Patients" || panel === "Waitlist" ? (
            <>
              <input
                aria-label="Find patient"
                type="search"
                placeholder="Search patients"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
              {!ids.length && (
                <p>
                  {query
                    ? "No matching patients."
                    : "Everyone on the waitlist has a booking."}
                </p>
              )}
              {ids.map((id) => (
                <div className="pulse-row pulse-result" key={id}>
                  <button onClick={() => record(id)}>
                    <UserRound />
                    {patients[id]}
                    <ChevronRight />
                  </button>
                  <button
                    className="pulse-link"
                    onClick={() => add(visible[0], undefined, id)}
                  >
                    <CalendarPlus />
                    Book
                  </button>
                </div>
              ))}
            </>
          ) : panel === "Patient record" ? (
            <>
              <h3>{patients[patient]}</h3>
              <p>Patient P-{4010 + patient} · Fictional record</p>
              <p>
                Preferred contact · {["SMS", "Phone", "Email"][patient % 3]}
                <br />
                Usual practitioner ·{" "}
                {clinicians[Math.floor(patient / 11) % 4][0]}
              </p>
              <b>Appointments</b>
              {!history.length && <p>No appointments on file.</p>}
              {history.map((v) => (
                <button
                  key={v.id}
                  className="pulse-history"
                  onClick={() => edit(v)}
                >
                  <span>
                    {dateLabel(v.day, true)} · {time(v.start)}
                    <br />
                    {services[v.service]} · {clinicians[v.staff][0]}
                  </span>
                  <MoveRight />
                </button>
              ))}
              <button
                className="pulse-primary"
                onClick={() => add(visible[0], undefined, patient)}
              >
                Book appointment
              </button>
            </>
          ) : (
            <Booking {...{ draft, visits, change, save, record }} />
          )}
        </Modal>
      )}
    </main>
  );
}
