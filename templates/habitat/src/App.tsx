import { useState, useRef, memo } from "react";
import {
  ArrowUpDown,
  Bath,
  BedDouble,
  CarFront,
  ChevronDown,
  Columns2,
  Compass,
  Heart,
  House,
  LayoutGrid,
  Map as MapIcon,
  MapPin,
  Maximize2,
  Search,
  SearchX,
  Tag,
  X,
  type LucideIcon,
} from "lucide-react";
import { homes, suburbs, money, short, type Home } from "./homes";
import Art from "./Art";
import MapView from "./Map";
import "./habitat.css";

const Portrait = memo(Art);
function Choice({
  label,
  value,
  options,
  change,
  icon: Icon,
}: {
  label: string;
  value: number;
  options: string[];
  change: (i: number) => void;
  icon: LucideIcon;
}) {
  return (
    <label className="habitat-choice">
      <Icon size={17} />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => change(Number(e.target.value))}
      >
        {options.map((text, i) => (
          <option key={text} value={i}>
            {text}
          </option>
        ))}
      </select>
      <ChevronDown size={15} />
    </label>
  );
}
function Save({
  home,
  saved,
  toggle,
}: {
  home: Home;
  saved: number[];
  toggle: (id: number) => void;
}) {
  const on = saved.includes(home.id);
  return (
    <button
      className="habitat-save"
      aria-pressed={on}
      aria-label={"Shortlist " + home.street}
      onClick={() => toggle(home.id)}
    >
      <Heart size={18} fill={on ? "currentColor" : "none"} />
    </button>
  );
}
function Facts({ home }: { home: Home }) {
  return (
    <div className="habitat-facts">
      <span>
        <BedDouble />
        {home.beds}
        <span className="sr-only"> bedrooms</span>
      </span>
      <span>
        <Bath />
        {home.baths}
        <span className="sr-only"> bathrooms</span>
      </span>
      <span>
        <CarFront />
        {home.cars}
        <span className="sr-only"> car spaces</span>
      </span>
      <span>
        <Maximize2 />
        {home.size} m²
      </span>
    </div>
  );
}
function Address({ home }: { home: Home }) {
  return (
    <div className="habitat-address">
      {home.street}, {suburbs[home.area]}
    </div>
  );
}

