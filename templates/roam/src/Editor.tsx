import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ArrowUp, ArrowDown, Trash2, X } from "lucide-react";
import { clock, dates, kinds, towns } from "./trip";
import type { Stop } from "./trip";

export function Sheet({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const node = ref.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="roam-sheet"
      onCancel={close}
      aria-label={title}
    >
      <div className="roam-row">
        <h2>{title}</h2>
        <button aria-label="Close" type="button" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Editor({
  item,
  index,
  count,
  close,
  save,
  remove,
  shift,
}: {
  item: Stop;
  index: number;
  count: number;
  close: () => void;
  save: (s: Stop) => void;
  remove: () => void;
  shift: (by: number) => void;
}) {
  const [error, setError] = useState("");
  return (
    <Sheet title={index < 0 ? "Add stop" : "Edit stop"} close={close}>
      {index >= 0 && (
        <div className="roam-tools">
          <button disabled={!index} onClick={() => shift(-1)}>
            <ArrowUp /> Move up
          </button>
          <button disabled={index === count - 1} onClick={() => shift(1)}>
            <ArrowDown /> Move down
          </button>
          <button aria-label="Remove stop" onClick={remove}>
            <Trash2 />
          </button>
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const [hour, minute] = String(data.get("time"))
            .split(":")
            .map(Number);
          const start = hour * 60 + minute;
          const duration = Number(data.get("duration"));
          const title = String(data.get("title")).trim();
          if (!title) return setError("Give your stop a name.");
          if (start + duration > 1440)
            return setError(
              "Choose an earlier time or a shorter visit to finish by midnight.",
            );
          save({
            ...item,
            title,
            place: String(data.get("place")).trim(),
            day: Number(data.get("day")),
            kind: Number(data.get("kind")),
            start,
            duration,
            cost: Number(data.get("cost")),
            paid: data.has("paid"),
          });
        }}
      >
        <label>
          Stop name
          <input
            name="title"
            defaultValue={item.title}
            required
            maxLength={60}
            placeholder="e.g. Lemon grove tour"
          />
        </label>
        <label>
          Location
          <input
            name="place"
            defaultValue={item.place}
            maxLength={50}
            placeholder="Street or neighbourhood"
          />
        </label>
        <label>
          {index < 0 ? "Day" : "Move to day"}
          <select name="day" defaultValue={item.day}>
            {dates.map((d, i) => (
              <option value={i} key={d}>
                {d} · {towns[i]}
              </option>
            ))}
          </select>
        </label>
        <div className="roam-pair">
          <label>
            Start time
            <input
              type="time"
              name="time"
              defaultValue={clock(item.start)}
              required
            />
          </label>
          <label>
            Minutes
            <input
              type="number"
              name="duration"
              defaultValue={item.duration}
              required
              min={1}
              max={1440}
            />
          </label>
          <label>
            Type
            <select name="kind" defaultValue={item.kind}>
              {kinds.map((k, i) => (
                <option value={i} key={k}>
                  {k}
                </option>
              ))}
            </select>
          </label>
          <label>
            Cost (€)
            <input
              name="cost"
              type="number"
              required
              min={0}
              max={999999}
              defaultValue={item.cost}
            />
          </label>
        </div>
        <label className="roam-check">
          <input type="checkbox" defaultChecked={item.paid} name="paid" />{" "}
          Already paid
        </label>
        {error && <p role="alert">{error}</p>}
        <button className="roam-primary">
          {index < 0 ? "Add stop" : "Save changes"}
        </button>
      </form>
    </Sheet>
  );
}
