import React, { useState } from "react";
import { Search, Plus, X } from "lucide-react";
import { items } from "./model";
import Furniture from "./Furniture";

export default function Catalogue({ add }: { add: (kind: number) => void }) {
  const [query, search] = useState("");
  const [category, choose] = useState("All");
  const matches = items
    .map((item, kind) => ({ ...item, kind }))
    .filter(
      (item) =>
        (category === "All" || item.category === category) &&
        item.name.toLowerCase().includes(query.trim().toLowerCase()),
    );
  return (
    <aside className="dwell-catalogue">
      <h2>Furniture</h2>
      <div className="dwell-search">
        <Search size={17} />
        <input
          aria-label="Search furniture"
          placeholder="Search furniture"
          value={query}
          onChange={(event) => search(event.target.value)}
        />
        {query && (
          <button aria-label="Clear search" onClick={() => search("")}>
            <X size={16} />
          </button>
        )}
      </div>
      <div className="dwell-tabs">
        {["All", "Seating", "Tables", "Décor"].map((name) => (
          <button
            key={name}
            aria-pressed={category === name}
            onClick={() => choose(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="dwell-grid">
        {matches.map(({ kind, name }) => (
          <button
            className="dwell-card"
            key={name}
            aria-label={"Add " + name}
            onClick={() => add(kind)}
          >
            <span className="dwell-image">
              <Furniture front kind={kind} />
              <span>
                <Plus size={15} />
              </span>
            </span>
            {name}
          </button>
        ))}
        {!matches.length && (
          <div className="dwell-empty">
            <p>No matching furniture</p>
            <button
              onClick={() => {
                search("");
                choose("All");
              }}
            >
              Show all furniture
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