const comparison: [string, (home: Home) => string | number][] = [
  ["Price", (h) => money(h.price)],
  ["Type", (h) => h.type],
  ["Beds", (h) => h.beds],
  ["Baths", (h) => h.baths],
  ["Car spaces", (h) => h.cars],
  ["Floor area", (h) => h.size + " m²"],
];
const budgets = [0, 700, 800, 900, 1000, 1200, 1500];
const kinds = ["Home type", "House", "Townhouse", "Apartment"];
export default function App() {
  const [query, search] = useState("");
  const [budget, cap] = useState(0);
  const [beds, requireBeds] = useState(0);
  const [type, chooseType] = useState(0);
  const [order, sort] = useState(0);
  const [saved, setSaved] = useState([0, 3]);
  const [onlySaved, shortlist] = useState(false);
  const [listOnly, setListOnly] = useState(false);
  const [phoneMap, setPhoneMap] = useState(false);
  const [active, highlight] = useState<number>();
  const [opened, setOpened] = useState(false);
  const [detail, inspect] = useState<Home>();
  const modal = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const picked = saved.map((id) => homes[id]);
  const results = (onlySaved ? picked : homes).filter(
    (h) =>
      (!budget || h.price <= budgets[budget]) &&
      h.beds >= beds &&
      (!type || kinds[type] === h.type) &&
      (h.street + " " + suburbs[h.area])
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  if (order)
    results.sort((a, b) =>
      order === 1 ? a.price - b.price : b.price - a.price,
    );
  const filtered = !!(query || type || beds || budget);
  function reset() {
    search("");
    cap(0);
    requireBeds(0);
    chooseType(0);
  }
  function view(savedOnly: boolean) {
    shortlist(savedOnly);
    reset();
    setPhoneMap(false);
    highlight(undefined);
    if (list.current) list.current.scrollTop = 0;
  }
  function toggle(id: number) {
    setSaved((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
    highlight(undefined);
  }
  function open(home?: Home) {
    setOpened(true);
    inspect(home);
    modal.current!.showModal();
    modal.current!.scrollTop = 0;
  }
  const title =
    results.length +
    " home" +
    (results.length === 1 ? "" : "s") +
    (onlySaved ? " shortlisted" : " for sale");
  const empty = onlySaved && !picked.length;
  return (
    <main className="habitat-app" data-list={listOnly} data-map={phoneMap}>
      <header className="habitat-head">
        <div className="habitat-logo">
          <svg
            width="42"
            height="38"
            viewBox="0 0 44 38"
            fill="none"
            aria-hidden="true"
          >
            <path d="M2 18L17 3L32 18V35H2Z" fill="#245543" />
            <path d="M12 18L27 3L42 18V35H12Z" fill="#99b78e" />
            <path d="M12 18L22 8L32 18V35H12Z" fill="#103f35" />
            <path d="M19 35V24Q22 20 25 24V35Z" fill="#fffdf5" />
          </svg>
          Habitat
        </div>
        <nav aria-label="Homes">
          <button
            aria-current={!onlySaved ? "page" : undefined}
            onClick={() => view(false)}
          >
            <Compass />
            Explore
          </button>
          <button
            aria-current={onlySaved ? "page" : undefined}
            onClick={() => view(true)}
          >
            <Heart />
            Shortlist <span>{saved.length}</span>
          </button>
          <button onClick={() => open()}>
            <Columns2 />
            Compare
          </button>
        </nav>
      </header>
      <div
        className="habitat-filters"
        onChange={() => {
          if (list.current) list.current.scrollTop = 0;
        }}
      >
        <label className="habitat-search">
          <Search size={19} />
          <input
            aria-label="Search by suburb or street"
            placeholder="Search suburb or street"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          {query && (
            <button aria-label="Clear search" onClick={() => search("")}>
              <X size={17} />
            </button>
          )}
        </label>
        <Choice
          label="Maximum price"
          icon={Tag}
          value={budget}
          change={cap}
          options={budgets.map((b) => (b ? "Up to " + short(b) : "Any price"))}
        />
        <Choice
          label="Bedrooms"
          icon={BedDouble}
          value={beds}
          change={requireBeds}
          options={["Beds", "1+ beds", "2+ beds", "3+ beds", "4+ beds"]}
        />
        <Choice
          label="Home type"
          icon={House}
          value={type}
          change={chooseType}
          options={kinds}
        />
        {filtered && (
          <button className="habitat-clear" onClick={reset}>
            Reset
          </button>
        )}
        <div className="habitat-mode">
          <button aria-pressed={!listOnly} onClick={() => setListOnly(false)}>
            <MapIcon />
            Map
          </button>
          <button aria-pressed={listOnly} onClick={() => setListOnly(true)}>
            <LayoutGrid />
            Grid
          </button>
        </div>
      </div>
      <div className="habitat-body">
        <MapView
          key={JSON.stringify([onlySaved, query, budget, type, beds])}
          results={results}
          saved={saved}
          active={active}
          highlight={highlight}
          open={open}
        />
        <div className="habitat-results">
          <div className="habitat-bar">
            <h1 aria-live="polite">{title}</h1>
            <Choice
              label="Sort homes"
              icon={ArrowUpDown}
              value={order}
              change={sort}
              options={["Newest", "Price: low to high", "Price: high to low"]}
            />
            <button
              className="habitat-switch"
              onClick={() => setPhoneMap(!phoneMap)}
            >
              {phoneMap ? (
                <>
                  <LayoutGrid />
                  List
                </>
              ) : (
                <>
                  <MapIcon />
                  Map
                </>
              )}
            </button>
          </div>
          <div ref={list} className="habitat-scroll">
            {results.length ? (
              <div className="habitat-cards">
                {results.map((home) => (
                  <article
                    key={home.id}
                    className="habitat-card"
                    data-active={active === home.id}
                    onMouseEnter={() => highlight(home.id)}
                    onMouseLeave={() => highlight(undefined)}
                    onFocus={() => highlight(home.id)}
                    onBlur={() => highlight(undefined)}
                  >
                    <Portrait id={home.id} />
                    {home.id < 2 && <span className="habitat-new">New</span>}
                    <Save home={home} saved={saved} toggle={toggle} />
                    <div className="habitat-info">
                      <h2>
                        <button
                          aria-label={"Details for " + home.street}
                          onClick={() => open(home)}
                        >
                          {money(home.price)}
                        </button>
                      </h2>
                      <Address home={home} />
                      <Facts home={home} />
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="habitat-empty">
                <SearchX size={38} />
                <h2>{empty ? "Your shortlist is empty" : "No matches"}</h2>
                <p>
                  {empty
                    ? "Tap a heart to keep a home here."
                    : "Try another suburb or a higher budget."}
                </p>
                <button
                  className="habitat-primary"
                  onClick={() => (empty ? view(false) : reset())}
                >
                  {empty ? "Explore homes" : "Clear filters"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <dialog
        ref={modal}
        onClose={() => {
          if (!modal.current?.open) setOpened(false);
        }}
        className="habitat-dialog"
        aria-label={detail ? detail.street : "Compare shortlisted homes"}
      >
        <button
          className="habitat-close"
          aria-label="Close"
          onClick={() => modal.current!.close()}
        >
          <X />
        </button>
        {!opened ? null : detail ? (
          <div className="habitat-detail">
            <Portrait id={detail.id} />
            <div className="habitat-info">
              <Save home={detail} saved={saved} toggle={toggle} />
              <h2>{money(detail.price)}</h2>
              <Address home={detail} />
              <Facts home={detail} />
              <p>{detail.feature}</p>
              <strong>
                <MapPin size={16} />
                {detail.type} in {suburbs[detail.area]}, VIC
              </strong>
            </div>
          </div>
        ) : (
          <div className="habitat-compare">
            <h2>Compare homes</h2>
            {picked.length < 2 && (
              <p>Shortlist at least two homes to compare them.</p>
            )}
            {picked.length > 2 && (
              <p className="habitat-hint">
                Scroll across to see all {picked.length} homes.
              </p>
            )}
            {picked.length > 0 && (
              <div className="habitat-table" tabIndex={0}>
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Saved ({picked.length})</th>
                      {picked.map((h) => (
                        <th key={h.id} scope="col">
                          <Portrait id={h.id} />
                          <Address home={h} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {comparison.map(([label, value]) => (
                      <tr key={label}>
                        <th scope="row">{label}</th>
                        {picked.map((h) => (
                          <td key={h.id}>{value(h)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <button
              className="habitat-primary"
              onClick={() => {
                modal.current!.close();
                view(false);
              }}
            >
              Explore homes
            </button>
          </div>
        )}
      </dialog>
    </main>
  );
}
