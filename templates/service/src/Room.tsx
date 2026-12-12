import React, { useState } from "react";
import { Users, Plus, Search, X } from "lucide-react";
import { capacity, categories, dishes, money, type Table } from "./model";
import { Plant, Food } from "./Art";

export function numberOf(i: number) {
  return String(i + 1).padStart(2, "0");
}
export function Floor({
  tables,
  active,
  choose,
}: {
  tables: Table[];
  active: number;
  choose: (i: number) => void;
}) {
  return (
    <section>
      <div className="service-heading">
        <h2>Floor plan</h2>
        <div className="service-legend">
          <span>Available</span>
          <span>Occupied</span>
          <span>Selected</span>
        </div>
      </div>
      <div className="service-room">
        <Plant />
        <Plant />
        <div className="service-tables">
          {tables.map(({ guests, paid }, i) => (
            <button
              key={i}
              className={`service-table service-size-${capacity[i]} ${guests ? "service-busy" : ""}`}
              aria-pressed={active === i}
              aria-label={`Table ${numberOf(i)}, ${guests ? guests + " guests" + (paid ? ", paying" : "") : "available, seats " + capacity[i]}`}
              onClick={() => choose(i)}
            >
              {Array.from({ length: capacity[i] }, (_, j) => (
                <i key={j} />
              ))}
              <span>
                {numberOf(i)}
                <small>
                  <Users size={13} />
                  {guests || capacity[i]}
                </small>
              </span>
            </button>
          ))}
        </div>
        <div className="service-bar">
          <i />
          <i />
          <i />
          BAR
        </div>
      </div>
    </section>
  );
}
export function Menu({ add }: { add: (dish: number) => void }) {
  const [category, setCategory] = useState(0);
  const [query, setQuery] = useState("");
  const results = dishes
    .map((_, i) => i)
    .filter(
      (i) =>
        (!category || dishes[i][2] === category) &&
        dishes[i][0].toLowerCase().includes(query.trim().toLowerCase()),
    );
  return (
    <section>
      <div className="service-heading">
        <h2>Menu</h2>
        <label className="service-search">
          <Search size={17} />
          <input
            aria-label="Search menu"
            placeholder="Search menu"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button aria-label="Clear search" onClick={() => setQuery("")}>
              <X size={16} />
            </button>
          )}
        </label>
      </div>
      <div className="service-filters">
        {categories.map((name, i) => (
          <button
            key={name}
            aria-pressed={i === category}
            onClick={() => setCategory(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="service-dishes">
        {results.map((i) => (
          <button
            key={i}
            aria-label={"Add " + dishes[i][0]}
            onClick={() => add(i)}
          >
            <div style={{ backgroundColor: dishes[i][3] }}>
              <Food dish={i} />
            </div>
            <strong>{dishes[i][0]}</strong>
            <span>
              {money(dishes[i][1])}
              <Plus size={17} />
            </span>
          </button>
        ))}
      </div>
      {!results.length && (
        <div className="service-empty">
          No matching dishes.
          <button
            className="service-btn"
            onClick={() => {
              setQuery("");
              setCategory(0);
            }}
          >
            Show full menu
          </button>
        </div>
      )}
    </section>
  );
}
