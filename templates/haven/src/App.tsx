import React, { useRef, useState } from "react";
import {
  Lightbulb,
  Thermometer,
  Sun,
  Minus,
  Plus,
  ChevronLeft,
  ChevronRight,
  CloudMoon,
  Wind,
  X,
  Check,
  Sparkles,
  MapPin,
  Flame,
  Snowflake,
} from "lucide-react";
import House from "./House";
import { rooms, scenes, tones, type Scene, type Room } from "./model";
import "./haven.css";

function Switch({
  label,
  on,
  toggle,
}: {
  label: string;
  on: boolean;
  toggle: () => void;
}) {
  return (
    <button
      type="button"
      className="haven-switch"
      role="switch"
      aria-label={label}
      aria-checked={on}
      onClick={toggle}
    >
      <span />
    </button>
  );
}

function Controls({
  selected,
  select,
  room,
  change,
}: {
  selected: number;
  select: (index: number) => void;
  room: Room;
  change: (patch: Partial<Room>) => void;
}) {
  const { name, Icon } = rooms[selected];
  const { level, temperature, climate, tone } = room;
  const last = useRef<number[]>(rooms.map(() => 75));
  function setLevel(next: number) {
    if (level && next === 0) last.current[selected] = level;
    change({ level: next });
  }
  return (
    <section className="haven-panel" aria-label="Room controls">
      <div className="haven-row">
        <span className="haven-room-icon">
          <Icon />
        </span>
        <h2 aria-live="polite">{name}</h2>
        <button
          aria-label="Previous room"
          className="haven-round"
          onClick={() => select((selected + rooms.length - 1) % rooms.length)}
        >
          <ChevronLeft />
        </button>
        <button
          aria-label="Next room"
          className="haven-round"
          onClick={() => select((selected + 1) % rooms.length)}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="haven-section">
        <div className="haven-row">
          <Lightbulb className="haven-gold" />
          <h3>Lighting</h3>
          <Switch
            label="Lighting"
            on={level > 0}
            toggle={() => setLevel(level ? 0 : last.current[selected])}
          />
        </div>
        <label className="haven-label" htmlFor="haven-dimmer">
          Brightness <strong>{level}%</strong>
        </label>
        <div className="haven-slider">
          <Sun size={16} />
          <input
            id="haven-dimmer"
            aria-label="Brightness"
            aria-valuetext={level + "%"}
            type="range"
            value={level}
            min="0"
            max="100"
            onChange={(e) => setLevel(+e.target.value)}
            style={{
              background: `linear-gradient(90deg,#ffa36b,#ffdd98 ${level}%,#393950 ${level}%) center / 100% 8px no-repeat`,
            }}
          />
          <Sun size={22} />
        </div>
        <div className="haven-tones" role="group" aria-label="Light colour">
          {tones.map((text, i) => (
            <button
              key={text}
              onClick={() =>
                change({ tone: i, level: level || last.current[selected] })
              }
              aria-pressed={tone === i}
            >
              <span />
              {text}
            </button>
          ))}
        </div>
      </div>
      <div className="haven-section">
        <div className="haven-row">
          <Wind className="haven-blue" />
          <h3>Climate</h3>
          <Switch
            label="Climate"
            on={climate}
            toggle={() => change({ climate: !climate })}
          />
        </div>
        <div className="haven-temp">
          <button
            aria-label="Lower temperature"
            className="haven-round"
            disabled={!climate || temperature <= 16}
            onClick={() => change({ temperature: temperature - 1 })}
          >
            <Minus />
          </button>
          <div aria-live="polite">
            <strong>
              {temperature}°<small>C</small>
            </strong>
            {!climate ? (
              <span>Climate off</span>
            ) : temperature >= 22 ? (
              <span className="haven-gold">
                <Flame size={14} /> Heating
              </span>
            ) : (
              <span className="haven-blue">
                <Snowflake size={14} /> Cooling
              </span>
            )}
          </div>
          <button
            aria-label="Raise temperature"
            className="haven-round"
            disabled={!climate || temperature >= 30}
            onClick={() => change({ temperature: temperature + 1 })}
          >
            <Plus />
          </button>
        </div>
      </div>
    </section>
  );
}

