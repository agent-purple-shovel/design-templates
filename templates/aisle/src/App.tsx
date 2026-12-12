import { useRef, useState, useEffect } from "react";
import {
  Heart,
  Search,
  ShoppingBag,
  X,
  ChevronDown,
  Grid2X2,
  Grid3X3,
} from "lucide-react";
import { pieces, available, displayVariant } from "./collection";
import type { Counts, Line, Product } from "./collection";
import { Detail, Bag, Checkout, Receipt } from "./Order";
import { Art } from "./Art";
import "./aisle.css";

type Panel = Product | "Our story" | "Bag" | "Checkout" | "Confirmation";
const categories = ["All", ...new Set(pieces.map((p) => p.category))];
export default function App() {
  const [bag, setBag] = useState<Line[]>([]);
  const [receipt, setReceipt] = useState(0);
  const [sold, setSold] = useState<Counts>({});
  const [saved, setSaved] = useState<Product[]>([]);
  const [view, setView] = useState("Shop");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("Featured");
  const [search, setSearch] = useState<string | null>(null);
  const [large, setLarge] = useState(false);
  const [panel, setPanel] = useState<Panel>();
  const dialog = useRef<HTMLDialogElement>(null);
  const query = useRef<HTMLInputElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const count = bag.reduce((n, l) => n + l.qty, 0);
  const total = bag.reduce((n, l) => n + l.qty * l.product.price, 0);
  useEffect(() => {
    const el = dialog.current!;
    if (panel) {
      if (!el.open) el.showModal();
      el.scrollTop = 0;
      el.querySelector("button")?.focus();
    } else if (el.open) el.close();
  }, [panel]);
  const searching = search !== null;
  useEffect(() => {
    if (searching) query.current?.focus();
  }, [searching]);
  function navigate(next: string) {
    setView(next);
    setCategory("All");
    setSearch(null);
  }
  function closeSearch() {
    setSearch(null);
    searchButton.current?.focus();
  }
  function add(line: Line) {
    const match = bag.find((l) => l.variant === line.variant);
    setBag(
      match
        ? bag.map((l) => (l === match ? { ...l, qty: l.qty + 1 } : l))
        : [...bag, line],
    );
    setPanel("Bag");
  }
  const results = pieces.filter(
    (p) =>
      (view === "Shop" ||
        (view === "New arrivals" ? p.fresh : saved.includes(p))) &&
      (category === "All" || p.category === category) &&
      [p.name, p.material, p.category, ...p.variants.map((v) => v.finish)]
        .join(" ")
        .toLowerCase()
        .includes(search?.trim().toLowerCase() ?? ""),
  );
  if (sort !== "Featured")
    results.sort(
      (a, b) => (a.price - b.price) * (sort === "Price: low to high" ? 1 : -1),
    );
  return (
    <div className="aisle-shop">
      <header>
        <button className="aisle-logo" onClick={() => navigate("Shop")}>
          Aisle<sup>®</sup>
        </button>
        <nav>
          {["Shop", "New arrivals", "Our story"].map((n) => (
            <button
              key={n}
              aria-pressed={view === n}
              onClick={() => (n === "Our story" ? setPanel(n) : navigate(n))}
            >
              {n}
            </button>
          ))}
        </nav>
        <div className="aisle-tools">
          <button
            ref={searchButton}
            aria-label="Search"
            aria-expanded={searching}
            onClick={() => setSearch(searching ? null : "")}
          >
            <Search />
          </button>
          <button
            aria-label="Favourites"
            aria-pressed={view === "Favourites"}
            onClick={() =>
              navigate(view === "Favourites" ? "Shop" : "Favourites")
            }
          >
            <Heart fill={view === "Favourites" ? "currentColor" : "none"} />
            {saved.length > 0 && <sup>{saved.length}</sup>}
          </button>
          <button aria-label="Open bag" onClick={() => setPanel("Bag")}>
            <ShoppingBag />
            <span>Bag</span> ({count})
          </button>
        </div>
      </header>
      <main>
        {searching && (
          <div className="aisle-find">
            <Search />
            <input
              ref={query}
              placeholder="Search by piece, material or finish"
              aria-label="Search collection"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") closeSearch();
              }}
            />
            <button aria-label="Close search" onClick={closeSearch}>
              <X />
            </button>
          </div>
        )}
        <h1>
          {view === "Shop" ? "All objects" : view}
          <sup aria-live="polite">{results.length}</sup>
        </h1>
        <div className="aisle-filter">
          <div className="aisle-cats">
            {categories.map((c) => (
              <button
                key={c}
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="aisle-sort">
            <label>
              <span>Sort by</span>
              <select
                aria-label="Sort by"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                {["Featured", "Price: low to high", "Price: high to low"].map(
                  (s) => (
                    <option key={s}>{s}</option>
                  ),
                )}
              </select>
              <ChevronDown />
            </label>
            <button
              aria-label="Compact grid"
              aria-pressed={!large}
              onClick={() => setLarge(false)}
            >
              <Grid3X3 />
            </button>
            <button
              aria-label="Large grid"
              aria-pressed={large}
              onClick={() => setLarge(true)}
            >
              <Grid2X2 />
            </button>
          </div>
        </div>
        <div className={"aisle-grid" + (large ? " aisle-large" : "")}>
          {results.map((product) => {
            const favourite = saved.includes(product);
            const variant = displayVariant(product, sold);
            const badge = !available(variant, sold)
              ? "Sold out"
              : product.fresh
                ? "New"
                : "";
            return (
              <article key={product.name}>
                <button
                  className="aisle-card"
                  aria-label={"View " + product.name}
                  aria-description={
                    product.material + ", $" + product.price + " " + badge
                  }
                  onClick={() => setPanel(product)}
                >
                  <Art product={product} variant={variant} />
                  {badge && <span className="aisle-badge">{badge}</span>}
                  <div className="aisle-row">
                    <h3>{product.name}</h3>
                    <span>${product.price}</span>
                  </div>
                  <div className="aisle-meta">
                    {product.material}
                    <span>
                      {product.variants.map((v) => (
                        <i key={v.id} style={{ background: v.colour }} />
                      ))}
                    </span>
                  </div>
                </button>
                <button
                  className="aisle-save"
                  aria-label={"Save " + product.name}
                  aria-pressed={favourite}
                  onClick={() =>
                    setSaved(
                      favourite
                        ? saved.filter((p) => p !== product)
                        : [...saved, product],
                    )
                  }
                >
                  <Heart fill={favourite ? "currentColor" : "none"} />
                </button>
              </article>
            );
          })}
        </div>
        {!results.length && (
          <div className="aisle-empty">
            <h2>
              {view === "Favourites" && !saved.length
                ? "No favourites yet"
                : "No matching objects"}
            </h2>
            <p>
              {view === "Favourites" && !saved.length
                ? "Use the heart on a piece to save it here."
                : "Try another search or category."}
            </p>
            <button className="aisle-link" onClick={() => navigate("Shop")}>
              View all objects
            </button>
          </div>
        )}
      </main>
      <dialog
        ref={dialog}
        aria-label={typeof panel === "string" ? panel : panel?.name}
        onCancel={(e) => {
          e.preventDefault();
          setPanel(undefined);
        }}
      >
        <button
          className="aisle-close"
          aria-label="Close"
          onClick={() => setPanel(undefined)}
        >
          <X />
        </button>
        {typeof panel === "object" && (
          <Detail product={panel} bag={bag} sold={sold} add={add} />
        )}
        {panel === "Bag" && (
          <Bag
            bag={bag}
            sold={sold}
            total={total}
            update={setBag}
            checkout={() => setPanel("Checkout")}
          />
        )}
        {panel === "Checkout" && (
          <Checkout
            bag={bag}
            total={total}
            back={() => setPanel("Bag")}
            confirm={() => {
              const next = { ...sold };
              for (const l of bag)
                next[l.variant.id] = (next[l.variant.id] ?? 0) + l.qty;
              setSold(next);
              setReceipt(total);
              setBag([]);
              setPanel("Confirmation");
            }}
          />
        )}
        {panel === "Confirmation" && (
          <Receipt total={receipt} again={() => setPanel(undefined)} />
        )}
        {panel === "Our story" && (
          <div className="aisle-pad">
            <h2>Our story</h2>
            <p>
              Aisle began on a single shelf in a Fremantle studio. A potter and
              a furniture maker traded a bowl for a stool, then kept making
              pieces for each other’s homes.
            </p>
            <p>
              Today our collection brings together small runs in clay, timber,
              glass and stone. We keep the marks of the tools, from the grooves
              of a carving gouge to the tiny bubbles in blown glass.
            </p>
            <button
              className="aisle-primary"
              onClick={() => {
                navigate("Shop");
                setPanel(undefined);
              }}
            >
              Explore all objects
            </button>
          </div>
        )}
      </dialog>
    </div>
  );
}
