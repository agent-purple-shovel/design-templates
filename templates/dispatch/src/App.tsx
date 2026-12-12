import React, { useState } from "react";
import { Bike, MapPin, ArrowUpRight } from "lucide-react";
const stops = [
  ["08:45", "Clay House", "Fitzroy", "Ceramics", ""],
  ["09:15", "Petal Club", "Carlton", "Flowers", "Nico"],
  ["10:00", "Offset Press", "Brunswick", "Prints", ""],
  ["11:30", "Daily Bread", "Collingwood", "Bakery", "Ada"],
];
export default function App() {
  const [drivers, setDrivers] = useState(stops.map((stop) => stop[4]));
  const [open, setOpen] = useState(false);
  const pending = drivers.filter((driver) => !driver).length;
  return (
    <main className="min-h-screen bg-[#f4f4ed] text-[#182c24] p-5 sm:p-12">
      <div className="mx-auto max-w-4xl">
        <header className="flex items-center gap-3 font-bold tracking-tight text-xl">
          <Bike aria-hidden size={34} />
          Dispatch
          <span className="ml-auto text-xs font-mono uppercase tracking-widest">
            Melbourne
          </span>
        </header>
        <section className="mt-10 rounded-3xl bg-[#163b30] p-7 sm:p-10 text-white">
          <p className="text-xs font-mono tracking-widest uppercase text-[#c7fa83]">
            Morning shift
          </p>
          <h1 className="my-5 text-4xl sm:text-6xl font-semibold tracking-tight">
            Delivery board
          </h1>
          <p aria-live="polite">
            {drivers.length - pending} of {drivers.length} assigned
          </p>
          <div className="mt-4 flex gap-2" aria-hidden>
            {drivers.map((driver, i) => (
              <span
                key={i}
                className={
                  "h-2 flex-1 rounded-full " +
                  (driver ? "bg-[#c7fa83]" : "bg-white/25")
                }
              />
            ))}
          </div>
        </section>
        <div className="my-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">Run sheet</h2>
          <button
            className="cursor-pointer rounded-full border px-4 py-2 text-sm font-medium aria-pressed:bg-[#c7fa83]"
            aria-pressed={open}
            onClick={() => setOpen(!open)}
          >
            Unassigned ({pending})
          </button>
        </div>
        <ul className="space-y-3">
          {stops.map(([time, name, place, cargo], i) =>
            open && drivers[i] ? null : (
              <li
                key={time}
                className="flex flex-wrap items-center gap-5 rounded-2xl bg-white p-5"
              >
                <time className="font-mono text-lg">{time}</time>
                <div className="flex-1 min-w-36">
                  <h3 className="font-semibold">{name}</h3>
                  <p className="flex items-center gap-1 text-sm text-stone-600">
                    <MapPin size={14} aria-hidden />
                    {place} · {cargo}
                  </p>
                </div>
                <select
                  className="rounded-lg p-3 text-sm bg-stone-100 font-medium cursor-pointer"
                  aria-label={"Courier for " + name}
                  value={drivers[i]}
                  onChange={(event) =>
                    setDrivers(
                      drivers.map((d, j) => (i === j ? event.target.value : d)),
                    )
                  }
                >
                  <option value="">Assign courier</option>
                  <option>Ada</option>
                  <option>Nico</option>
                  <option>Sam</option>
                </select>
              </li>
            ),
          )}
        </ul>
        {open && !pending && (
          <button
            className="flex items-center gap-2 underline cursor-pointer"
            onClick={() => setOpen(false)}
          >
            All assigned. Show all deliveries <ArrowUpRight size={16} />
          </button>
        )}
      </div>
    </main>
  );
}