function SceneArt({ index }: { index: number }) {
  return (
    <svg className="haven-art" viewBox="0 0 150 88" aria-hidden="true">
      {index === 1 ? (
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          transform="rotate(-20 100 40)"
        >
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${i * 49 + 10} 28)`}>
              <rect width="49" height="55" />
              <rect y="9" x="4" width="41" height="37" rx="3" />
              <path d="M2 5h46M2 50h46" strokeWidth="4" strokeDasharray="5 4" />
            </g>
          ))}
        </g>
      ) : (
        <>
          {index === 2 ? (
            <path
              d="M111 13a23 23 0 1 0 23 30q-27 6-23-30"
              fill="currentColor"
            />
          ) : (
            <circle
              cx="102"
              cy={index === 0 ? 52 : 40}
              r="24"
              fill="currentColor"
            />
          )}
          <path
            d="M0 88L69 44L86 53L124 34L150 51V88Z"
            fill="currentColor"
            opacity=".4"
          />
          <path d="M0 88L53 68L78 70L150 43V88Z" fill="#17182f" opacity=".65" />
          <path d="M0 88L42 68L94 79L150 62V88Z" fill="#181a32" />
          <path
            d="M57 27h6m-3-3v6m70-11h5m-2-3v6M78 14h3"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </>
      )}
    </svg>
  );
}

export default function App() {
  const [selected, select] = useState(0);
  const [settings, setSettings] = useState(scenes[0].settings);
  const [library, setLibrary] = useState(scenes);
  const [name, setName] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const count = settings.filter((r) => r.level).length;
  const snapshot = JSON.stringify(settings);
  const active =
    library.find((scene) => scene.settings === settings) ??
    library.find((scene) => JSON.stringify(scene.settings) === snapshot);
  const duplicate = library.some(
    (scene) => scene.name.toLowerCase() === name.trim().toLowerCase(),
  );
  function change(patch: Partial<Room>) {
    setSettings(
      settings.map((room, i) =>
        selected === i ? { ...room, ...patch } : room,
      ),
    );
  }
  function save() {
    if (!name.trim() || duplicate) return;
    const scene: Scene = {
      name: name.trim(),
      settings: [...settings],
      Icon: Sparkles,
    };
    setLibrary([...library, scene]);
    setSettings(scene.settings);
    dialog.current?.close();
  }
  return (
    <div className="haven-app">
      <header>
        <div className="haven-wrap haven-bar">
          <svg
            width="37"
            height="37"
            viewBox="0 0 40 40"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 32V16L20 4L36 16V32H28V20L20 14L12 20V32Z" />
            <path d="M20 24v8" />
          </svg>
          <b>Haven</b>
          <span className="haven-place">
            <MapPin size={16} />
            Willow House
          </span>
          <span className="haven-weather">
            <CloudMoon size={22} />
            16°C <span>Clear</span>
          </span>
          <span className="haven-avatar">AM</span>
        </div>
      </header>
      <main className="haven-wrap">
        <div className="haven-main">
          <div className="haven-overview">
            <h1>
              Good evening, Alex<span>.</span>
            </h1>
            <div className="haven-summary" aria-live="polite">
              <Lightbulb size={17} />
              {count
                ? count === 1
                  ? "1 light on"
                  : count + " lights on"
                : "All lights off"}
              <i />
              <Thermometer size={17} />
              {Math.round(
                settings.reduce((sum, r) => sum + r.temperature, 0) /
                  rooms.length,
              )}
              °C average target
            </div>
            <House settings={settings} selected={selected} select={select} />
          </div>
          <Controls
            selected={selected}
            select={select}
            room={settings[selected]}
            change={change}
          />
        </div>
        <section className="haven-scenes" aria-label="Scenes">
          <div className="haven-row">
            <h2>Scenes</h2>
            <button
              className="haven-save"
              onClick={() => {
                setName("");
                dialog.current?.showModal();
              }}
            >
              <Plus size={16} />
              Save scene
            </button>
          </div>
          <div className="haven-grid">
            {library.map(({ name, Icon, settings }, i) => (
              <button
                key={name}
                aria-pressed={active?.name === name}
                onClick={() => setSettings(settings)}
              >
                <SceneArt index={i} />
                <Icon size={23} />
                <span>{name}</span>
                {active?.name === name && <Check size={16} strokeWidth={3} />}
              </button>
            ))}
          </div>
        </section>
      </main>
      <dialog
        ref={dialog}
        aria-labelledby="haven-title"
        className="haven-dialog"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <div className="haven-row">
            <h2 id="haven-title">Save scene</h2>
            <button
              type="button"
              className="haven-round"
              aria-label="Close"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          <p>
            Capture lighting and climate for all four rooms until you reload.
          </p>
          <label>
            Scene name
            <input
              autoFocus
              maxLength={24}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Dinner with friends"
            />
          </label>
          {duplicate && (
            <p role="alert">That name is in use. Choose another.</p>
          )}
          <button className="haven-submit" disabled={!name.trim() || duplicate}>
            Save scene
          </button>
        </form>
      </dialog>
    </div>
  );
}
